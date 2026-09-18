import { describe, expect, it } from "vitest";
import { ProviderRegistry } from "./provider.registry.js";
import type { AIProvider } from "./provider.interface.js";
import { ErrorCode } from "../errors/error-codes.js";

const fakeProvider = (name: string): AIProvider => ({
  generate: async () => ({ provider: name, model: name, content: "fake" }),
});

describe("ProviderRegistry", () => {
  it("registers and resolves a provider", () => {
    const registry = new ProviderRegistry();
    const provider = fakeProvider("gemini");
    registry.register("gemini", provider);
    expect(registry.get("gemini")).toBe(provider);
  });

  it("resolves gemini and sarvam from the shared registry", async () => {
    const { providerRegistry } = await import("./index.js");
    expect(providerRegistry.get("gemini")).toBeDefined();
    expect(providerRegistry.get("sarvam")).toBeDefined();
  });

  it("throws PROVIDER_NOT_SUPPORTED for an unknown provider", () => {
    const registry = new ProviderRegistry();
    expect(() => registry.get("unknown")).toThrowError(
      expect.objectContaining({
        code: ErrorCode.PROVIDER_NOT_SUPPORTED,
        statusCode: 404,
      }),
    );
  });

  it("throws a clear message for an unknown provider", () => {
    const registry = new ProviderRegistry();
    let message = "";
    try {
      registry.get("unknown");
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    expect(message).toBe("Provider 'unknown' is not supported");
  });
});