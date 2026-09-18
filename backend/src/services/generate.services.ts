import { providerRegistry } from "../providers/index.js";
import type { GenerateRequest } from "../types/generate.js";
export const generate = async (request: GenerateRequest) => {
  const providerName = request.provider || "mock";
  const provider = providerRegistry.get(providerName);
  return provider.generate(request);
};
