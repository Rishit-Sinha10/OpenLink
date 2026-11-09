import type { RequestHandler } from "express";

export const cors = (): RequestHandler => {
  return (req, res, next) => {
    const configured = (process.env.CORS_ORIGIN ?? "*")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const requestOrigin = req.header("origin");
    let allowOrigin = "*";
    if (!configured.includes("*")) {
      allowOrigin =
        requestOrigin && configured.includes(requestOrigin)
          ? requestOrigin
          : configured[0] ?? "";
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
