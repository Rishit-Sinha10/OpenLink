import type { RequestHandler } from "express";
import { getGatewayConfig } from "../config/gateway.js";

export const gatewayConfigController: RequestHandler = (_req, res) => {
  res.json(getGatewayConfig());
};
