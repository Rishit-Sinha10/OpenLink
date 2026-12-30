import type { DocPage } from "./types";

export const DOC_PROVIDERS: DocPage = {
  path: "/docs/providers",
  group: "Core Concepts",
  label: "Providers",
  title: "Providers",
  excerpt:
    "The providers OpenLink can route to, and how to know which one answered.",
  keywords: ["google", "sarvam", "gemini", "provider ids"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "A provider is a company whose models the gateway can call on your behalf — Google, Sarvam. Applications never talk to providers directly; they talk to OpenLink, and the gateway talks to whichever provider serves a given request.",
        },
      ],
    },
    {
      label: "Provider IDs",
      blocks: [
        {
          t: "table",
          head: ["Provider", "ID"],
          rows: [
            ["Google", "google-gemini-3.6-flash"],
            ["Sarvam", "Sarvam 105B"],
          ],
        },
        {
          t: "p",
          text: "Use the ID whenever the API needs a provider — the `provider` request field, the `x-openlink-provider` header, or in dashboard filters.",
        },
      ],
    },
    {
      label: "Listing providers",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `curl https://openlink-7n0a.onrender.com/api/v1/providers \\
    -H "Authorization: Bearer $OPENLINK_API_KEY"`,
        },
        {
          t: "code",
          lang: "json",
          code: `{
  "object": "list",
  "data": [
    {
      "id": "Google",
      "name": "google-gemini-3.6-flash",
    },
    {
      "id": "sarvam",
      "name": "Sarvam 105B",
    }
  ]
}`,
        },
      ],
    },
    {
      label: "Selecting a provider",
      blocks: [
        {
          t: "p",
          text: 'Two ways to influence routing: pass `"provider": "sarvam"` in the request body, or send the `x-openlink-provider: sarvam` header. Omit both and routing is automatic.',
        },
        {
          t: "callout",
          tone: "warn",
          title: "Forced providers",
          text: "A forced provider is honored as long as it is enabled and healthy. If it is not, the gateway returns `503 provider_unavailable` rather than silently routing elsewhere.",
        },
      ],
    },
    {
      label: "Adding providers",
      blocks: [
        {
          t: "p",
          text: "Providers are enabled from the dashboard under Providers. See the [Add a Provider guide](/docs/add-a-provider) for the full walkthrough.",
        },
      ],
    },
  ],
};

export const DOC_UNIFIED_API: DocPage = {
  path: "/docs/unified-api",
  group: "Core Concepts",
  label: "Unified API",
  title: "Unified API",
  excerpt: "One schema for chat, everywhere it goes.",
  keywords: ["schema", "request format", "messages", "chat", "contract"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Every provider ships a different chat interface. The unified API collapses them into a single, OpenAI-style contract so the code you write today still works after a provider swap.",
        },
      ],
    },
    {
      label: "The request shape",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "provider": "auto",
  "model": "auto",
  "messages": [
    { "role": "system", "content": "You answer in short, plain sentences." },
    { "role": "user", "content": "Summarize this thread." }
  ],
  "temperature": 0.7,
  "max_tokens": 1024,
  "stream": false
}`,
        },
        {
          t: "table",
          head: ["Field", "Type", "Notes"],
          rows: [
            [
              "provider",
              "string",
              "`auto` routes automatically. See Provider IDs.",
            ],
            ["model", "string", "`auto` picks from the provider's defaults."],
            [
              "messages",
              "array",
              "`role` and `content`; optional `name` per message.",
            ],
            ["temperature", "number", "Defaults to 0.7."],
            ["max_tokens", "number", "Caps the completion."],
            ["stream", "boolean", "Set true for SSE chunks."],
          ],
        },
      ],
    },
    {
      label: "What is not in the contract",
      blocks: [
        {
          t: "ul",
          items: [
            "Provider-specific knobs (stop sequences, thinking budgets) are not surfaced in v1.",
            "Messages use flat strings only — image inputs are on the roadmap.",
            "There is no per-provider auth: one key is the only credential.",
          ],
        },
      ],
    },
    {
      label: "Backwards compatibility",
      blocks: [
        {
          t: "p",
          text: "The response shape follows the OpenAI Chat Completion format deliberately, so existing OpenAI-compatible client code parses it without changes. Fields providers add are dropped during normalization, never spliced in.",
        },
      ],
    },
  ],
};

export const DOC_RESPONSE_NORMALIZATION: DocPage = {
  path: "/docs/response-normalization",
  group: "Core Concepts",
  label: "Response Normalization",
  title: "Response Normalization",
  excerpt:
    "Every provider speaks a different dialect. One response shape comes back.",
  keywords: ["response", "shape", "choices", "usage", "normalize", "mapping"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Providers disagree on response schemas — different field names, different token accounting, different error formats. Normalization maps them all onto one documented shape before anything reaches your code.",
        },
      ],
    },
    {
      label: "The normalized shape",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "id": "chatcmpl_01J8R2aKq...",
  "object": "chat.completion",
  "created": 1758432000,
  "model": "claude",
  "provider": "anthropic",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "Here is the summary." },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 41,
    "completion_tokens": 23,
    "total_tokens": 64
  }
}`,
        },
      ],
    },
    {
      label: "Field mapping",
      blocks: [
        {
          t: "table",
          head: ["Providers call it", "OpenLink calls it"],
          rows: [
            [
              "content blocks / text array",
              "`choices[0].message.content` (string)",
            ],
            ["output_tokens", "`usage.completion_tokens`"],
            ["input_tokens", "`usage.prompt_tokens`"],
            ["stop_reason", "`choices[0].finish_reason`"],
          ],
        },
        {
          t: "p",
          text: "Where providers use arrays where we use strings, the first entry wins for `content`; the rest are dropped during normalization.",
        },
      ],
    },
    {
      label: "Cost is not in the response",
      blocks: [
        {
          t: "callout",
          tone: "note",
          title: "Where cost lives",
          text: "Token counts are returned, but per-request cost is reported in the dashboard and webhook events — not embedded in the response body.",
        },
      ],
    },
  ],
};

