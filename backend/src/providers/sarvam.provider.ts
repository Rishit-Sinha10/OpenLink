import type { AIProvider } from "../providers/provider.interface.js";
import type { GenerateRequest, GenerateResponse } from "../types/generate.js";
import { AppError } from "../errors/appError.js";
import { ErrorCode } from "../errors/error-codes.js";

const DEFAULT_MODEL = "sarvam-105b";
const DEFAULT_BASE_URL = "https://api.sarvam.ai/v1/chat/completions";

interface SarvamResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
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
        "Provider API key is not configured",
        502,
        ErrorCode.PROVIDER_AUTH_FAILED,
        "Sarvam API key is not configured. Set SARVAM_API_KEY in the environment.",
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
            messages: [
              {
                role: "user",
                content: request.prompt,
              },
            ],
            reasoning_effort: null,
          }),
        },
      );

      const payload = (await response.json()) as SarvamResponse & {
        error?: { message?: string };
      };

      if (!response.ok) {
        const detail = `Sarvam HTTP ${response.status}: ${
          payload.error?.message ?? "Provider returned an error"
        }`;
        if (response.status === 401 || response.status === 403) {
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

      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new AppError(
          "Failed to generate response",
          502,
          ErrorCode.PROVIDER_GENERATION_FAILED,
          "Sarvam returned an empty response",
        );
      }

      return {
        provider: "sarvam",
        model: this.model,
        content,
        ...(payload.usage
          ? {
              usage: {
                inputTokens: payload.usage.prompt_tokens ?? null,
                outputTokens: payload.usage.completion_tokens ?? null,
                totalTokens: payload.usage.total_tokens ?? null,
              },
            }
          : {}),
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new AppError(
        "Failed to generate response",
        502,
        ErrorCode.PROVIDER_GENERATION_FAILED,
        `Sarvam generation failed: ${message}`,
      );
    }
  }
}
