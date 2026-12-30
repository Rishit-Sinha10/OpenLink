import type { DocPage } from "./types";

export const DOC_ADD_PROVIDER: DocPage = {
  path: "/docs/add-a-provider",
  group: "Guides",
  label: "Add a Provider",
  title: "Add a Provider",
  excerpt: "Enable a new provider in minutes — no code, no redeploy.",
  keywords: ["enable", "connect", "sarvam", "whatever", "onboard"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Providers are gateway configuration, not application code. Adding one changes what the gateway can route to — your application keeps calling the same endpoint with the same key.",
        },
      ],
    },
    {
      label: "1. Open Providers in the dashboard",
      blocks: [
        {
          t: "ol",
          items: [
            "Go to **Providers** in the sidebar.",
            "Find the provider you want and select **Enable**.",
            "Choose how the provider is billed: bring your own key, or gateway-managed.",
          ],
        },
        {
          t: "p",
          text: "With a **managed key**, OpenLink pays the provider and itemizes it on your invoice. With a **bring-your-own key**, you paste the provider's API key and billing stays on that provider's account.",
        },
      ],
    },
    {
      label: "2. Verify it shows up",
      blocks: [
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `curl https://openlink-7n0a.onrender.com/api/v1/providers \\
    -H "Authorization: Bearer $OPENLINK_API_KEY"`,
        },
        {
          t: "p",
          text: 'The enabled provider now appears in the list, and requests with `"provider": "Sarvam"` or `"model": "sarvam"` will start routing to it.',
        },
      ],
    },
    {
      label: "3. Make a routed call",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "index.ts",
          code: `const response = await client.chat({
  provider: "sarvam",
  messages: [{ role: "user", content: "रेसिपी बताइए" }],
});

console.log(response.provider);`,
        },
      ],
    },
    {
      label: "Disabling a provider",
      blocks: [
        {
          t: "p",
          text: "Disabling a provider stops routing to it on the next request cycle. In-flight requests finish; nothing else changes — existing logs and analytics remain available.",
        },
      ],
    },
  ],
};

export const DOC_STREAMING: DocPage = {
  path: "/docs/streaming",
  group: "Guides",
  label: "Streaming",
  title: "Streaming",
  excerpt:
    "Stream tokens as they are generated, for a chat experience that feels instant.",
  keywords: ["sse", "stream", "chunk", "abort", "tokens"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Set `stream: true` on a chat request and the gateway responds with server-sent events, one `chat.completion.chunk` per increment of generated output instead of one big JSON body.",
        },
      ],
    },
    {
      label: "Streaming a chat response",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "stream.ts",
          code: `const stream = await client.chat.stream({
  messages: [{ role: "user", content: "Write a haiku about routers" }],
});

let text = "";

for await (const chunk of stream) {
  text += chunk.delta;
  process.stdout.write(chunk.delta);
}

console.log(chunk.usage); // final cumulative usage`,
        },
      ],
    },
    {
      label: "The chunk shape",
      blocks: [
        {
          t: "code",
          lang: "json",
          code: `data: { "id":"chatcmpl_01J8R2aKq...", "object":"chat.completion.chunk",
  "provider":"Google", "model":"gemini-3.6-flash",
  "choices":[{ "index":0, "delta":{ "content":" routers" },
  "finish_reason":null }] }

data: { "id":"chatcmpl_01J8R2aKq...", ...,
  "choices":[{ "index":0, "delta":{}, "finish_reason":"stop" }], "usage": { "prompt_tokens":9, "completion_tokens":12, "total_tokens":21 } }

data: [DONE]`,
        },
      ],
    },
    {
      label: "Cancelling a stream",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "abort.ts",
          code: `const controller = new AbortController();

const stream = await client.chat.stream(
  { messages: [{ role: "user", content: "Explain LLMs" }] },
  { signal: controller.signal },
);

// later, from a stop button:
controller.abort();`,
        },
        {
          t: "callout",
          tone: "tip",
          title: "Aborting is free",
          text: "Cancelling a stream stops provider billing at the last emitted token. Unused generation time is not billed by OpenLink.",
        },
      ],
    },
    {
      label: "Streaming limitations",
      blocks: [
        {
          t: "ul",
          items: [
            "Streams have the same rate limits as non-streaming calls — each stream counts as one request.",
            "`max_tokens` still caps a streamed completion.",
            "Temperature and provider selection work exactly as in non-streaming mode.",
          ],
        },
      ],
    },
  ],
};