export const DOC_ERROR_HANDLING: DocPage = {
  path: "/docs/error-handling",
  group: "Core Concepts",
  label: "Error Handling",
  title: "Error Handling",
  excerpt:
    "Errors are JSON, they carry a status code, and they tell you whether to retry.",
  keywords: ["errors", "retry", "status codes", "400", "429", "500", "timeout"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "OpenLink returns errors as HTTP status codes with a single JSON envelope — the same envelope whether the failure came from your request or from a provider. The `type` and `code` fields tell you what happened; `retryable` tells you what to do next.",
        },
      ],
    },
    {
      label: "The error envelope",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `{
  "error": {
    "type": "provider_error",
    "code": "provider_rate_limited",
    "message": "Gemini returned HTTP 429 after 2 retries.",
    "provider": "Gemini",
    "retryable": true,
    "request_id": "req_01J8R2aKq..."
  }
}`,
        },
        {
          t: "table",
          head: ["Field", "Meaning"],
          rows: [
            [
              "type",
              "Broad class: `invalid_request`, `auth`, `rate_limit`, `provider`.",
            ],
            ["code", "Stable, machine-readable code. Safe to match on."],
            ["message", "Human-readable detail."],
            ["provider", "Which provider was at fault, when applicable."],
            ["retryable", "Whether retrying the same request may succeed."],
            ["request_id", "Correlates with the request in your dashboard."],
          ],
        },
      ],
    },
    {
      label: "HTTP status codes",
      blocks: [
        {
          t: "table",
          head: ["Status", "When"],
          rows: [
            ["400", "Malformed body or unsupported field."],
            ["401", "Missing or invalid API key."],
            ["402", "Key has no spending attached (beta: ad-hoc)."],
            ["404", "Unknown endpoint or model."],
            ["422", "The request failed validation."],
            ["429", "Rate limit hit. Honor `Retry-After`."],
            ["500", "Internal gateway error."],
            ["502", "Upstream provider error, retries exhausted."],
            ["503", "No healthy provider can serve the request."],
            ["529", "Provider is overloaded. Retryable."],
          ],
        },
      ],
    },
    {
      label: "Retryable errors",
      blocks: [
        {
          t: "p",
          text: "`429`, `502`, and `529` responses set `retryable: true`. The gateway already retries internally before surfacing a provider error to you — when an error reaches your code, you are usually looking at the exhausted case.",
        },
        {
          t: "callout",
          tone: "tip",
          title: "Retry consistently",
          text: "Match on `error.code`, not status text, so your handling stays stable as types evolve. The [Retries guide](/docs/retries) covers the practical pattern.",
        },
      ],
    },
    {
      label: "HTTP API exceptions",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "errors.ts",
          code: `try {
  await client.chat({ messages });
} catch (err) {
  if (err.status === 429) {
    const wait = Number(err.headers.get("retry-after")) * 1000;
    await sleep(wait);
    return retry();
  }
  if (err.retryable) return retry();
  throw err;
}`,
        },
      ],
    },
  ],
};

export const DOC_AUTHENTICATION: DocPage = {
  path: "/docs/authentication",
  group: "Core Concepts",
  label: "Authentication",
  title: "Authentication",
  excerpt:
    "One bearer token. Created, rotated, and revoked from the dashboard.",
  keywords: ["api key", "bearer", "token", "auth", "header", "secret"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Authenticate with a single API key sent as a bearer token. OpenLink accepts both `Authorization: Bearer ol_live...` and the shorter `x-api-key: ol_live...` header.",
        },
      ],
    },
    {
      label: "Sending the key",
      blocks: [
        {
          t: "code",
          lang: "ts",
          code: `const response = await fetch(
  "https://openlink-7n0a.onrender.com/api/v1/generate",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: \`Bearer \${process.env.OPENLINK_API_KEY}\`,
    },
  }
);`,
        },
      ],
    },
    {
      label: "Key lifecycle",
      blocks: [
        {
          t: "ul",
          items: [
            "Create — dashboard → API Keys → Create key. The full key is shown once.",
            "Rotate — create a new key, deploy it, revoke the old one. There is no key update endpoint.",
            "Revoke — instant, takes effect on the next request, logged in the audit feed.",
          ],
        },
      ],
    },
    {
      label: "Where keys must never go",
      blocks: [
        {
          t: "callout",
          tone: "warn",
          title: "Server-side only",
          text: "Never ship a key in browser or mobile code. Because a key is worth money across all three providers, treat it like a database credential.",
        },
      ],
    },
    {
      label: "Security notes",
      blocks: [
        {
          t: "p",
          text: "Keys are stored hashed at rest, are shown in full once at creation, and every authenticated call records the key ID in the request log. A leaked key is revoked and the traffic history stays yours to audit.",
        },
      ],
    },
  ],
};
