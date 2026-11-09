import express from "express";
import { generateController } from "../controllers/generate.controller.js";
import { requireApiKey } from "../middleware/requireApiKey.middleware.js";
import type { ApiKeyService } from "../services/api-key.service.js";

export const createGenerateRouter = (
  apiKeyService: ApiKeyService,
): express.Router => {
  const router = express.Router();
  router.post(
    "/generate",
    requireApiKey(apiKeyService),
    generateController,
  );
  return router;
};
