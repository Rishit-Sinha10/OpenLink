import express from "express";
import type { UsageService } from "../services/usage.service.js";
import type { VerifyUser } from "../services/user-auth.service.js";
import { requireUser } from "../middleware/requireUser.middleware.js";
import {
  listRequestsController,
  usageByApiKeyController,
  usageSummaryController,
  usageTimeseriesController,
} from "../controllers/usage.controller.js";

export const createUsageRouter = (
  service: UsageService,
  verifyUser: VerifyUser,
): express.Router => {
  const router = express.Router();
  router.use(requireUser(verifyUser));
  router.get("/requests", listRequestsController(service));
  router.get("/usage/summary", usageSummaryController(service));
  router.get("/usage/timeseries", usageTimeseriesController(service));
  router.get("/usage/by-key", usageByApiKeyController(service));
  return router;
};
