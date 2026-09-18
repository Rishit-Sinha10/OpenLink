import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const generateContent = vi.fn();
  class GoogleGenerativeAI {
    getGenerativeModel() {
      return { generateContent };
    }
  }
  return { GoogleGenerativeAI, generateContent };
});

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: mocks.GoogleGenerativeAI,
}));

import { GeminiProvider } from "./gemini.provider.js";

describe("GeminiProvider", () => {
  beforeEach(() => {
    process.env.GEMINI_API_KEY = "test-key";
    process.env.GEMINI_MODEL = "gemini-test";
    mocks.generateContent.mockReset();
  });

  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_MODEL;
  });

  it("returns a normalized OpenLink response", async () => {
    mocks.generateContent.mockResolvedValueOnce({
      response: { text: () => "Gemini reply" },
    });
    const provider = new GeminiProvider();
    const output = await provider.generate({ prompt: "Explain REST APIs" });
    expect(output).toEqual({
      provider: "gemini",
      model: "gemini-test",
      content: "Gemini reply",
    });
  });

  it("throws PROVIDER_AUTH_FAILED when the API key is missing", async () => {
    delete process.env.GEMINI_API_KEY;
    const provider = new GeminiProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_AUTH_FAILED",
    });
  });

  it("throws PROVIDER_AUTH_FAILED when the upstream reports 401/403", async () => {
    mocks.generateContent.mockRejectedValueOnce(
      new Error("[401 Unauthorized] API key not valid. Please pass a valid API key."),
    );
    const provider = new GeminiProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_AUTH_FAILED",
    });
  });

  it("throws PROVIDER_GENERATION_FAILED on upstream failure", async () => {
    mocks.generateContent.mockRejectedValueOnce(new Error("upstream down"));
    const provider = new GeminiProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_GENERATION_FAILED",
      statusCode: 502,
    });
  });
});