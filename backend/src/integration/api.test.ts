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

import { app } from "../app.js";
import { request as httpRequest } from "node:http";
import type { Server } from "node:http";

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
        headers: { "content-type": "application/json" },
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
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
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
});