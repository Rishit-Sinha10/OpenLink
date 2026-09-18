import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
import { AppError } from "../errors/appError.js";
const DEFAULT_MODEL = "sarvam-105b";
const DEFAULT_BASE_URL = "https://api.sarvam.ai/v1/chat/completions";

interface SarvamResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export class SarvamProvider implements AIProvider {
  private readonly apiKey: string | undefined;
  private readonly model: string;

  constructor() {
    this.apiKey = process.env.SARVAM_API_KEY;
    this.model = process.env.SARVAM_MODEL?.trim() || DEFAULT_MODEL;
  }

  async generate(request: GenerateRequest): Promise<GenerateResponse> {
    if (!this.apiKey) {
      throw new AppError(
        "Sarvam API key is not configured. Set SARVAM_API_KEY in the environment.",
        500,
        "SARVAM_API_KEY_NOT_CONFIGURED",
      );
    }

    try {
      const response = await fetch(
        process.env.SARVAM_BASE_URL?.trim() || DEFAULT_BASE_URL,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.model,
            messages: [{ role: "user", content: request.prompt }],
          }),
        },
      );

      const payload = (await response.json()) as SarvamResponse & {
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(payload.error?.message || `HTTP ${response.status}`);
      }

      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error("Sarvam returned an empty response");
      }

      return {
        provider: "sarvam",
        model: this.model,
        content,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new AppError(
        `Sarvam generation failed: ${message}`,
        502,
        "SARVAM_GENERATION_FAILED",
      );
    }
  }
}
