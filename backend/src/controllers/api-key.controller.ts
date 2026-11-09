import type { RequestHandler, Response } from "express";
import { z } from "zod";
import type { ApiKeyService } from "../services/api-key.service.js";
import { ErrorCode } from "../errors/error-codes.js";

const createApiKeySchema = z.object({
  name: z.string().trim().min(1).max(50).optional(),
  rateLimitPerMinute: z.coerce
    .number()
    .int()
    .min(1)
    .max(100_000)
    .optional(),
  dailyRequestQuota: z.coerce
    .number()
    .int()
    .min(1)
    .max(100_000_000)
    .optional(),
});

const rateLimitSchema = z.union([
  z.null(),
  z.coerce.number().int().min(1).max(100_000),
]);

const quotaSchema = z.union([
  z.null(),
  z.coerce.number().int().min(1).max(100_000_000),
]);

const updateApiKeySchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    rateLimitPerMinute: rateLimitSchema.optional(),
    dailyRequestQuota: quotaSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  });

const DEFAULT_KEY_NAME = "Default key";

const apiKeyNotFound = (res: Response) => {
  res.status(404).json({
    error: {
      code: ErrorCode.API_KEY_NOT_FOUND,
      message: "API key not found",
    },
  });
};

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
        {
          rateLimitPerMinute: result.data.rateLimitPerMinute ?? null,
          dailyRequestQuota: result.data.dailyRequestQuota ?? null,
        },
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

export const updateApiKeyController = (
  service: ApiKeyService,
): RequestHandler => {
  return async (req, res, next) => {
    const rawId = req.params["id"];
    const id = Array.isArray(rawId) ? rawId[0] : rawId;
    if (!id) {
      apiKeyNotFound(res);
      return;
    }
    const result = updateApiKeySchema.safeParse(req.body ?? {});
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
      const updated = await service.update(
        String(res.locals.userId),
        id,
        result.data,
      );
      if (!updated) {
        apiKeyNotFound(res);
        return;
      }
      res.json({ key: updated });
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
      apiKeyNotFound(res);
      return;
    }
    try {
      const revoked = await service.revoke(String(res.locals.userId), id);
      if (!revoked) {
        apiKeyNotFound(res);
        return;
      }
      res.json({ key: revoked });
    } catch (error) {
      next(error);
    }
  };
};
