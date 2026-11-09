import type { RequestHandler } from "express";
import { z } from "zod";
import type { UsageService } from "../services/usage.service.js";
import { ErrorCode } from "../errors/error-codes.js";
import { USAGE_RANGES } from "../types/usage.js";

const rangeSchema = z.enum(USAGE_RANGES);

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  status: z.coerce.number().int().min(100).max(599).optional(),
  provider: z.string().trim().min(1).max(50).optional(),
  failed: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

const summaryQuerySchema = z.object({
  range: rangeSchema.optional(),
});

const timeseriesQuerySchema = z.object({
  range: rangeSchema.default("24h"),
});

export const listRequestsController = (
  service: UsageService,
): RequestHandler => {
  return async (req, res, next) => {
    const result = listQuerySchema.safeParse(req.query);
    if (!result.success) {
      res.status(400).json({
        error: {
          code: ErrorCode.INVALID_REQUEST,
          message: "Invalid request",
        },
      });
      return;
    }
    try {
      const body = await service.list(String(res.locals.userId), result.data);
      res.json(body);
    } catch (error) {
      next(error);
    }
  };
};

export const usageSummaryController = (
  service: UsageService,
): RequestHandler => {
  return async (req, res, next) => {
    const result = summaryQuerySchema.safeParse(req.query);
    if (!result.success) {
      res.status(400).json({
        error: {
          code: ErrorCode.INVALID_REQUEST,
          message: "Invalid request",
        },
      });
      return;
    }
    try {
      const summary = await service.summary(
        String(res.locals.userId),
        result.data,
      );
      res.json(summary);
    } catch (error) {
      next(error);
    }
  };
};

export const usageByApiKeyController = (
  service: UsageService,
): RequestHandler => {
  return async (_req, res, next) => {
    try {
      const byApiKey = await service.byApiKey(String(res.locals.userId));
      res.json({ byApiKey });
    } catch (error) {
      next(error);
    }
  };
};

export const usageTimeseriesController = (
  service: UsageService,
): RequestHandler => {
  return async (req, res, next) => {
    const result = timeseriesQuerySchema.safeParse(req.query);
    if (!result.success) {
      res.status(400).json({
        error: {
          code: ErrorCode.INVALID_REQUEST,
          message: "Invalid request",
        },
      });
      return;
    }
    try {
      const timeseries = await service.timeseries(
        String(res.locals.userId),
        result.data.range,
      );
      res.json(timeseries);
    } catch (error) {
      next(error);
    }
  };
};
