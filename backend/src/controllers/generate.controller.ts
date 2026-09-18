import type { NextFunction, Request, Response } from "express";
import { generateSchema } from "../schema/generate.schema.js";
import { generate } from "../services/generate.services.js";
import { ErrorCode } from "../errors/error-codes.js";
import { logger } from "../utils/logger.js";

export const generateController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = generateSchema.safeParse(req.body);
  if (!result.success) {
    logger.error("validation_failed", { detail: result.error.issues });
    return res.status(400).json({
      error: {
        code: ErrorCode.INVALID_REQUEST,
        message: "Invalid request",
      },
    });
  }
  try {
    const response = await generate(result.data);
    res.json(response);
  } catch (err) {
    next(err);
  }
};