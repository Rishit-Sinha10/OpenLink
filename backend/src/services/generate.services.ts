import { providerRegistry } from "../providers/index.js";
import type { ProviderRegistry } from "../providers/provider.registry.js";
import type { GenerateInput } from "../schema/generate.schema.js";
import type { GenerateResponse } from "../types/generate.js";
import { AppError } from "../errors/appError.js";
import { ErrorCode } from "../errors/error-codes.js";
import { TimeoutError, withTimeout } from "../utils/withTimeout.js";
import { logger } from "../utils/logger.js";

const DEFAULT_PROVIDER_TIMEOUT_MS = 30_000;

export const generate = async (
  request: GenerateInput,
  registry: ProviderRegistry = providerRegistry,
): Promise<GenerateResponse> => {
  const provider = registry.get(request.provider);
  const timeoutMs =
    Number(process.env.PROVIDER_TIMEOUT_MS) || DEFAULT_PROVIDER_TIMEOUT_MS;
  const startedAt = Date.now();

  logger.info("generation_started", { provider: request.provider });

  try {
    const response = await withTimeout(
      provider.generate({ prompt: request.prompt }),
      timeoutMs,
    );
    logger.info("generation_completed", {
      provider: request.provider,
      model: response.model,
      duration_ms: Date.now() - startedAt,
    });
    return response;
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    if (error instanceof TimeoutError) {
      logger.error("generation_failed", {
        provider: request.provider,
        error: ErrorCode.PROVIDER_TIMEOUT,
        duration_ms: durationMs,
      });
      throw new AppError(
        "Provider request timed out",
        504,
        ErrorCode.PROVIDER_TIMEOUT,
      );
    }
    if (error instanceof AppError) {
      logger.error("generation_failed", {
        provider: request.provider,
        error: error.code,
        duration_ms: durationMs,
      });
      throw error;
    }
    const detail = error instanceof Error ? error.message : String(error);
    logger.error("generation_failed", {
      provider: request.provider,
      error: ErrorCode.PROVIDER_GENERATION_FAILED,
      duration_ms: durationMs,
      detail,
    });
    throw new AppError(
      "Failed to generate response",
      502,
      ErrorCode.PROVIDER_GENERATION_FAILED,
      detail,
    );
  }
};