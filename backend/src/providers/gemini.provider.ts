import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
import { AppError } from "../errors/appError.js";
import { ErrorCode } from "../errors/error-codes.js";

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
        "Provider API key is not configured",
        502,
        ErrorCode.PROVIDER_AUTH_FAILED,
        "Gemini API key is not configured. Set GEMINI_API_KEY in the environment.",
      );
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(request.prompt);
      const metadata = result.response.usageMetadata;
      const usage = metadata
        ? {
            inputTokens: metadata.promptTokenCount ?? null,
            outputTokens: metadata.candidatesTokenCount ?? null,
            totalTokens: metadata.totalTokenCount ?? null,
          }
        : undefined;
      return {
        provider: "gemini",
        model: this.model,
        content: result.response.text(),
        ...(usage ? { usage } : {}),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const detail = `Gemini generation failed: ${message}`;
      if (/401|403|api key|unauthorized|permission|denied/i.test(message)) {
        throw new AppError(
          "Provider authentication failed",
          502,
          ErrorCode.PROVIDER_AUTH_FAILED,
          detail,
        );
      }
      throw new AppError(
        "Failed to generate response",
        502,
        ErrorCode.PROVIDER_GENERATION_FAILED,
        detail,
      );
    }
  }
}