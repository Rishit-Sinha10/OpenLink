import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
export interface AIProvider {
  generate(request: GenerateRequest): Promise<GenerateResponse>;
}
