import type { DocPage } from "./types";

export const DOC_SDK_TYPESCRIPT: DocPage = {
  path: "/docs/sdk/typescript",
  group: "SDK",
  label: "TypeScript",
  title: "TypeScript SDK",
  excerpt: "The typed wrapper around the OpenLink API. One client, full autocomplete.",
  keywords: ["ts", "typescript", "client", "install", "sdk", "typed"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "`@openlink/sdk` is fully typed and follows the API 1:1 — the options object is the request body, the return value is the normalized response.",
        },
      ],
    },
    {
      label: "Install and initialize",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `npm install @openlink/sdk`,
        },
        {
          t: "code",
          lang: "ts",
          file: "lib/openlink.ts",
          code: `import { OpenLink } from "@openlink/sdk";

export const client = new OpenLink({
  apiKey: process.env.OPENLINK_API_KEY!,
});`,
        },
      ],
    },
    {
      label: "Types that follow you",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "types.ts",
          code: `import type { ChatCompletion } from "@openlink/sdk";

async function summarize(text: string): Promise<ChatCompletion> {
  const response = await client.chat({
    messages: [
      { role: "system", content: "Summarize in one sentence." },
      { role: "user", content: text },
    ],
  });

  return response;
}

const completion: ChatCompletion = await summarize("long email copy…");`,
        },
      ],
    },
    {
      label: "Client options",
      blocks: [
        {
          t: "table",
          head: ["Option", "Type", "Default", "Notes"],
          rows: [
            ["apiKey", "string", "required", "Key or `process.env.OPENLINK_API_KEY`."],
            ["baseURL", "string", "https://api.openlink.dev", "Useful for local testing of the gateway."],
            ["timeout", "number (ms)", "60000", "Overrides the default request timeout."],
            ["maxRetries", "number", "3", "Client-side retry count. Keep low — see Retries."],
          ],
        },
      ],
    },
    {
      label: "Working with errors",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "errors.ts",
          code: `import { OpenLinkError } from "@openlink/sdk";

try {
  await client.chat({ messages });
} catch (err) {
  if (err instanceof OpenLinkError) {
    console.log(err.status, err.code, err.provider);
  }
}`,
        },
      ],
    },
  ],
};

export const DOC_SDK_JAVASCRIPT: DocPage = {
  path: "/docs/sdk/javascript",
  group: "SDK",
  label: "JavaScript",
  title: "JavaScript SDK",
  excerpt: "The same client, plain JavaScript — CommonJS and ESM.",
  keywords: ["js", "commonjs", "esm", "require", "import", "sdk"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "The SDK ships both ESM and CommonJS builds. Type annotations are included either way, so editors still offer autocomplete in plain `.js` files.",
        },
      ],
    },
    {
      label: "CommonJS",
      blocks: [
        {
          t: "code",
          lang: "js",
          file: "chat.cjs",
          code: `const { OpenLink } = require("@openlink/sdk");

const client = new OpenLink({ apiKey: process.env.OPENLINK_API_KEY });

(async () => {
  const response = await client.chat({
    messages: [{ role: "user", content: "Hi from CommonJS" }],
  });

  console.log(response.choices[0].message.content);
})();`,
        },
      ],
    },
    {
      label: "ESM",
      blocks: [
        {
          t: "code",
          lang: "js",
          file: "chat.mjs",
          code: `import { OpenLink } from "@openlink/sdk";

const client = new OpenLink({ apiKey: process.env.OPENLINK_API_KEY });

const response = await client.chat({
  messages: [{ role: "user", content: "Hi from ESM" }],
});

console.log(response.choices[0].message.content);`,
        },
      ],
    },
    {
      label: "Browser usage",
      blocks: [
        {
          t: "callout",
          tone: "warn",
          title: "Keep keys out of browsers",
          text: "The SDK works in Node and edge runtimes. Use it in a browser only behind your own proxy — an exposed `OPENLINK_API_KEY` is a spending liability.",
        },
      ],
    },
  ],
};

