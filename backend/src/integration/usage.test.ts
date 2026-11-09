import "./test-env.js";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";
import { ApiKeyService } from "../services/api-key.service.js";
import { InMemoryApiKeyRepository } from "../repositories/api-key.repository.js";
import { UsageService } from "../services/usage.service.js";
import { InMemoryUsageRepository } from "../repositories/usage.repository.js";
import { request as httpRequest } from "node:http";
import type { IncomingHttpHeaders, Server } from "node:http";

const apiKeyService = new ApiKeyService(new InMemoryApiKeyRepository());
const usageService = new UsageService(new InMemoryUsageRepository());
const testApp = createApp({
  apiKeyService,
  usageService,
  verifyUser: async (token) =>
    token.startsWith("token-") ? token.slice("token-".length) : null,
});

interface ApiResponse {
  status: number;
  body: unknown;
  headers: IncomingHttpHeaders;
}

interface RequestOptions {
  body?: unknown;
  accessToken?: string;
  apiKey?: string;
}

let server: Server;
let port: number;

function request(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse> {
  return new Promise((resolve, reject) => {
    const headers: Record<string, string> = {};
    if (options.body !== undefined) {
      headers["content-type"] = "application/json";
    }
    if (options.accessToken) {
      headers.authorization = `Bearer ${options.accessToken}`;
    }
    if (options.apiKey) {
      headers.authorization = `Bearer ${options.apiKey}`;
    }
    const req = httpRequest(
      { hostname: "localhost", port, path, method, headers },
      (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 0,
            body: data ? JSON.parse(data) : undefined,
            headers: res.headers,
          });
        });
      },
    );
    req.on("error", reject);
    if (options.body !== undefined) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function createKey(
  user: string,
  name: string,
): Promise<{ secret: string; id: string }> {
  const response = await request("POST", "/api/keys", {
    accessToken: `token-${user}`,
    body: { name },
  });
  expect(response.status).toBe(201);
  const body = response.body as { secret: string; key: { id: string } };
  return { secret: body.secret, id: body.key.id };
}

