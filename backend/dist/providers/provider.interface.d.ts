import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
export interface AIProvider {
    generate(request: GenerateRequest): Promise<GenerateResponse>;
}
//# sourceMappingURL=provider.interface.d.ts.map