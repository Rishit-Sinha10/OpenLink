import express from "express";
import { createGenerateController } from "../controllers/generate.controller.js";
import { requireApiKey } from "../middleware/requireApiKey.middleware.js";
import { enforceLimits } from "../middleware/enforceLimits.middleware.js";
import type { ApiKeyService } from "../services/api-key.service.js";
import type { UsageService } from "../services/usage.service.js";
import type { RateLimitService } from "../services/rate-limit.service.js";

export interface GenerateRouterOptions {
  usageService: UsageService;
  rateLimitService: RateLimitService;
  defaultRateLimitPerMinute: number;
  defaultDailyRequestQuota: number;
}

export const createGenerateRouter = (
  apiKeyService: ApiKeyService,
  options: GenerateRouterOptions,
): express.Router => {
  const router = express.Router();
  router.post(
    "/generate",
    requireApiKey(apiKeyService),
    enforceLimits({
      usageService: options.usageService,
      rateLimitService: options.rateLimitService,
      defaultRateLimitPerMinute: options.defaultRateLimitPerMinute,
      defaultDailyRequestQuota: options.defaultDailyRequestQuota,
    }),
    createGenerateController(options.usageService),
  );
  return router;
};
