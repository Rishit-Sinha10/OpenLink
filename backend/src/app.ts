import express from "express";
import { createGenerateRouter } from "./routes/unified-api.route.js";
import { createApiKeyRouter } from "./routes/api-key.route.js";
import { docsRouter } from "./docs/docs.route.js";
import { errorHandler } from "./middleware/errorHandler.middleware.js";
import type { ApiKeyService } from "./services/api-key.service.js";
import { createDefaultApiKeyService } from "./services/api-key.service.js";
import {
  createSupabaseUserVerifier,
  type VerifyUser,
} from "./services/user-auth.service.js";

export interface AppDependencies {
  apiKeyService?: ApiKeyService;
  verifyUser?: VerifyUser;
}

export const createApp = (dependencies: AppDependencies = {}) => {
  const apiKeyService =
    dependencies.apiKeyService ?? createDefaultApiKeyService();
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
  app.use(express.json());
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      message: "OpenLink Backend Is Running Healthy",
      timestamp: new Date().toISOString(),
    });
  });
  app.use("/api/v1", createGenerateRouter(apiKeyService));
  app.use("/api/keys", createApiKeyRouter(apiKeyService, verifyUser));
  app.use(docsRouter);
  // Error middleware MUST be after routes
  app.use(errorHandler);
  return app;
};

export const app = createApp();
