import { timeStamp } from "console";
import express from "express";
import generateRouter from "../src/routes/unified-api.route.js";
export const app = express();
app.use(express.json());
app.use("/api/v1", generateRouter);
app.get("/", (req: any, res: any) => {
  res.json({
    message: "OpenLink API is running",
  });
});
app.get("/api/health", (req: any, res: any) => {
  res.json({
    status: "ok",
    message: "OpenLink Backend Is Running Healthy",
    timestamp: new Date().toISOString(),
  });
});
