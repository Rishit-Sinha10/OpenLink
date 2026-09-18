import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/appError.js";
import { ErrorCode } from "../errors/error-codes.js";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof AppError) {
    console.error(
      JSON.stringify({
        event: "application_error",
        code: err.code,
        statusCode: err.statusCode,
        detail: err.detail ?? err.message,
      }),
    );
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }
  console.error(
    JSON.stringify({
      event: "internal_error",
      stack: err.stack ?? err.message,
    }),
  );
  return res.status(500).json({
    error: {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: "Something went wrong",
    },
  });
};