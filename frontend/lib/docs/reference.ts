import type { DocPage } from "./types";

export const DOC_CHAT_COMPLETIONS: DocPage = {
  path: "/docs/reference/chat-completions",
  group: "API Reference",
  label: "Chat Completions",
  title: "Chat Completions",
  excerpt: "Send a list of messages and get a model reply — the core of the OpenLink API.",
  keywords: ["chat", "completion", "post", "v1/chat", "endpoint", "request", "response"],
  sections: [
    {
      label: "Endpoint",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `POST https://api.openlink.dev/v1/chat`,
        },
        {
          t: "p",
          text: "Accepts JSON, returns JSON (or SSE when `stream` is true). Requires authentication with your API key. Idempotent only in the sense that a single request yields a single completion — see the [Retries guide](/docs/retries) for how to replay safely.",
        },
      ],
    },
    {
      label: "Request body",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "provider": "auto",
  "model": "auto",
  "messages": [
    { "role": "system", "content": "You are terse and precise." },
    { "role": "user", "content": "Explain TCP handshake in one line." }
  ],
  "temperature": 0.7,
  "max_tokens": 256,
  "stream": false
}`,
        },
        {
          t: "table",
          head: ["Field", "Type", "Required", "Notes"],
          rows: [
            ["provider", "string", "no", "Provider ID, or `auto`. Header `x-openlink-provider` beats body."],
            ["model", "string", "no", "`auto` uses the provider default."],
            ["messages", "array", "yes", "Includes the optional `role: \"system\"` message."],
            ["temperature", "number", "no", "Default 0.7."],
            ["max_tokens", "number", "no", "Default 4096."],
            ["stream", "boolean", "no", "Default false."],
          ],
        },
      ],
    },
    {
      label: "Response body",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "id": "chatcmpl_01J8R2aKq...",
  "object": "chat.completion",
  "created": 1758432000,
  "provider": "anthropic",
  "model": "claude",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "A handshake is the connection setup phase where both ends agree on parameters before data flows." },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 19,
    "completion_tokens": 22,
    "total_tokens": 41
  }
}`,
        },
        {
          t: "p",
          text: "`choices` is always an array with one element in v1. Treat `finish_reason` of `\"length\"` as a signal to continue the conversation with `max_tokens` guidance.",
        },
      ],
    },
    {
      label: "Streaming",
      blocks: [
        {
          t: "p",
          text: "Set `stream: true` to receive server-sent events of `chat.completion.chunk`. See the [Streaming guide](/docs/streaming) for the full walkthrough and chunk shape.",
        },
      ],
    },
    {
      label: "Errors",
      blocks: [
        {
          t: "p",
          text: "Non-2xx responses carry the [error envelope](/docs/error-handling). The most common chat-specific failures are `429 rate_limit_exceeded` and `503 provider_unavailable`.",
        },
      ],
    },
  ],
};

