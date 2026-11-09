import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._-]{1,128}$/;

export const requestId = (): RequestHandler => {
  return (req, res, next) => {
    const incoming = req.header("x-request-id")?.trim();
    const id =
      incoming && REQUEST_ID_PATTERN.test(incoming)
        ? incoming
        : `req_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
    res.locals.requestId = id;
    res.setHeader("x-request-id", id);
    next();
  };
};
