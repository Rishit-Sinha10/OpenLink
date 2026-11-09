import type { RequestHandler } from "express";
import type { VerifyUser } from "../services/user-auth.service.js";
import { ErrorCode } from "../errors/error-codes.js";
import { readBearerToken } from "./requireApiKey.middleware.js";

export const requireUser = (verifyUser: VerifyUser): RequestHandler => {
  return async (req, res, next) => {
    const token = readBearerToken(req);
    if (!token) {
      res.status(401).json({
        error: {
          code: ErrorCode.UNAUTHORIZED,
          message: "Authentication required",
        },
      });
      return;
    }
    try {
      const userId = await verifyUser(token);
      if (!userId) {
        res.status(401).json({
          error: {
            code: ErrorCode.UNAUTHORIZED,
            message: "Authentication required",
          },
        });
        return;
      }
      res.locals.userId = userId;
      next();
    } catch (error) {
      next(error);
    }
  };
};
