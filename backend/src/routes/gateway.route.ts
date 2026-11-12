import express from "express";
import type { VerifyUser } from "../services/user-auth.service.js";
import { requireUser } from "../middleware/requireUser.middleware.js";
import { gatewayConfigController } from "../controllers/gateway.controller.js";

export const createGatewayRouter = (verifyUser: VerifyUser): express.Router => {
  const router = express.Router();
  router.use(requireUser(verifyUser));
  router.get("/config", gatewayConfigController);
  return router;
};
