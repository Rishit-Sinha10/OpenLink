import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
export class MockProvider implements AIProvider {
  async generate(request: GenerateRequest): Promise<GenerateResponse> {
    return {
      provider: "mock",
      model: "mock",
      content: `Mock response for: ${request.prompt}`,
    };
  }
}
