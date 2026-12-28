import type { DocPage } from "./types";

export const DOC_OVERVIEW: DocPage = {
  path: "/docs",
  group: "Introduction",
  label: "Overview",
  title: "OpenLink Documentation",
  excerpt:
    "One API for multiple AI providers. OpenLink gives your application a single, provider-agnostic interface for talking to any supported model — without rewriting logic when you switch.",
  keywords: ["intro", "what is", "gateway", "start", "providers"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "OpenLink is a unified AI gateway. Claude, Gemini, and Sarvam speak different SDKs, different schemas, and different dialects of JSON. OpenLink sits in front of all of them and exposes **one endpoint, one key, and one response shape** that your code targets once.",
        },
        {
          t: "p",
          text: "Your application keeps talking to a single API. Which provider answers is a decision the gateway makes — on latency, availability, cost, and language — decided per request, not per release.",
        },
      ],
    },
    {
      label: "How a request flows",
      blocks: [
        {
          t: "ol",
          items: [
            "Your app calls `POST /v1/chat` once, with one key.",
            "OpenLink picks a provider based on availability, latency, cost, and the language of the message.",
            "The provider's response is normalized into the OpenLink schema before it reaches you.",
            "Every hop — model, timing, token counts, cost — lands in your dashboard as a single log line.",
          ],
        },
      ],
    },
    {
      label: "Supported providers",
      blocks: [
        {
          t: "table",
          head: ["Provider", "Model"],
          rows: [
            ["Google", "Gemini"],
            ["Sarvam", "Sarvam AI"],
          ],
        },
        {
          t: "p",
          text: "Providers are enable/disable switches in the dashboard, not code. Adding a provider later never touches your application.",
        },
      ],
    },
    {
      label: "What this documentation covers",
      blocks: [
        {
          t: "callout",
          tone: "note",
          title: "Scope",
          text: 'This docs site documents the v1 interface as it exists today, plus the near-term roadmap we commit to. Anything marked "planned" is not shipped yet.',
        },
      ],
    },
  ],
};

export const DOC_QUICKSTART: DocPage = {
  path: "/docs/quickstart",
  group: "Introduction",
  label: "Quickstart",
  title: "Quickstart",
  excerpt:
    "Create An Api Key From the Openlink, grab a key, and make your first request in about five minutes.",
  keywords: ["install", "first request", "key", "hello world", "try"],
  sections: [
    {
      label: "1. Get An API Key From the OpenLink",
      blocks: [
        {
          t: "p",
          text: "Keys are created from the dashboard under **API Keys → Create key**. Keys start with `sk_`. Store it in your environment, never in source code.",
        },
        {
          t: "code",
          lang: "bash",
          file: ".env",
          code: `OPENLINK_API_KEY=sk_live_your_key_here`,
        },
        {
          t: "callout",
          tone: "tip",
          title: "Beta keys",
          text: "During beta every key has the same scope. Scoped keys — read-only, per-provider, per-environment — arrive with the v1.1 release.",
        },
      ],
    },
    {
      label: "2. Make your first request",
      blocks: [
        {
          t: "code",
          lang: "ts",
          file: "chat.ts",
          code: `const response = await fetch(
  "https://open-link-six.vercel.app/api/v1/generate",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: \`Bearer \${process.env.OPENLINK_API_KEY}\`,
    },
    body: JSON.stringify({
      provider: "gemini",
      model:\"\${proces.env.OPENLINK_API_MODEL_NAME}\"
      prompt: "What is the capital of India?",
    }),
  }
);

const data = await response.json();

if (!response.ok) {
  throw new Error(data.error?.message ?? \`HTTP \${response.status}\`);
}

console.log(data.content);`,
        },
        {
          t: "p",
          text: "Run the file using `bun run chat.ts`. To switch providers, simply change `gemini` to `sarvam`.",
        },
      ],
    },
    {
      label: "3. Read the response",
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
      "message": { "role": "assistant", "content": "The capital of India is New Delhi." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 12, "completion_tokens": 8, "total_tokens": 20 }
}`,
        },
        {
          t: "ul",
          items: [
            "`model` and `provider` tell you who answered.",
            "`usage` is token counts across the whole request, whichever provider served it.",
            "The shape is stable across every provider.",
          ],
        },
      ],
    },
    {
      label: "Next steps",
      blocks: [
        {
          t: "ul",
          items: [
            "Send requests in real time with [Streaming](/docs/streaming).",
            "Understand [how requests are routed](/docs/architecture).",
            "Read the [Chat Completions reference](/docs/reference/chat-completions).",
          ],
        },
      ],
    },
  ],
};

export const DOC_ARCHITECTURE: DocPage = {
  path: "/docs/architecture",
  group: "Introduction",
  label: "Architecture",
  title: "Architecture",
  excerpt:
    "What sits between your application and the models it calls — and why.",
  keywords: ["how it works", "gateway", "diagram", "routing", "east-west"],
  sections: [
    {
      label: "",
      blocks: [
        {
          t: "p",
          text: "OpenLink is a proxy in the classic sense: your request goes in unchanged, an answer comes back in one shape. The gateway is where provider SDKs, auth, retries, and billing stop being your problem.",
        },
      ],
    },
    {
      label: "Where OpenLink sits",
      blocks: [
        {
          t: "p",
          text: "The gateway talks provider SDKs on the south side so your application never has to. It also terminates and re-issues every request, which is what makes per-request routing possible.",
        },
      ],
    },
    {
      label: "Routing",
      blocks: [
        {
          t: "p",
          text: "When a request arrives without a forced provider, the gateway weighs four signals — healthy availability, latency, cost, and whether a provider can answer in the message's language. The decision is made per request, and the winner is reported back in the `provider` field.",
        },
        {
          t: "code",
          lang: "bash",
          file: "terminal",
          code: `$ curl https://open-link-six.vercel.app/v1/chat \\
    -H "Authorization: Bearer $OPENLINK_API_KEY" \\
    -d '{"messages":[{"role":"user","content":"नमस्ते!"}]}'`,
        },
      ],
    },
    {
      label: "Normalization",
      blocks: [
        {
          t: "p",
          text: "Providers disagree on response schemas, token accounting, and error payloads. OpenLink normalizes all of them into one documented shape before the response crosses back to you. Your code reads one schema, not three.",
        },
      ],
    },
    {
      label: "Regions",
      blocks: [
        {
          t: "p",
          text: "Requests are processed in `in-1`, OpenLink's India region, which is also where Sarvam's low-latency endpoint lives. Additional regions are on the roadmap and will be selected per key.",
        },
      ],
    },
    {
      label: "Data handling",
      blocks: [
        {
          t: "callout",
          tone: "note",
          title: "Data retention",
          text: "By default OpenLink does not persist request bodies. A response may be retried inside the provider TTL window, then discarded. Log retention is configurable from the dashboard.",
        },
      ],
    },
  ],
};
