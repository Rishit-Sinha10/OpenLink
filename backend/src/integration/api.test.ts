import "./test-env.js";
import { afterEach, beforeAll, afterAll, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => {
  const generateContent = vi.fn();
  class GoogleGenerativeAI {
    getGenerativeModel() {
      return { generateContent };
    }
  }
  return { GoogleGenerativeAI, generateContent };
});

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: hoisted.GoogleGenerativeAI,
}));

import { createApp } from "../app.js";
import { ApiKeyService } from "../services/api-key.service.js";
import { InMemoryApiKeyRepository } from "../repositories/api-key.repository.js";
import { UsageService } from "../services/usage.service.js";
import { InMemoryUsageRepository } from "../repositories/usage.repository.js";
import { request as httpRequest } from "node:http";
import type { Server } from "node:http";

const apiKeyService = new ApiKeyService(new InMemoryApiKeyRepository());
const usageService = new UsageService(new InMemoryUsageRepository());
const testApp = createApp({
  apiKeyService,
  usageService,
  verifyUser: async () => null,
});
let validKey = "";

let server: Server;
let port: number;

function post(body: unknown): Promise<{
  status: number;
  json: () => Promise<unknown>;
}> {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        hostname: "localhost",
        port,
        path: "/api/v1/generate",
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${validKey}`,
        },
      },
      (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () =>
          resolve({ status: res.statusCode ?? 0, json: async () => JSON.parse(data) }),
        );
      },
    );
    req.on("error", reject);
    req.write(JSON.stringify(body));
    req.end();
  });
}

beforeAll(async () => {
  validKey = (
    await apiKeyService.create("test-user", "integration test key")
  ).secret;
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

describe("POST /api/v1/generate", () => {
  it("returns normalized response for sarvam", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: "Sarvam reply" } }],
        }),
      })),
    );

    const response = await post({
      prompt: "Explain REST APIs in 3 sentences",
      provider: "sarvam",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Sarvam reply",
    });
  });

  it("returns normalized response for gemini", async () => {
    hoisted.generateContent.mockResolvedValueOnce({
      response: { text: () => "Gemini reply" },
    });

    const response = await post({
      prompt: "Explain REST APIs in 3 sentences",
      provider: "gemini",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      provider: "gemini",
      model: "gemini-test",
      content: "Gemini reply",
    });
  });

  it("returns INVALID_REQUEST for an empty body", async () => {
    const response = await post({});
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "INVALID_REQUEST", message: "Invalid request" },
    });
  });

  it("returns INVALID_REQUEST for a non-string prompt", async () => {
    const response = await post({ prompt: 123, provider: "gemini" });
    expect(response.status).toBe(400);
  });

  it("returns PROVIDER_NOT_SUPPORTED for an unknown provider", async () => {
    const response = await post({ prompt: "Hello", provider: "unknown" });
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      error: {
        code: "PROVIDER_NOT_SUPPORTED",
        message: "Provider 'unknown' is not supported",
      },
    });
  });

  it("returns INVALID_REQUEST when the provider is missing", async () => {
    const response = await post({ prompt: "Hello" });
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "INVALID_REQUEST", message: "Invalid request" },
    });
  });

  it("returns INVALID_REQUEST for an empty prompt", async () => {
    const response = await post({ prompt: "", provider: "gemini" });
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "INVALID_REQUEST", message: "Invalid request" },
    });
  });

  it("returns INVALID_REQUEST for a whitespace-only prompt", async () => {
    const response = await post({ prompt: "   ", provider: "gemini" });
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: { code: "INVALID_REQUEST", message: "Invalid request" },
    });
  });

  it("returns PROVIDER_GENERATION_FAILED when the provider returns an error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 503,
        json: async () => ({ error: { message: "Service unavailable" } }),
      })),
    );

    const response = await post({ prompt: "Hello", provider: "sarvam" });
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: {
        code: "PROVIDER_GENERATION_FAILED",
        message: "Failed to generate response",
      },
    });
  });

  it("returns PROVIDER_AUTH_FAILED when the provider rejects the credentials", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 401,
        json: async () => ({ error: { message: "Unauthorized" } }),
      })),
    );

    const response = await post({ prompt: "Hello", provider: "sarvam" });
    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toEqual({
      error: {
        code: "PROVIDER_AUTH_FAILED",
        message: "Provider authentication failed",
      },
    });
  });

  it("returns PROVIDER_TIMEOUT when the provider does not respond in time", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));

    const previousTimeout = process.env.PROVIDER_TIMEOUT_MS;
    process.env.PROVIDER_TIMEOUT_MS = "25";
    try {
      const response = await post({ prompt: "Hello", provider: "sarvam" });
      expect(response.status).toBe(504);
      await expect(response.json()).resolves.toEqual({
        error: {
          code: "PROVIDER_TIMEOUT",
          message: "Provider request timed out",
        },
      });
    } finally {
      if (previousTimeout === undefined) {
        delete process.env.PROVIDER_TIMEOUT_MS;
      } else {
        process.env.PROVIDER_TIMEOUT_MS = previousTimeout;
      }
    }
  });

  it("keeps serving requests after a provider failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: "Boom" } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: "Recovered" } }] }),
      });
    vi.stubGlobal("fetch", fetchMock);

    const failed = await post({ prompt: "Hello", provider: "sarvam" });
    expect(failed.status).toBe(502);
    await expect(failed.json()).resolves.toEqual({
      error: {
        code: "PROVIDER_GENERATION_FAILED",
        message: "Failed to generate response",
      },
    });

    const recovered = await post({ prompt: "Hello", provider: "sarvam" });
    expect(recovered.status).toBe(200);
    await expect(recovered.json()).resolves.toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Recovered",
    });
  });
});