export const DOC_RETRIES: DocPage = {
  path: "/docs/retries",
  group: "Guides",
  label: "Retries",
  title: "Retries",
  excerpt:
    "What the gateway retries for you, and how to replay safely on your side.",
  keywords: ["retry", "backoff", "retryable", "timeout", "attempts"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "The gateway retries internally before it ever returns a failure. When an error reaches your code, the gateway has already exhausted its own attempts for that request.",
        },
      ],
    },
    {
      label: "What the gateway retries",
      blocks: [
        {
          t: "table",
          head: ["Situation", "Handling"],
          rows: [
            [
              "Provider 429 / rate limit",
              "Retry with exponential backoff, up to 2 attempts",
            ],
            [
              "Provider 5xx or gateway timeout",
              "Retry once on a different regional edge if available",
            ],
            [
              "Timeout while waiting for the first token",
              "Fail fast with a retryable error",
            ],
            [
              "Your request body invalid",
              "Never retried — a 422 comes straight back",
            ],
          ],
        },
        {
          t: "p",
          text: "These defaults are per request. They are not configurable in v1; per-client overrides are on the roadmap.",
        },
      ],
    },
    {
      label: "Provider fallback",
      blocks: [
        {
          t: "p",
          text: "When routing is automatic and a provider fails, the gateway may complete your request on another provider instead of retrying the same one. The response reports the actual `provider` so you always know who answered.",
        },
        {
          t: "callout",
          tone: "warn",
          title: "Forced providers skip fallback",
          text: 'If you force `provider: "anthropic"`, requests never fall back to another provider — the failure surfaces instead.',
        },
      ],
    },
    {
      label: "Retrying on your side",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "retry.ts",
          code: `async function chatWithRetry(client, messages, attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await client.chat({ messages });
    } catch (err) {
      if (!err.retryable) throw err;
      const backoff = Math.min(1000 * 2 ** i, 8000);
      await sleep(backoff + Math.random() * 250);
    }
  }
  throw new Error("still failing after retries");
}`,
        },
      ],
    },
    {
      label: "Don't double-retry",
      blocks: [
        {
          t: "callout",
          tone: "tip",
          title: "One layer of retries",
          text: "Because the gateway already retries, keep client retries count low (2–3) or the same slow request will multiply its attempts across both layers.",
        },
      ],
    },
  ],
};

export const DOC_RATE_LIMITS: DocPage = {
  path: "/docs/rate-limits",
  group: "Guides",
  label: "Rate Limits",
  title: "Rate Limits",
  excerpt:
    "Per-key request and token limits, and how to respond when you hit one.",
  keywords: ["429", "throttle", "quota", "limits", "ratelimit", "retry-after"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "Rate limits protect the gateway for everyone, and they apply per key. Exceeding a limit returns `429` with a `Retry-After` header telling you how long to wait.",
        },
      ],
    },
    {
      label: "Default limits",
      blocks: [
        {
          t: "table",
          head: ["Plan", "Requests/min", "Tokens/min", "Concurrent streams"],
          rows: [
            ["Free", "60", "40k", "4"],
            ["Pro", "600", "400k", "16"],
            ["Enterprise", "Custom", "Custom", "Custom"],
          ],
        },
        {
          t: "callout",
          tone: "note",
          title: "Placeholders",
          text: "Exact numbers change as the beta benchmarks settle — these are the current defaults, not a commitment.",
        },
      ],
    },
    {
      label: "Seeing your limits",
      blocks: [
        {
          t: "p",
          text: "Every response carries rate limit headers. No extra call needed:",
        },
        {
          t: "table",
          head: ["Header", "Meaning"],
          rows: [
            ["x-ratelimit-limit", "Requests allowed per window"],
            ["x-ratelimit-remaining", "Requests left in this window"],
            ["x-ratelimit-reset", "Seconds until the window resets"],
            ["retry-after", "On 429, seconds to wait"],
          ],
        },
      ],
    },
    {
      label: "Handling a 429",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "backoff.ts",
          code: `async function callWithBackoff(fn) {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (err.status !== 429) throw err;
      const retryAfter = Number(err.headers.get("retry-after")) ?? 2 ** i;
      await sleep(retryAfter * 1000);
    }
  }
}`,
        },
      ],
    },
    {
      label: "What communities share",
      blocks: [
        {
          t: "ul",
          items: [
            "Token limits are shared across streaming and non-streaming calls.",
            "Streaming consumes tokens as they are generated.",
            "429s are retryable — the [Retries guide](/docs/retries) shows the pattern.",
          ],
        },
      ],
    },
  ],
};

export const DOC_WEBHOOKS: DocPage = {
  path: "/docs/webhooks",
  group: "Guides",
  label: "Webhooks",
  title: "Webhooks",
  excerpt: "Receive gateway events over HTTP instead of polling.",
  keywords: ["events", "push", "callback", "signature", "notifications"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "callout",
          tone: "warn",
          title: "Planned — not shipped",
          text: "Webhooks are on the immediate roadmap. The interface below is the committed design; endpoints are not live yet.",
        },
        {
          t: "p",
          text: "Webhooks give the gateway a way to reach you: cost roll-ups, provider status changes, and key lifecycle events — delivered as signed HTTP POSTs to a URL you own.",
        },
      ],
    },
    {
      label: "Events",
      blocks: [
        {
          t: "table",
          head: ["Event", "Fires when"],
          rows: [
            ["invoice.created", "A spending snapshot is finalized for a key."],
            [
              "provider.status_changed",
              "A provider enters or exits degradation.",
            ],
            ["key.revoked", "An API key is revoked."],
            ["key.nearing_limit", "A key crosses 80% of its monthly budget."],
          ],
        },
      ],
    },
    {
      label: "Verifying signatures",
      blocks: [
        {
          t: "p",
          text: "Each delivery is signed with HMAC-SHA256 using the webhook's secret. The signature travels in `x-openlink-signature`; always verify before acting on a payload.",
        },
        {
          t: "code",
          lang: "ts",
          file: "verify.ts",
          code: `import { createHmac, timingSafeEqual } from "node:crypto";

function verify(req, secret) {
  const sig = req.headers["x-openlink-signature"];
  const expected = createHmac("sha256", secret)
    .update(req.rawBody)
    .digest("hex");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`,
        },
      ],
    },
    {
      label: "Delivery contract",
      blocks: [
        {
          t: "ul",
          items: [
            "Deliveries retry with backoff until a 2xx, for up to 24 hours.",
            "Payloads are idempotent — the `event.id` field dedupes.",
            "Acknowledgements should be a plain 200; slower work happens off the request path.",
          ],
        },
      ],
    },
  ],
};