export const DOC_FAQ: DocPage = {
  path: "/docs/faq",
  group: "Resources",
  label: "FAQ",
  title: "FAQ",
  excerpt: "The questions every new team asks, answered straight.",
  keywords: ["questions", "answers", "support", "getting started"],
  sections: [
    {
      label: "Accounts and keys",
      blocks: [
        {
          t: "table",
          head: ["Question", "Answer"],
          rows: [
            ["Do I need my own provider accounts?", "No. With a managed key OpenLink pays providers and itemizes the cost. BYOK is available per provider."],
            ["How do I rotate a key?", "Create a new key, deploy it, then revoke the old one. Revocation is instant and logged."],
            ["Is a key shared across providers?", "Yes — one key authorizes all enabled providers."],
          ],
        },
      ],
    },
    {
      label: "Language and coverage",
      blocks: [
        {
          t: "table",
          head: ["Question", "Answer"],
          rows: [
            ["Which languages do the models cover?", "Claude and Gemini cover general languages; Sarvam adds Hindi and 22 more Indian languages plus speech."],
            ["Can I force a specific model?", "Yes, per request — the `provider` and `model` fields, or the `x-openlink-provider` header."],
            ["What happens if a provider is down?", "Automatic routing moves to a healthy provider. Forced providers return 503 instead."],
          ],
        },
      ],
    },
    {
      label: "Data and billing",
      blocks: [
        {
          t: "table",
          head: ["Question", "Answer"],
          rows: [
            ["Do you store my prompts?", "No — request bodies are not persisted by default. Log retention is configurable."],
            ["How is billing itemized?", "One invoice; each provider appears as its own line with token counts."],
            ["Where are requests processed?", "In the `in-1` region today. More regions are on the roadmap."],
          ],
        },
      ],
    },
    {
      label: "Compatibility",
      blocks: [
        {
          t: "table",
          head: ["Question", "Answer"],
          rows: [
            ["Is your API OpenAI-compatible?", "The response schema deliberately follows OpenAI's Chat Completion shape, so current clients parse it."],
            ["Can I migrate an existing codebase?", "Usually: point base_url and auth at OpenLink. The request/response contract covers most chat flows."],
          ],
        },
      ],
    },
  ],
};

export const DOC_CHANGELOG: DocPage = {
  path: "/docs/changelog",
  group: "Resources",
  label: "Changelog",
  title: "Changelog",
  excerpt: "Everything that ships, in the order it ships.",
  keywords: ["versions", "releases", "updates", "notes", "v0.4"],
  sections: [
    {
      label: "v0.4.1 — beta refresh",
      blocks: [
        {
          t: "ul",
          items: ["Normalized `usage` now returns cumulative totals across provider fallback.", "The `x-ratelimit-*` header family is now returned on every response.", "SDK: `chat.stream()` stops the provider call immediately on `AbortController`."],
        },
      ],
    },
    {
      label: "v0.4.0 — unified responses",
      blocks: [
        {
          t: "ul",
          items: ["Response normalization landed for all providers; `choices` is always an array.", "`provider` field added to chat responses and errors.", "Automatic routing now considers message language, enabling Sarvam routing out of the box."],
        },
      ],
    },
    {
      label: "v0.3.0 — providers",
      blocks: [
        {
          t: "ul",
          items: ["Sarvam (in-1) came online alongside Anthropic and Google.", "Internal retries with exponential backoff on provider 429s.", "Dashboard gained per-provider latency, reliability, and token reporting."],
        },
      ],
    },
    {
      label: "Roadmap",
      blocks: [
        {
          t: "ul",
          items: ["v0.5 — webhooks with HMAC signatures.", "v0.6 — scoped API keys and per-provider key budgets.", "v1.0 — region selection per key and a public SDK typings freeze."],
        },
      ],
    },
    {
      label: "Keep the changelog honest",
      blocks: [
        {
          t: "callout",
          tone: "note",
          title: "Maintenance",
          text: "This page must mirror the releases page. If a version ships without its changelog entry, treat that as a release-blocker.",
        },
      ],
    },
  ],
};