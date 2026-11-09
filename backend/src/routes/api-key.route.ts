import express from "express";
import type { ApiKeyService } from "../services/api-key.service.js";
import type { VerifyUser } from "../services/user-auth.service.js";
import { requireUser } from "../middleware/requireUser.middleware.js";
import {
  createApiKeyController,
  listApiKeysController,
  revokeApiKeyController,
  updateApiKeyController,
} from "../controllers/api-key.controller.js";

export const createApiKeyRouter = (
  service: ApiKeyService,
  verifyUser: VerifyUser,
): express.Router => {
  const router = express.Router();
  router.use(requireUser(verifyUser));
  router.get("/", listApiKeysController(service));
  router.post("/", createApiKeyController(service));
  router.patch("/:id", updateApiKeyController(service));
  router.delete("/:id", revokeApiKeyController(service));
  return router;
};
