import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { openApiSpec } from "./openapi.js";
import { app } from "../app.js";
import { request as httpRequest } from "node:http";
import type { Server } from "node:http";

const generatePath = openApiSpec.paths["/api/v1/generate"];
const postOperation = generatePath?.post;
const schemas = openApiSpec.components.schemas;

function get(path: string): Promise<{ status: number; bodyString: () => Promise<string> }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ hostname: "localhost", port, path, method: "GET" }, (res) => {
      let data = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => resolve({ status: res.statusCode ?? 0, bodyString: async () => data }));
    });
    req.on("error", reject);
    req.end();
  });
}

let server: Server;
let port: number;

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });
  port = (server.address() as { port: number }).port;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("OpenAPI specification", () => {
  it("loads a valid OpenAPI document", () => {
    expect(openApiSpec.openapi).toBe("3.1.0");
    expect(openApiSpec.info.title).toBe("OpenLink API");
    expect(openApiSpec.info.version).toBe("1.0.0");
  });

  it("documents POST /api/v1/generate", () => {
    expect(generatePath).toBeDefined();
    expect(postOperation).toBeDefined();
    expect(postOperation?.operationId).toBe("generate");
  });

  it("documents the request body referencing GenerateRequest", () => {
    const requestBody = postOperation?.requestBody;
    expect(requestBody?.required).toBe(true);
    const mediaType = requestBody?.content["application/json"];
    expect(mediaType?.schema.$ref).toBe("#/components/schemas/GenerateRequest");
  });

  it("documents a request schema with required prompt and provider enum containing gemini and sarvam", () => {
    const generateRequest = schemas.GenerateRequest;
    expect(generateRequest?.required).toEqual(["prompt", "provider"]);
    const provider = generateRequest?.properties?.provider;
    expect(provider && !("$ref" in provider)).toBeTruthy();
    if (provider && !("$ref" in provider)) {
      expect(provider.enum).toContain("gemini");
      expect(provider.enum).toContain("sarvam");
    }
    const prompt = generateRequest?.properties?.prompt;
    expect(prompt && !("$ref" in prompt)).toBeTruthy();
    if (prompt && !("$ref" in prompt)) {
      expect(prompt.type).toBe("string");
      expect(prompt.minLength).toBe(1);
    }
  });

  it("documents a GenerateResponse schema with provider, model, and content", () => {
    const generateResponse = schemas.GenerateResponse;
    expect(generateResponse?.required).toEqual(["provider", "model", "content"]);
    expect(Object.keys(generateResponse?.properties ?? {})).toEqual([
      "provider",
      "model",
      "content",
    ]);
  });

  it("documents Error and ErrorResponse schemas with all standard error codes", () => {
    expect(schemas.Error).toBeDefined();
    expect(schemas.ErrorResponse).toBeDefined();
    const code = schemas.Error?.properties?.code;
    expect(code && !("$ref" in code)).toBeTruthy();
    if (code && !("$ref" in code)) {
      expect(code.enum).toEqual([
        "INVALID_REQUEST",
        "UNAUTHORIZED",
        "API_KEY_NOT_FOUND",
        "RATE_LIMITED",
        "QUOTA_EXCEEDED",
        "PROVIDER_NOT_SUPPORTED",
        "PROVIDER_AUTH_FAILED",
        "PROVIDER_GENERATION_FAILED",
        "PROVIDER_TIMEOUT",
        "INTERNAL_SERVER_ERROR",
      ]);
    }
    expect(schemas.ErrorResponse?.properties?.error).toEqual({
      $ref: "#/components/schemas/Error",
    });
  });

  it("documents the error responses with the implemented HTTP statuses", () => {
    const responses = postOperation?.responses ?? {};
    expect(Object.keys(responses)).toEqual(["200", "400", "401", "404", "429", "500", "502", "504"]);
    for (const status of ["200", "400", "401", "404", "429", "502", "504", "500"]) {
      expect(responses[status]).toBeDefined();
    }
  });
});

describe("Docs endpoints", () => {
  it("serves the OpenAPI JSON at GET /docs.json", async () => {
    const response = await get("/docs.json");
    expect(response.status).toBe(200);
    const body = await response.bodyString();
    const parsed = JSON.parse(body) as { openapi: string };
    expect(parsed.openapi).toBe("3.1.0");
  });

  it("serves the Swagger UI HTML at GET /docs", async () => {
    const response = await get("/docs");
    expect(response.status).toBe(200);
    const body = await response.bodyString();
    expect(body).toContain("swagger-ui");
    expect(body).toContain("/docs.json");
  });
});