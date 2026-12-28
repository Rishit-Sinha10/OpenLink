import type { DocPage } from "./types";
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
            [
              "Do I need my own provider accounts?",
              "No. With a managed key OpenLink pays providers and itemizes the cost. BYOK is available per provider.",
            ],
            [
              "How do I rotate a key?",
              "Create a new key, deploy it, then revoke the old one. Revocation is instant and logged.",
            ],
            [
              "Is a key shared across providers?",
              "Yes — one key authorizes all enabled providers.",
            ],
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
            [
              "Which languages do the models cover?",
              "Claude and Gemini cover general languages; Sarvam adds Hindi and 22 more Indian languages plus speech.",
            ],
            [
              "Can I force a specific model?",
              "Yes, per request — the `provider` and `model` fields, or the `x-openlink-provider` header.",
            ],
            [
              "What happens if a provider is down?",
              "Automatic routing moves to a healthy provider. Forced providers return 503 instead.",
            ],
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
            [
              "Do you store my prompts?",
              "No — request bodies are not persisted by default. Log retention is configurable.",
            ],
            [
              "How is billing itemized?",
              "One invoice; each provider appears as its own line with token counts.",
            ],
            [
              "Where are requests processed?",
              "In the `in-1` region today. More regions are on the roadmap.",
            ],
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
            [
              "Is your API OpenAI-compatible?",
              "The response schema deliberately follows OpenAI's Chat Completion shape, so current clients parse it.",
            ],
            [
              "Can I migrate an existing codebase?",
              "Usually: point base_url and auth at OpenLink. The request/response contract covers most chat flows.",
            ],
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
          items: [
            "Normalized `usage` now returns cumulative totals across provider fallback.",
            "The `x-ratelimit-*` header family is now returned on every response.",
            "SDK: `chat.stream()` stops the provider call immediately on `AbortController`.",
          ],
        },
      ],
    },
    {
      label: "v0.4.0 — unified responses",
      blocks: [
        {
          t: "ul",
          items: [
            "Response normalization landed for all providers; `choices` is always an array.",
            "`provider` field added to chat responses and errors.",
            "Automatic routing now considers message language, enabling Sarvam routing out of the box.",
          ],
        },
      ],
    },
    {
      label: "v0.3.0 — providers",
      blocks: [
        {
          t: "ul",
          items: [
            "Sarvam (in-1) came online alongside Anthropic and Google.",
            "Internal retries with exponential backoff on provider 429s.",
            "Dashboard gained per-provider latency, reliability, and token reporting.",
          ],
        },
      ],
    },
    {
      label: "Roadmap",
      blocks: [
        {
          t: "ul",
          items: [
            "v0.5 — webhooks with HMAC signatures.",
            "v0.6 — scoped API keys and per-provider key budgets.",
            "v1.0 — region selection per key and a public SDK typings freeze.",
          ],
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
