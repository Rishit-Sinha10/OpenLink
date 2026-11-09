import express from "express";
import { createGenerateController } from "../controllers/generate.controller.js";
import type { UsageService } from "../services/usage.service.js";

export const createOpenLinkMiddlewareRouter = (
  usageService: UsageService,
): express.Router => {
  const router = express.Router();
  router.post("/", createGenerateController(usageService));
  return router;
};
