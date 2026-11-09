export interface OpenApiSchemaRef {
  $ref: string;
}

export type OpenApiSchemaField = OpenApiSchemaObject | OpenApiSchemaRef;

export interface OpenApiSchemaObject {
  type?: string;
  description?: string;
  required?: string[];
  properties?: Record<string, OpenApiSchemaField>;
  enum?: string[];
  minLength?: number;
  items?: OpenApiSchemaField;
}

export interface OpenApiExample {
  summary: string;
  value: unknown;
}

export interface OpenApiMediaType {
  schema: { $ref: string };
  examples?: Record<string, OpenApiExample>;
  example?: unknown;
}

export interface OpenApiRequestBody {
  required: boolean;
  content: Record<string, OpenApiMediaType>;
}

export interface OpenApiResponse {
  description: string;
  content?: Record<string, OpenApiMediaType>;
}

export interface OpenApiOperation {
  tags?: string[];
  summary: string;
  description?: string;
  operationId: string;
  requestBody?: OpenApiRequestBody;
  responses: Record<string, OpenApiResponse>;
}

export interface OpenApiPathItem {
  post?: OpenApiOperation;
}

export interface OpenApiDocument {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: Array<{
    url: string;
    description: string;
  }>;
  tags: Array<{
    name: string;
    description: string;
  }>;
  paths: Record<string, OpenApiPathItem>;
  components: {
    schemas: Record<string, OpenApiSchemaObject>;
  };
}

export const openApiSpec: OpenApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "OpenLink API",
    version: "1.0.0",
    description:
      "OpenLink provides a single endpoint that generates text using a supported AI provider. " +
      "Send a prompt and choose a provider (`gemini` or `sarvam`) to receive a normalized response.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Local development server",
    },
  ],
  tags: [
    {
      name: "Generation",
      description: "Generate text content using supported AI providers",
    },
  ],
  paths: {
    "/api/v1/generate": {
      post: {
        tags: ["Generation"],
        summary: "Generate text with an AI provider",
        description:
          "Generates text for the given prompt using the requested provider and returns a normalized response " +
          "containing the provider, the model used, and the generated content. " +
          "Requires an API key sent as `Authorization: Bearer <key>` or `x-api-key: <key>`.",
        operationId: "generate",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/GenerateRequest" },
              examples: {
                sarvam: {
                  summary: "Generate with Sarvam",
                  value: {
                    prompt: "Explain REST APIs in 3 sentences",
                    provider: "sarvam",
                  },
                },
                gemini: {
                  summary: "Generate with Gemini",
                  value: {
                    prompt: "Explain REST APIs in 3 sentences",
                    provider: "gemini",
                  },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Generated text response",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GenerateResponse" },
                example: {
                  provider: "sarvam",
                  model: "sarvam-105b",
                  content: "REST is an architectural style for building web services over HTTP.",
                },
              },
            },
          },
          "401": {
            description:
              "The API key is missing, invalid, or revoked. Authentication is checked before any provider call.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  error: {
                    code: "UNAUTHORIZED",
                    message: "Missing or invalid API key",
                  },
                },
              },
            },
          },
          "400": {
            description:
              "Invalid request: the body is missing, contains invalid field types, or a required field is empty",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  error: {
                    code: "INVALID_REQUEST",
                    message: "Invalid request",
                  },
                },
              },
            },
          },
          "404": {
            description: "The requested provider is not registered in the provider registry",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  error: {
                    code: "PROVIDER_NOT_SUPPORTED",
                    message: "Provider 'unknown' is not supported",
                  },
                },
              },
            },
          },
          "429": {
            description:
              "The API key exceeded its per-minute rate limit (RATE_LIMITED) or daily request quota (QUOTA_EXCEEDED).",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                examples: {
                  rateLimited: {
                    summary: "Rate limit exceeded",
                    value: {
                      error: {
                        code: "RATE_LIMITED",
                        message: "Rate limit exceeded",
                      },
                    },
                  },
                  quotaExceeded: {
                    summary: "Daily quota exceeded",
                    value: {
                      error: {
                        code: "QUOTA_EXCEEDED",
                        message: "Daily request quota exceeded",
                      },
                    },
                  },
                },
              },
            },
          },
          "502": {
            description:
              "The provider could not authenticate (PROVIDER_AUTH_FAILED) or the provider failed to generate a response (PROVIDER_GENERATION_FAILED)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                examples: {
                  authFailed: {
                    summary: "Provider authentication failed",
                    value: {
                      error: {
                        code: "PROVIDER_AUTH_FAILED",
                        message: "Provider authentication failed",
                      },
                    },
                  },
                  generationFailed: {
                    summary: "Provider generation failed",
                    value: {
                      error: {
                        code: "PROVIDER_GENERATION_FAILED",
                        message: "Failed to generate response",
                      },
                    },
                  },
                },
              },
            },
          },
          "504": {
            description: "The provider did not respond within the configured timeout",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  error: {
                    code: "PROVIDER_TIMEOUT",
                    message: "Provider request timed out",
                  },
                },
              },
            },
          },
          "500": {
            description: "An unexpected server error occurred",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
                example: {
                  error: {
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Something went wrong",
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      GenerateRequest: {
        type: "object",
        required: ["prompt", "provider"],
        properties: {
          prompt: {
            type: "string",
            minLength: 1,
            description: "The text prompt to generate content from. Must be a non-empty string after trimming.",
          },
          provider: {
            type: "string",
            enum: ["gemini", "sarvam"],
            description: "The AI provider to use for generation.",
          },
        },
      },
      GenerateResponse: {
        type: "object",
        required: ["provider", "model", "content"],
        properties: {
          provider: {
            type: "string",
            enum: ["gemini", "sarvam"],
            description: "The provider that generated the content.",
          },
          model: {
            type: "string",
            description:
              "The model name used for generation (e.g. gemini-3.6-flash, sarvam-105b). Configurable per provider via environment variables.",
          },
          content: {
            type: "string",
            description: "The generated text content.",
          },
        },
      },
      Error: {
        type: "object",
        required: ["code", "message"],
        properties: {
          code: {
            type: "string",
            enum: [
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
            ],
            description: "A machine-readable error code.",
          },
          message: {
            type: "string",
            description: "A human-readable description of the error.",
          },
        },
      },
      ErrorResponse: {
        type: "object",
        required: ["error"],
        properties: {
          error: {
            $ref: "#/components/schemas/Error",
          },
        },
      },
    },
  },
};