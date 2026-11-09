import type { Request, RequestHandler, Response } from "express";
import type { ApiKeyService } from "../services/api-key.service.js";
import { ErrorCode } from "../errors/error-codes.js";

const rejectUnauthorized = (res: Response): void => {
  res.status(401).json({
    error: {
      code: ErrorCode.UNAUTHORIZED,
      message: "Missing or invalid API key",
    },
  });
};

export const readBearerToken = (req: Request): string | undefined => {
  const authorization = req.header("authorization")?.trim();
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    const token = authorization.slice(7).trim();
    if (token) {
      return token;
    }
  }
  return undefined;
};

export const readApiKey = (req: Request): string | undefined => {
  const bearer = readBearerToken(req);
  if (bearer) {
    return bearer;
  }
  const headerKey = req.header("x-api-key")?.trim();
  return headerKey ? headerKey : undefined;
};

export const requireApiKey = (service: ApiKeyService): RequestHandler => {
  return async (req, res, next) => {
    const secret = readApiKey(req);
    if (!secret) {
      rejectUnauthorized(res);
      return;
    }
    try {
      const record = await service.verify(secret);
      if (!record) {
        rejectUnauthorized(res);
        return;
      }
      res.locals.apiKeyId = record.id;
      res.locals.userId = record.userId;
      res.locals.apiKey = record;
      next();
    } catch (error) {
      next(error);
    }
  };
};
