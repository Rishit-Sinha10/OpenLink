import express from "express";
import generateRouter from "../src/routes/unified-api.route.js";
import { errorHandler } from "../src/middleware/errorHandler.middleware.js";
export const app = express();
DeviceMotionEvent;
app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "OpenLink Backend Is Running Healthy",
    timestamp: new Date().toISOString(),
  });
});
app.use("/api/v1", generateRouter);
// Error middleware MUST be after routes
app.use(errorHandler);
