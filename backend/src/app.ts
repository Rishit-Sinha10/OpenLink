import express from "express";
import { createGenerateRouter } from "./routes/unified-api.route.js";
import { createApiKeyRouter } from "./routes/api-key.route.js";
import { createUsageRouter } from "./routes/usage.route.js";
import { docsRouter } from "./docs/docs.route.js";
import { errorHandler } from "./middleware/errorHandler.middleware.js";
import { requestId } from "./middleware/requestId.middleware.js";
import { cors } from "./middleware/cors.middleware.js";
import type { ApiKeyService } from "./services/api-key.service.js";
import { createDefaultApiKeyService } from "./services/api-key.service.js";
import type { UsageService } from "./services/usage.service.js";
import { createDefaultUsageService } from "./services/usage.service.js";
import {
  createDefaultRateLimitService,
  type RateLimitService,
} from "./services/rate-limit.service.js";
import {
  createSupabaseUserVerifier,
  type VerifyUser,
} from "./services/user-auth.service.js";

export interface AppDependencies {
  apiKeyService?: ApiKeyService;
  usageService?: UsageService;
  rateLimitService?: RateLimitService;
  verifyUser?: VerifyUser;
}

const positiveInteger = (
  value: string | undefined,
  fallback: number,
): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.floor(parsed)
    : fallback;
};

export const createApp = (dependencies: AppDependencies = {}) => {
  const apiKeyService =
    dependencies.apiKeyService ?? createDefaultApiKeyService();
  const usageService =
    dependencies.usageService ?? createDefaultUsageService();
  const rateLimitService =
    dependencies.rateLimitService ?? createDefaultRateLimitService();
  const defaultRateLimitPerMinute = positiveInteger(
    process.env.DEFAULT_RATE_LIMIT_PER_MINUTE,
    60,
  );
  const defaultDailyRequestQuota = positiveInteger(
    process.env.DEFAULT_DAILY_REQUEST_QUOTA,
    1000,
  );
  const verifyUser =
    dependencies.verifyUser ??
    createSupabaseUserVerifier({
      url:
        process.env.SUPABASE_URL ??
        process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey:
        process.env.SUPABASE_ANON_KEY ??
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    });

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(requestId());
  app.use(cors());
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      message: "OpenLink Backend Is Running Healthy",
      persistence: process.env.DATABASE_URL?.trim() ? "postgres" : "file",
      rateLimitStore: process.env.REDIS_URL?.trim() ? "redis" : "memory",
      timestamp: new Date().toISOString(),
    });
  });
  app.use(
    "/api/v1",
    createGenerateRouter(apiKeyService, {
      usageService,
      rateLimitService,
      defaultRateLimitPerMinute,
      defaultDailyRequestQuota,
    }),
  );
  app.use("/api/keys", createApiKeyRouter(apiKeyService, verifyUser));
  app.use("/api", createUsageRouter(usageService, verifyUser));
  app.use(docsRouter);
  // Error middleware MUST be after routes
  app.use(errorHandler);
  return app;
};

export const app = createApp();
