import type { RequestHandler } from "express";
import { generateSchema } from "../schema/generate.schema.js";
import { generate } from "../services/generate.services.js";
import { ErrorCode } from "../errors/error-codes.js";
import { AppError } from "../errors/appError.js";
import { logger } from "../utils/logger.js";
import type { UsageService } from "../services/usage.service.js";

const ENDPOINT = "/api/v1/generate";

export const createGenerateController = (
  usageService: UsageService,
): RequestHandler => {
  return async (req, res, next) => {
    const startedAt = Date.now();
    const requestId = String(res.locals.requestId ?? "");
    const userId = String(res.locals.userId ?? "");
    const apiKeyId = String(res.locals.apiKeyId ?? "");
    const body = req.body as { provider?: unknown } | undefined;
    const requestedProvider =
      typeof body?.provider === "string" ? body.provider : "unknown";

    const logUsage = async (
      status: number,
      errorCode: string | null,
      provider: string,
      model: string | null,
      totalTokens: number | null = null,
    ) => {
      try {
        await usageService.record({
          requestId,
          userId,
          apiKeyId,
          endpoint: ENDPOINT,
          provider,
          model,
          status,
          errorCode,
          latencyMs: Date.now() - startedAt,
          totalTokens,
        });
      } catch (error) {
        logger.error("usage_record_failed", {
          requestId,
          detail: error instanceof Error ? error.message : String(error),
        });
      }
    };

    const result = generateSchema.safeParse(req.body);
    if (!result.success) {
      logger.error("validation_failed", { detail: result.error.issues });
      await logUsage(
        400,
        ErrorCode.INVALID_REQUEST,
        requestedProvider,
        null,
      );
      res.status(400).json({
        error: {
          code: ErrorCode.INVALID_REQUEST,
          message: "Invalid request",
        },
      });
      return;
    }

    try {
      const response = await generate(result.data);
      await logUsage(
        200,
        null,
        response.provider,
        response.model,
        response.usage?.totalTokens ?? null,
      );
      res.json({
        provider: response.provider,
        model: response.model,
        content: response.content,
      });
    } catch (err) {
      const appError = err instanceof AppError ? err : null;
      await logUsage(
        appError?.statusCode ?? 500,
        appError?.code ?? ErrorCode.INTERNAL_SERVER_ERROR,
        result.data.provider,
        null,
      );
      next(err);
    }
  };
};
