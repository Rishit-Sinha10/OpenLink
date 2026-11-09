import type { RequestHandler } from "express";
import type { ApiKeyRecord } from "../types/api-key.js";
import type { UsageService } from "../services/usage.service.js";
import type { RateLimitService } from "../services/rate-limit.service.js";
import { ErrorCode } from "../errors/error-codes.js";
import { logger } from "../utils/logger.js";

export interface ApiLimitOptions {
  rateLimitService: RateLimitService;
  usageService: UsageService;
  defaultRateLimitPerMinute: number;
  defaultDailyRequestQuota: number;
  now?: () => number;
}

const ENDPOINT = "/api/v1/generate";

const startOfUtcDay = (timestamp: number): string => {
  const date = new Date(timestamp);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString();
};

export const enforceLimits = (options: ApiLimitOptions): RequestHandler => {
  return async (req, res, next) => {
    const record = res.locals.apiKey as ApiKeyRecord | undefined;
    if (!record) {
      next();
      return;
    }

    const now = options.now?.() ?? Date.now();
    const quota =
      record.dailyRequestQuota ?? options.defaultDailyRequestQuota;
    const body = req.body as { provider?: unknown } | undefined;
    const provider =
      typeof body?.provider === "string" ? body.provider : "unknown";

    const logRejection = async (errorCode: string) => {
      try {
        await options.usageService.record({
          requestId: String(res.locals.requestId ?? ""),
          userId: record.userId,
          apiKeyId: record.id,
          endpoint: ENDPOINT,
          provider,
          model: null,
          status: 429,
          errorCode,
          latencyMs: 0,
          totalTokens: null,
        });
      } catch (error) {
        logger.error("usage_record_failed", {
          detail: error instanceof Error ? error.message : String(error),
        });
      }
    };

    try {
      if (quota > 0) {
        const used = await options.usageService.countForApiKeySince(
          record.id,
          startOfUtcDay(now),
        );
        if (used >= quota) {
          await logRejection(ErrorCode.QUOTA_EXCEEDED);
          res.status(429).json({
            error: {
              code: ErrorCode.QUOTA_EXCEEDED,
              message: "Daily request quota exceeded",
            },
          });
          return;
        }
      }

      const rateLimit =
        record.rateLimitPerMinute ?? options.defaultRateLimitPerMinute;
      if (rateLimit > 0) {
        const result = await options.rateLimitService.check(
          record.id,
          rateLimit,
        );
        res.setHeader("X-RateLimit-Limit", String(rateLimit));
        res.setHeader("X-RateLimit-Remaining", String(result.remaining));
        if (!result.allowed) {
          res.setHeader(
            "Retry-After",
            String(result.retryAfterSeconds),
          );
          await logRejection(ErrorCode.RATE_LIMITED);
          res.status(429).json({
            error: {
              code: ErrorCode.RATE_LIMITED,
              message: "Rate limit exceeded",
            },
          });
          return;
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
