import type { RequestHandler } from "express";
import { z } from "zod";
import type { ApiKeyService } from "../services/api-key.service.js";
import { ErrorCode } from "../errors/error-codes.js";

const createApiKeySchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
});

const DEFAULT_KEY_NAME = "Default key";

export const createApiKeyController = (
  service: ApiKeyService,
): RequestHandler => {
  return async (req, res, next) => {
    const result = createApiKeySchema.safeParse(req.body ?? {});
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
      const userId = String(res.locals.userId);
      const created = await service.create(
        userId,
        result.data.name ?? DEFAULT_KEY_NAME,
      );
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  };
};

export const listApiKeysController = (
  service: ApiKeyService,
): RequestHandler => {
  return async (_req, res, next) => {
    try {
      const keys = await service.list(String(res.locals.userId));
      res.json({ keys });
    } catch (error) {
      next(error);
    }
  };
};

export const revokeApiKeyController = (
  service: ApiKeyService,
): RequestHandler => {
  return async (req, res, next) => {
    const rawId = req.params["id"];
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      res.status(404).json({
        error: {
          code: ErrorCode.API_KEY_NOT_FOUND,
          message: "API key not found",
        },
      });
      return;
    }
    try {
      const revoked = await service.revoke(String(res.locals.userId), id);
      if (!revoked) {
        res.status(404).json({
          error: {
            code: ErrorCode.API_KEY_NOT_FOUND,
            message: "API key not found",
          },
        });
        return;
      }
      res.json({ key: revoked });
    } catch (error) {
      next(error);
    }
  };
};