export const DOC_REF_PROVIDERS: DocPage = {
  path: "/docs/reference/providers",
  group: "API Reference",
  label: "Providers",
  title: "Providers API",
  excerpt: "List the providers available to your key, and their status.",
  keywords: ["list", "providers", "get", "availability", "status"],
  sections: [
    {
      label: "Endpoint",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `GET https://api.openlink.dev/v1/providers`,
        },
        {
          t: "p",
          text: "Returns the providers enabled for your key, with live health. Use the `id` values anywhere an endpoint expects a provider.",
        },
      ],
    },
    {
      label: "Response body",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "object": "list",
  "data": [
    { "id": "anthropic", "name": "Anthropic", "status": "operational", "regions": ["us"] },
    { "id": "google", "name": "Google", "status": "operational", "regions": ["global"] },
    { "id": "sarvam", "name": "Sarvam", "status": "operational", "regions": ["in-1"] }
  ]
}`,
        },
      ],
    },
    {
      label: "Response fields",
      blocks: [
        {
          t: "table",
          head: ["Field", "Type", "Notes"],
          rows: [
            ["id", "string", "Stable provider ID."],
            ["name", "string", "Display name."],
            ["status", "string", "`operational`, `degraded`, or `down`."],
            ["regions", "array", "Regions this provider is reachable from."],
          ],
        },
        {
          t: "callout",
          tone: "note",
          title: "Caching",
          text: "Health is refreshed every 30 seconds. Polling more often than that is pointless — use the dashboard for alerting instead.",
        },
      ],
    },
  ],
};

export const DOC_REF_MODELS: DocPage = {
  path: "/docs/reference/models",
  group: "API Reference",
  label: "Models",
  title: "Models API",
  excerpt: "Every model your key can call, with supported capabilities.",
  keywords: ["models", "list", "get", "capabilities", "context"],
  sections: [
    {
      label: "Endpoint",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `GET https://api.openlink.dev/v1/models`,
        },
        { t: "p", text: "Lists models available across your enabled providers." },
      ],
    },
    {
      label: "Response body",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "object": "list",
  "data": [
    {
      "id": "claude",
      "provider": "anthropic",
      "description": "Careful general reasoning",
      "context_window": 200000,
      "can_stream": true
    },
    {
      "id": "sarvam",
      "provider": "sarvam",
      "description": "Hindi and 22 more Indian languages, speech",
      "context_window": 8000,
      "can_stream": true
    }
  ]
}`,
        },
      ],
    },
    {
      label: "Requesting a model",
      blocks: [
        {
          t: "p",
          text: "Set `\"model\": \"claude\"` in a chat request to name a model explicitly. With `\"model\": \"auto\"`, the gateway picks a default per provider — the `id` that appears in the response tells you what actually served the request.",
        },
      ],
    },
  ],
};

export const DOC_REF_ERRORS: DocPage = {
  path: "/docs/reference/errors",
  group: "API Reference",
  label: "Errors",
  title: "Errors API",
  excerpt: "Every error code the gateway can return, and what each one means.",
  keywords: ["error", "code", "reference", "types", "list"],
  sections: [
    {
      label: "Envelope",
      blocks: [
        {
          t: "p",
          text: "All errors share one envelope. See [Error Handling](/docs/error-handling) for the field reference.",
        },
        {
          t: "code",
          lang: "json",
          code: `{
  "error": {
    "type": "rate_limit",
    "code": "rate_limit_exceeded",
    "message": "Quota exceeded. Retry after 17s.",
    "provider": null,
    "retryable": true,
    "request_id": "req_01J8..."
  }
}`,
        },
      ],
    },
    {
      label: "Error types",
      blocks: [
        {
          t: "table",
          head: ["type", "Description", "retryable"],
          rows: [
            ["invalid_request", "Malformed body, unknown model, unsupported field.", "false"],
            ["auth", "Bad or missing key.", "false"],
            ["rate_limit", "Key or gateway quota exceeded.", "true"],
            ["provider", "An upstream provider failed after retries.", "true"],
            ["internal", "Gateway failure.", "true"],
          ],
        },
      ],
    },
    {
      label: "HTTP status by type",
      blocks: [
        {
          t: "table",
          head: ["type", "Typical status"],
          rows: [
            ["invalid_request", "400 / 404 / 422"],
            ["auth", "401"],
            ["rate_limit", "429"],
            ["provider", "502 / 503 / 529"],
            ["internal", "500"],
          ],
        },
      ],
    },
    {
      label: "Matching on codes",
      blocks: [
        {
          t: "code",
          lang: "ts",
          code: `import { OpenLink, OpenLinkError } from "@openlink/sdk";

try {
  await client.chat({ messages });
} catch (err) {
  if (err instanceof OpenLinkError && err.code === "rate_limit_exceeded") {
    // back off and retry
  }
}`,
        },
      ],
    },
  ],
};