import express from "express";
import generateRouter from "./routes/unified-api.route.js";
import { docsRouter } from "./docs/docs.route.js";
import { errorHandler } from "./middleware/errorHandler.middleware.js";
export const app = express();
app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "OpenLink Backend Is Running Healthy",
    timestamp: new Date().toISOString(),
  });
});
app.use("/api/v1", generateRouter);
app.use(docsRouter);
// Error middleware MUST be after routes
app.use(errorHandler);
