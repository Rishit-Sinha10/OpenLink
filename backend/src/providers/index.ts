import { ProviderRegistry } from "./provider.registry.js";
import { GeminiProvider } from "./gemini.provider.js";
import { SarvamProvider } from "./sarvam.provider.js";

export const providerRegistry = new ProviderRegistry();
providerRegistry.register("gemini", new GeminiProvider());
providerRegistry.register("sarvam", new SarvamProvider());