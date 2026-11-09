import "./test-env.js";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";
import { ApiKeyService } from "../services/api-key.service.js";
import { InMemoryApiKeyRepository } from "../repositories/api-key.repository.js";
import { UsageService } from "../services/usage.service.js";
import { InMemoryUsageRepository } from "../repositories/usage.repository.js";
import { RateLimitService } from "../services/rate-limit.service.js";
import { request as httpRequest } from "node:http";
import type { IncomingHttpHeaders, Server } from "node:http";

const apiKeyService = new ApiKeyService(new InMemoryApiKeyRepository());
const usageService = new UsageService(new InMemoryUsageRepository());
const rateLimitService = new RateLimitService();
const testApp = createApp({
  apiKeyService,
  usageService,
  rateLimitService,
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

interface KeyLimits {
  rateLimitPerMinute?: number;
  dailyRequestQuota?: number;
}

async function createKey(
  user: string,
  name: string,
  limits: KeyLimits = {},
): Promise<{ secret: string; id: string; key: Record<string, unknown> }> {
  const response = await request("POST", "/api/keys", {
    accessToken: `token-${user}`,
    body: { name, ...limits },
  });
  expect(response.status).toBe(201);
  const body = response.body as {
    secret: string;
    key: { id: string } & Record<string, unknown>;
  };
  return { secret: body.secret, id: body.key.id, key: body.key };
}

function stubSarvamSuccess() {
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content: "Limited" } }] }),
  }));
}

