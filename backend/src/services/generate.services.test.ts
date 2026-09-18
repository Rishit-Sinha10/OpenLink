import { afterEach, describe, expect, it } from "vitest";
import { generate } from "./generate.services.js";
import { ProviderRegistry } from "../providers/provider.registry.js";
import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateInput } from "../schema/generate.schema.js";
import type { GenerateResponse } from "../types/generate.js";

const sarvamProvider: AIProvider = {
  generate: async ({ prompt }): Promise<GenerateResponse> => ({
    provider: "sarvam",
    model: "sarvam-105b",
    content: `Sarvam said: ${prompt}`,
  }),
};

describe("generate service", () => {
  afterEach(() => {
    delete process.env.PROVIDER_TIMEOUT_MS;
  });

  it("resolves the provider via the registry and returns the normalized response", async () => {
    const registry = new ProviderRegistry();
    registry.register("sarvam", sarvamProvider);

    const output = await generate(
      { prompt: "Explain REST APIs", provider: "sarvam" },
      registry,
    );

    expect(output).toEqual({
      provider: "sarvam",
      model: "sarvam-105b",
      content: "Sarvam said: Explain REST APIs",
    });
  });

  it("throws PROVIDER_NOT_SUPPORTED for an unsupported provider", async () => {
    const registry = new ProviderRegistry();

    await expect(
      generate({ prompt: "Hello", provider: "unknown" } as GenerateInput, registry),
    ).rejects.toMatchObject({
      code: "PROVIDER_NOT_SUPPORTED",
      statusCode: 404,
    });
  });

  it("converts a raw provider failure into PROVIDER_GENERATION_FAILED", async () => {
    const registry = new ProviderRegistry();
    registry.register("sarvam", {
      generate: async () => {
        throw new Error("provider exploded");
      },
    });

    await expect(
      generate({ prompt: "hi", provider: "sarvam" }, registry),
    ).rejects.toMatchObject({
      code: "PROVIDER_GENERATION_FAILED",
      statusCode: 502,
    });
  });

  it("passes through typed provider AppErrors unchanged", async () => {
    const { AppError } = await import("../errors/appError.js");
    const { ErrorCode } = await import("../errors/error-codes.js");

    const registry = new ProviderRegistry();
    registry.register("gemini", {
      generate: async () => {
        throw new AppError(
          "Provider request timed out",
          504,
          ErrorCode.PROVIDER_TIMEOUT,
        );
      },
    });

    await expect(
      generate({ prompt: "hi", provider: "gemini" }, registry),
    ).rejects.toMatchObject({
      code: "PROVIDER_TIMEOUT",
      statusCode: 504,
    });
  });

  it("throws PROVIDER_TIMEOUT when the provider does not respond in time", async () => {
    process.env.PROVIDER_TIMEOUT_MS = "50";
    const registry = new ProviderRegistry();
    registry.register("gemini", {
      generate: () => new Promise<GenerateResponse>(() => {}),
    });

    await expect(
      generate({ prompt: "hi", provider: "gemini" }, registry),
    ).rejects.toMatchObject({
      code: "PROVIDER_TIMEOUT",
      statusCode: 504,
    });
  });
});