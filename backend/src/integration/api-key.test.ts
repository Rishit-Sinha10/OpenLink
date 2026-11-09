import "./test-env.js";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../app.js";
import { ApiKeyService, hashApiKey } from "../services/api-key.service.js";
import { InMemoryApiKeyRepository } from "../repositories/api-key.repository.js";
import { UsageService } from "../services/usage.service.js";
import { InMemoryUsageRepository } from "../repositories/usage.repository.js";
import { request as httpRequest } from "node:http";
import type { Server } from "node:http";

const repository = new InMemoryApiKeyRepository();
const apiKeyService = new ApiKeyService(repository);
const usageService = new UsageService(new InMemoryUsageRepository());
const accessTokens: Record<string, string> = {
  "token-user-a": "user-a",
  "token-user-b": "user-b",
};
const testApp = createApp({
  apiKeyService,
  usageService,
  verifyUser: async (token) => accessTokens[token] ?? null,
});

interface ApiResponse {
  status: number;
  body: unknown;
}

interface RequestOptions {
  body?: unknown;
  accessToken?: string;
  apiKey?: string;
  apiKeyHeader?: "authorization" | "x-api-key";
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
      if (options.apiKeyHeader === "x-api-key") {
        headers["x-api-key"] = options.apiKey;
      } else {
        headers.authorization = `Bearer ${options.apiKey}`;
      }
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

async function createKey(name: string): Promise<{
  secret: string;
  id: string;
}> {
  const response = await request("POST", "/api/keys", {
    accessToken: "token-user-a",
    body: { name },
  });
  expect(response.status).toBe(201);
  const body = response.body as {
    secret: string;
    key: { id: string; revokedAt: string | null };
  };
  return { secret: body.secret, id: body.key.id };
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

describe("API key lifecycle", () => {
  it("creates a key, returns the secret once, and stores only a hash", async () => {
    const response = await request("POST", "/api/keys", {
      accessToken: "token-user-a",
      body: { name: "Production" },
    });

    expect(response.status).toBe(201);
    const body = response.body as {
      secret: string;
      key: Record<string, unknown>;
    };
    expect(body.secret).toMatch(/^ol_live_/);
    expect(body.key).toMatchObject({
      name: "Production",
      lastUsedAt: null,
      revokedAt: null,
    });
    expect(body.key).not.toHaveProperty("keyHash");
    expect(body.key).not.toHaveProperty("secret");

    const stored = await repository.findByHash(hashApiKey(body.secret));
    expect(stored).not.toBeNull();
    expect(stored?.userId).toBe("user-a");
    expect(stored?.keyHash).toBe(hashApiKey(body.secret));
    expect(stored?.keyHash).not.toBe(body.secret);
    expect(JSON.stringify(stored)).not.toContain(body.secret);
  });

  it("lists only the signed-in user's key metadata without secrets", async () => {
    const keyA = await createKey("User A key");
    const responseB = await request("POST", "/api/keys", {
      accessToken: "token-user-b",
      body: { name: "User B key" },
    });
    expect(responseB.status).toBe(201);
    const keyB = responseB.body as { secret: string };

    const listA = await request("GET", "/api/keys", {
      accessToken: "token-user-a",
    });
    expect(listA.status).toBe(200);
    const keysA = (listA.body as { keys: Array<Record<string, unknown>> }).keys;
    expect(keysA.some((key) => key.id === keyA.id)).toBe(true);
    for (const key of keysA) {
      expect(key).not.toHaveProperty("secret");
      expect(key).not.toHaveProperty("keyHash");
    }
    expect(
      keysA.some((key) => key.name === "User B key"),
    ).toBe(false);

    const listB = await request("GET", "/api/keys", {
      accessToken: "token-user-b",
    });
    const keysB = (listB.body as { keys: Array<Record<string, unknown>> }).keys;
    expect(keysB.some((key) => key.id === keyA.id)).toBe(false);
    expect(keysB.some((key) => key.last4 === keyB.secret.slice(-4))).toBe(
      true,
    );
  });

  it("does not let a user revoke another user's key", async () => {
    const key = await createKey("Owned by A");

    const response = await request("DELETE", `/api/keys/${key.id}`, {
      accessToken: "token-user-b",
    });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: "API_KEY_NOT_FOUND",
        message: "API key not found",
      },
    });
    await expect(apiKeyService.verify(key.secret)).resolves.not.toBeNull();
  });

  it("lets the owner revoke a key and stops accepting it", async () => {
    const key = await createKey("Revocable");

    const revoked = await request("DELETE", `/api/keys/${key.id}`, {
      accessToken: "token-user-a",
    });
    expect(revoked.status).toBe(200);
    const revokedKey = (revoked.body as { key: { revokedAt: string | null } })
      .key;
    expect(revokedKey.revokedAt).toEqual(expect.any(String));

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const generated = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(generated.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects missing, invalid, and revoked keys with a consistent 401 before any provider call", async () => {
    const revoked = await createKey("Already revoked");
    await request("DELETE", `/api/keys/${revoked.id}`, {
      accessToken: "token-user-a",
    });

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const attempts: RequestOptions[] = [
      {},
      { apiKey: "ol_live_this-key-does-not-exist" },
      { apiKey: revoked.secret },
      { apiKey: "not-even-an-openlink-key", apiKeyHeader: "x-api-key" },
    ];

    for (const attempt of attempts) {
      const response = await request("POST", "/api/v1/generate", {
        ...attempt,
        body: { prompt: "Hello", provider: "sarvam" },
      });
      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: {
          code: "UNAUTHORIZED",
          message: "Missing or invalid API key",
        },
      });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a valid key and preserves the existing normalized response shape", async () => {
    const key = await createKey("Gateway key");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: "Keyed reply" } }],
        }),
      })),
    );

    const viaAuthorization = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(viaAuthorization.status).toBe(200);
    expect(viaAuthorization.body).toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Keyed reply",
    });

    const viaHeader = await request("POST", "/api/v1/generate", {
      apiKey: key.secret,
      apiKeyHeader: "x-api-key",
      body: { prompt: "Hello", provider: "sarvam" },
    });
    expect(viaHeader.status).toBe(200);
    expect(viaHeader.body).toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Keyed reply",
    });
  });

  it("requires authentication to manage keys", async () => {
    const response = await request("GET", "/api/keys");
    expect(response.status).toBe(401);
  });
});
