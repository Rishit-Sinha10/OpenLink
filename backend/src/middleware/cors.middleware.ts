import type { RequestHandler } from "express";

const parseOrigins = (): string[] => {
  const raw = process.env.CORS_ORIGIN?.trim();
  if (!raw) {
    return ["*"];
  }
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const cors = (): RequestHandler => {
  return (req, res, next) => {
    const configured = parseOrigins();
    const requestOrigin = req.header("origin");
    let allowOrigin: string | null = null;

    if (configured.includes("*")) {
      allowOrigin = requestOrigin ?? "*";
    } else if (requestOrigin && configured.includes(requestOrigin)) {
      allowOrigin = requestOrigin;
    }

    if (allowOrigin) {
      res.setHeader("Access-Control-Allow-Origin", allowOrigin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET,POST,PATCH,DELETE,OPTIONS",
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, x-api-key, x-request-id",
    );
    res.setHeader(
      "Access-Control-Expose-Headers",
      "x-request-id, X-RateLimit-Limit, X-RateLimit-Remaining, Retry-After",
    );
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  };
};
