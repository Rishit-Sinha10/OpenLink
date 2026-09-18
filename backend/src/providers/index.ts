import { ProviderRegistry } from "../providers/provider.registry.js";
import { MockProvider } from "../providers/mock.providers.js";
import { GeminiProvider } from "./gemini.provider.js";
import { SarvamProvider } from "./sarvam.provider.js";
export const providerRegistry = new ProviderRegistry();
providerRegistry.register("mock", new MockProvider());
providerRegistry.register("gemini", new GeminiProvider());
providerRegistry.register("sarvam", new SarvamProvider());
