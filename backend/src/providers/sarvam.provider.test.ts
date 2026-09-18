import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SarvamProvider } from "./sarvam.provider.js";

describe("SarvamProvider", () => {
  beforeEach(() => {
    process.env.SARVAM_API_KEY = "test-key";
    process.env.SARVAM_MODEL = "sarvam-105b";
    delete process.env.SARVAM_BASE_URL;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.SARVAM_API_KEY;
    delete process.env.SARVAM_MODEL;
  });

  it("returns a normalized OpenLink response", async () => {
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

    const provider = new SarvamProvider();
    const output = await provider.generate({ prompt: "Explain REST APIs" });

    expect(output).toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Sarvam reply",
    });
  });

  it("throws PROVIDER_AUTH_FAILED when the API key is missing", async () => {
    delete process.env.SARVAM_API_KEY;
    const provider = new SarvamProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_AUTH_FAILED",
    });
  });

  it("throws PROVIDER_AUTH_FAILED on 401 from the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 401,
        json: async () => ({ error: { message: "invalid key" } }),
      })),
    );
    const provider = new SarvamProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_AUTH_FAILED",
    });
  });

  it("throws PROVIDER_GENERATION_FAILED on upstream failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 500,
        json: async () => ({ error: { message: "upstream down" } }),
      })),
    );
    const provider = new SarvamProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_GENERATION_FAILED",
      statusCode: 502,
    });
  });

  it("throws PROVIDER_GENERATION_FAILED when content is empty", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: "" } }] }),
      })),
    );
    const provider = new SarvamProvider();
    await expect(provider.generate({ prompt: "hi" })).rejects.toMatchObject({
      code: "PROVIDER_GENERATION_FAILED",
    });
  });
});