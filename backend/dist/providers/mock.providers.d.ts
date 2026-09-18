import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
export declare class MockProvider implements AIProvider {
    generate(request: GenerateRequest): Promise<GenerateResponse>;
}
//# sourceMappingURL=mock.providers.d.ts.map