function generate(apiKey: string) {
  return request("POST", "/api/v1/generate", {
    apiKey,
    body: { prompt: "Hello", provider: "sarvam" },
  });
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

describe("Per-key rate limits and quotas", () => {
  it("stores per-key limit overrides and returns them in metadata", async () => {
    const created = await createKey("limits-metadata", "Custom limits", {
      rateLimitPerMinute: 7,
      dailyRequestQuota: 70,
    });
    expect(created.key).toMatchObject({
      rateLimitPerMinute: 7,
      dailyRequestQuota: 70,
    });

    const defaulted = await createKey(
      "limits-metadata",
      "Default limits",
    );
    expect(defaulted.key).toMatchObject({
      rateLimitPerMinute: null,
      dailyRequestQuota: null,
    });
  });

  it("rejects requests over the per-minute limit before calling the provider", async () => {
    const user = "limits-rate";
    const key = await createKey(user, "Rate limited", {
      rateLimitPerMinute: 2,
      dailyRequestQuota: 100,
    });
    const fetchMock = stubSarvamSuccess();
    vi.stubGlobal("fetch", fetchMock);

    const first = await generate(key.secret);
    const second = await generate(key.secret);
    const third = await generate(key.secret);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.body).toEqual({
      error: {
        code: "RATE_LIMITED",
        message: "Rate limit exceeded",
      },
    });
    expect(third.headers["retry-after"]).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const ledger = await request(
      "GET",
      "/api/requests?status=429",
      { accessToken: `token-${user}` },
    );
    expect(ledger.body).toMatchObject({ total: 1 });
    expect(
      (ledger.body as { requests: Array<Record<string, unknown>> }).requests[0],
    ).toMatchObject({ status: 429, errorCode: "RATE_LIMITED" });
  });

  it("rejects requests over the daily quota and does not consume quota for rejected attempts", async () => {
    const user = "limits-quota";
    const key = await createKey(user, "Daily quota", {
      rateLimitPerMinute: 100,
      dailyRequestQuota: 2,
    });
    const fetchMock = stubSarvamSuccess();
    vi.stubGlobal("fetch", fetchMock);

    const first = await generate(key.secret);
    const second = await generate(key.secret);
    const third = await generate(key.secret);
    const fourth = await generate(key.secret);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(fourth.status).toBe(429);
    expect(third.body).toEqual({
      error: {
        code: "QUOTA_EXCEEDED",
        message: "Daily request quota exceeded",
      },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps rate limits isolated per API key", async () => {
    const user = "limits-isolation";
    const keyA = await createKey(user, "Key A", {
      rateLimitPerMinute: 1,
      dailyRequestQuota: 100,
    });
    const keyB = await createKey(user, "Key B", {
      rateLimitPerMinute: 1,
      dailyRequestQuota: 100,
    });
    vi.stubGlobal("fetch", stubSarvamSuccess());

    expect((await generate(keyA.secret)).status).toBe(200);
    expect((await generate(keyA.secret)).status).toBe(429);
    expect((await generate(keyB.secret)).status).toBe(200);
  });

  it("keeps quota isolated per API key", async () => {
    const user = "limits-quota-isolation";
    const keyA = await createKey(user, "Quota A", {
      rateLimitPerMinute: 100,
      dailyRequestQuota: 1,
    });
    const keyB = await createKey(user, "Quota B", {
      rateLimitPerMinute: 100,
      dailyRequestQuota: 1,
    });
    vi.stubGlobal("fetch", stubSarvamSuccess());

    expect((await generate(keyA.secret)).status).toBe(200);
    expect((await generate(keyA.secret)).status).toBe(429);
    expect((await generate(keyB.secret)).status).toBe(200);
  });

  it("updates limits on an existing key and can reset them to defaults", async () => {
    const user = "limits-update";
    const key = await createKey(user, "Editable key");

    const updated = await request("PATCH", `/api/keys/${key.id}`, {
      accessToken: `token-${user}`,
      body: { rateLimitPerMinute: 3, dailyRequestQuota: 30 },
    });
    expect(updated.status).toBe(200);
    expect((updated.body as { key: Record<string, unknown> }).key).toMatchObject(
      { id: key.id, rateLimitPerMinute: 3, dailyRequestQuota: 30 },
    );

    const listed = await request("GET", "/api/keys", {
      accessToken: `token-${user}`,
    });
    const listedKey = (
      listed.body as { keys: Array<{ id: string } & Record<string, unknown>> }
    ).keys.find((entry) => entry.id === key.id);
    expect(listedKey).toMatchObject({
      rateLimitPerMinute: 3,
      dailyRequestQuota: 30,
    });

    const reset = await request("PATCH", `/api/keys/${key.id}`, {
      accessToken: `token-${user}`,
      body: { rateLimitPerMinute: null, dailyRequestQuota: null },
    });
    expect(reset.status).toBe(200);
    expect((reset.body as { key: Record<string, unknown> }).key).toMatchObject({
      rateLimitPerMinute: null,
      dailyRequestQuota: null,
    });

    const empty = await request("PATCH", `/api/keys/${key.id}`, {
      accessToken: `token-${user}`,
      body: {},
    });
    expect(empty.status).toBe(400);

    const otherUser = await request("PATCH", `/api/keys/${key.id}`, {
      accessToken: "token-limits-update-other",
      body: { rateLimitPerMinute: 9 },
    });
    expect(otherUser.status).toBe(404);
  });

  it("reports usage grouped per API key", async () => {
    const user = "limits-by-key";
    const keyA = await createKey(user, "Usage A", {
      rateLimitPerMinute: 100,
      dailyRequestQuota: 100,
    });
    const keyB = await createKey(user, "Usage B", {
      rateLimitPerMinute: 100,
      dailyRequestQuota: 100,
    });
    vi.stubGlobal("fetch", stubSarvamSuccess());

    expect((await generate(keyA.secret)).status).toBe(200);
    expect((await generate(keyA.secret)).status).toBe(200);
    expect((await generate(keyB.secret)).status).toBe(200);

    const usage = await request("GET", "/api/usage/by-key", {
      accessToken: `token-${user}`,
    });
    expect(usage.status).toBe(200);
    const byApiKey = (
      usage.body as {
        byApiKey: Array<{ apiKeyId: string } & Record<string, unknown>>;
      }
    ).byApiKey;
    expect(byApiKey).toHaveLength(2);
    expect(
      byApiKey.find((entry) => entry.apiKeyId === keyA.id),
    ).toMatchObject({ requests: 2, errors: 0, averageLatencyMs: expect.any(Number) });
    expect(
      byApiKey.find((entry) => entry.apiKeyId === keyB.id),
    ).toMatchObject({ requests: 1, errors: 0 });

    const otherUser = await request("GET", "/api/usage/by-key", {
      accessToken: "token-limits-by-key-other",
    });
    expect(otherUser.body).toEqual({ byApiKey: [] });
  });
});
