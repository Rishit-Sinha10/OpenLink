import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
import { AppError } from "../errors/appError.js";
const DEFAULT_MODEL = "gemini-3.6-flash";
export class GeminiProvider implements AIProvider {
  private readonly genAI?: GoogleGenerativeAI;
  private readonly model: string;
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
    this.model = process.env.GEMINI_MODEL ?? DEFAULT_MODEL;
  }
  async generate(request: GenerateRequest): Promise<GenerateResponse> {
    if (!this.genAI) {
      throw new AppError(
        "Gemini API key is not configured. Set GEMINI_API_KEY in the environment.",
        500,
        "GEMINI_API_KEY_NOT_CONFIGURED",
      );
    }
    try {
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(request.prompt);
      return {
        provider: "gemini",
        model: this.model,
        content: result.response.text(),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new AppError(
        `Gemini generation failed: ${message}`,
        502,
        "GEMINI_GENERATION_FAILED",
      );
    }
  }
}