function stubSarvamSuccess(content: string, totalTokens?: number) {
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{ message: { content } }],
      ...(totalTokens === undefined
        ? {}
        : {
            usage: {
              prompt_tokens: 4,
              completion_tokens: 6,
              total_tokens: totalTokens,
            },
          }),
    }),
  }));
}

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = testApp.listen(0, resolve);
  });
  port = (server.address() as { port: number }).port;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("Request ledger", () => {
  it("records a successful request with its request ID and metadata", async () => {
    const user = "ledger-success";
    const key = await createKey(user, "Success key");
    vi.stubGlobal("fetch", stubSarvamSuccess("Hello from Sarvam"));

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(generated.status).toBe(200);
    const requestId = generated.headers["x-request-id"];
    expect(typeof requestId).toBe("string");

    const ledger = await request("GET", "/api/requests", {
      accessToken: `token-${user}`,
    });
    expect(ledger.status).toBe(200);
    const body = ledger.body as {
      total: number;
      requests: Array<Record<string, unknown>>;
    };
    expect(body.total).toBe(1);
    expect(body.requests[0]).toMatchObject({
      requestId,
      apiKeyId: key.id,
      endpoint: "/api/v1/generate",
      provider: "sarvam",
      model: "sarvam-105b",
      status: 200,
      errorCode: null,
      totalTokens: null,
    });
    expect(typeof body.requests[0]?.latencyMs).toBe("number");
    expect(JSON.stringify(body.requests)).not.toContain(key.secret);
  });

  it("records provider token usage when the provider reports it", async () => {
    const user = "ledger-tokens";
    const key = await createKey(user, "Token key");
    vi.stubGlobal("fetch", stubSarvamSuccess("Counted", 10));

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(generated.status).toBe(200);
    expect(generated.body).toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Counted",
    });

    const ledger = await request("GET", "/api/requests", {
      accessToken: `token-${user}`,
    });
    const body = ledger.body as { requests: Array<Record<string, unknown>> };
    expect(body.requests[0]).toMatchObject({ totalTokens: 10 });

    const summary = await request("GET", "/api/usage/summary", {
      accessToken: `token-${user}`,
    });
    expect(summary.body).toMatchObject({ totalTokens: 10 });
  });

  it("records provider failures with the error code", async () => {
    const user = "ledger-provider-failure";
    const key = await createKey(user, "Failure key");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 503,
        json: async () => ({ error: { message: "Service unavailable" } }),
      })),
    );

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(generated.status).toBe(502);

    const ledger = await request("GET", "/api/requests", {
      accessToken: `token-${user}`,
    });
    const body = ledger.body as { requests: Array<Record<string, unknown>> };
    expect(body.requests).toHaveLength(1);
    expect(body.requests[0]).toMatchObject({
      provider: "sarvam",
      model: null,
      status: 502,
      errorCode: "PROVIDER_GENERATION_FAILED",
    });
  });

  it("records validation failures before any provider call", async () => {
    const user = "ledger-validation";
    const key = await createKey(user, "Validation key");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "", provider: "sarvam" },
    });
    expect(generated.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();

    const ledger = await request("GET", "/api/requests", {
      accessToken: `token-${user}`,
    });
    const body = ledger.body as { requests: Array<Record<string, unknown>> };
    expect(body.requests[0]).toMatchObject({
      status: 400,
      errorCode: "INVALID_REQUEST",
      provider: "sarvam",
    });
  });

  it("scopes the ledger and summary to the signed-in user", async () => {
    const userA = "ledger-owner-a";
    const userB = "ledger-owner-b";
    const keyA = await createKey(userA, "Owner A key");
    await createKey(userB, "Owner B key");
    vi.stubGlobal("fetch", stubSarvamSuccess("Scoped"));

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: keyA.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(generated.status).toBe(200);

    const ledgerA = await request("GET", "/api/requests", {
      accessToken: `token-${userA}`,
    });
    expect((ledgerA.body as { total: number }).total).toBe(1);

    const ledgerB = await request("GET", "/api/requests", {
      accessToken: `token-${userB}`,
    });
    expect(ledgerB.body).toEqual({
      requests: [],
      total: 0,
      limit: 50,
      offset: 0,
    });

    const summaryB = await request("GET", "/api/usage/summary", {
      accessToken: `token-${userB}`,
    });
    expect(summaryB.body).toMatchObject({
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      totalTokens: 0,
    });
  });

  it("aggregates usage summary by provider and status", async () => {
    const user = "ledger-summary";
    const key = await createKey(user, "Summary key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: "One" } }] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: "Two" } }] }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: "Boom" } }),
      });
    vi.stubGlobal("fetch", fetchMock);

    for (let index = 0; index < 3; index += 1) {
      const response = await request("POST", "/api/v1/generate", {
        apiKey: key.secret,
        body: { prompt: "Hello", provider: "sarvam" },
      });
      expect(response.status).toBe(index < 2 ? 200 : 502);
    }

    const summary = await request("GET", "/api/usage/summary", {
      accessToken: `token-${user}`,
    });
    expect(summary.status).toBe(200);
    const body = summary.body as {
      totalRequests: number;
      successfulRequests: number;
      failedRequests: number;
      averageLatencyMs: number;
      totalTokens: number;
      byProvider: Array<Record<string, unknown>>;
      byStatus: Array<Record<string, unknown>>;
    };
    expect(body.totalRequests).toBe(3);
    expect(body.successfulRequests).toBe(2);
    expect(body.failedRequests).toBe(1);
    expect(body.totalTokens).toBe(0);
    expect(typeof body.averageLatencyMs).toBe("number");
    expect(body.byProvider).toEqual([
      {
        provider: "sarvam",
        requests: 3,
        errors: 1,
        totalTokens: 0,
        averageLatencyMs: expect.any(Number),
      },
    ]);
    expect(body.byStatus).toEqual([
      { status: 200, requests: 2 },
      { status: 502, requests: 1 },
    ]);
  });

  it("supports pagination and status filtering", async () => {
    const user = "ledger-pagination";
    const key = await createKey(user, "Pagination key");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ choices: [{ message: { content: "A" } }] }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ choices: [{ message: { content: "B" } }] }),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ error: { message: "Boom" } }),
        }),
    );

    for (let index = 0; index < 3; index += 1) {
      await request("POST", "/api/v1/generate", {
        apiKey: key.secret,
        body: { prompt: "Hello", provider: "sarvam" },
      });
    }

    const page = await request(
      "GET",
      "/api/requests?limit=1&offset=1",
      { accessToken: `token-${user}` },
    );
    expect(page.body).toMatchObject({ total: 3, limit: 1, offset: 1 });
    expect((page.body as { requests: unknown[] }).requests).toHaveLength(1);

    const failed = await request("GET", "/api/requests?status=502", {
      accessToken: `token-${user}`,
    });
    expect(failed.body).toMatchObject({ total: 1, limit: 50, offset: 0 });
    expect(
      (failed.body as { requests: Array<{ status: number }> }).requests[0]
        ?.status,
    ).toBe(502);
  });

  it("filters failed requests for error views", async () => {
    const user = "ledger-failed-filter";
    const key = await createKey(user, "Failed filter key");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ choices: [{ message: { content: "A" } }] }),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ error: { message: "Boom" } }),
        }),
    );

    for (let index = 0; index < 2; index += 1) {
      await request("POST", "/api/v1/generate", {
        apiKey: key.secret,
        body: { prompt: "Hello", provider: "sarvam" },
      });
    }

    const failed = await request("GET", "/api/requests?failed=true", {
      accessToken: `token-${user}`,
    });
    expect(failed.status).toBe(200);
    expect(failed.body).toMatchObject({ total: 1, limit: 50, offset: 0 });
    expect(
      (failed.body as { requests: Array<{ status: number }> }).requests[0]
        ?.status,
    ).toBe(502);
  });

  it("returns empty buckets in the usage timeseries", async () => {
    const user = "ledger-timeseries";
    const key = await createKey(user, "Timeseries key");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            choices: [{ message: { content: "A" } }],
            usage: { total_tokens: 12 },
          }),
        })
        .mockResolvedValueOnce({
          ok: false,
          status: 500,
          json: async () => ({ error: { message: "Boom" } }),
        }),
    );

    for (let index = 0; index < 2; index += 1) {
      await request("POST", "/api/v1/generate", {
        apiKey: key.secret,
        body: { prompt: "Hello", provider: "sarvam" },
      });
    }

    const series = await request("GET", "/api/usage/timeseries?range=24h", {
      accessToken: `token-${user}`,
    });
    expect(series.status).toBe(200);
    const body = series.body as {
      range: string;
      bucketMs: number;
      points: Array<{
        requests: number;
        errors: number;
        totalTokens: number;
      }>;
    };
    expect(body.range).toBe("24h");
    expect(body.bucketMs).toBe(60 * 60 * 1000);
    expect(body.points).toHaveLength(24);
    expect(body.points.reduce((sum, point) => sum + point.requests, 0)).toBe(2);
    expect(body.points.reduce((sum, point) => sum + point.errors, 0)).toBe(1);
    expect(body.points.reduce((sum, point) => sum + point.totalTokens, 0)).toBe(
      12,
    );

    const invalid = await request("GET", "/api/usage/timeseries?range=90d", {
      accessToken: `token-${user}`,
    });
    expect(invalid.status).toBe(400);
  });

  it("requires authentication for the ledger and summary", async () => {
    const ledger = await request("GET", "/api/requests");
    expect(ledger.status).toBe(401);
    const summary = await request("GET", "/api/usage/summary");
    expect(summary.status).toBe(401);
    const timeseries = await request("GET", "/api/usage/timeseries");
    expect(timeseries.status).toBe(401);
  });
});
