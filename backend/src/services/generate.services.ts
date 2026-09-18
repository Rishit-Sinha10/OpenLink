import { MockProvider } from "../providers/mock.providers.js";
import type { GenerateRequest } from "../types/generate.js";
const provider = new MockProvider();
export const generate = async (request: GenerateRequest) => {
  return provider.generate(request);
};
