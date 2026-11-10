import { Plus } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "./section-heading";

const ITEMS = [
  {
    question: "What is OpenLink?",
    answer:
      "OpenLink is a TypeScript API gateway for AI providers. It exposes one HTTP endpoint, validates requests, resolves a provider adapter, applies limits, and returns a normalized response.",
  },
  {
    question: "Which AI providers are supported?",
    answer:
      "The repository currently includes adapters for Google Gemini and Sarvam. OpenAI, Anthropic, and other providers are not integrated and are not presented as supported.",
  },
  {
    question: "How does OpenLink authentication work?",
    answer:
      "Send an OpenLink API key with Authorization: Bearer <key> or the x-api-key header. Create and manage keys in the authenticated dashboard, and keep them on your server rather than in browser code.",
  },
  {
    question: "How do I configure provider credentials?",
    answer:
      "Provider credentials are backend environment variables: GEMINI_API_KEY for Gemini and SARVAM_API_KEY for Sarvam. They are used server-side and are not sent to your application.",
  },
  {
    question: "Can I self-host OpenLink?",
    answer:
      "Yes. The repository is MIT licensed and includes the frontend and backend. Follow the repository setup instructions and configure provider credentials in your backend environment.",
  },
  {
    question: "How are responses and errors normalized?",
    answer:
      "Successful requests return provider, model, and content. Errors return an HTTP status and a JSON envelope with error.code and error.message. Request records also capture status, provider, and latency.",
  },
  {
    question: "What is not supported yet?",
    answer:
      "Provider selection is explicit: automatic routing, fallback between providers, streaming, and providers beyond Gemini and Sarvam are not implemented. Per-key rate limits and daily quotas are available; billing is not.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="flex w-full min-w-0 flex-col gap-8">
      <SectionHeading
        title="Good to know before you integrate."
        body="Straight answers about supported providers, request handling, and running OpenLink."
      />
      <div className="grid gap-3">
        {ITEMS.map((item, index) => (
          <details
            key={item.question}
            className="group overflow-hidden rounded-lg border border-line bg-white transition-colors open:border-line-strong"
            name="openlink-faq"
            open={index === 0}
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-5 py-4.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden sm:px-6">
              <span className="flex gap-4">
                <span className="mt-0.5 font-mono text-[10px] text-ink-faint">
                  0{index + 1}
                </span>
                <span className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
                  {item.question}
                </span>
              </span>
              <Plus
                className="mt-0.5 size-4 shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-45"
                strokeWidth={1.75}
                aria-hidden
              />
            </summary>
            <p className="max-w-2xl pr-10 pb-5 pl-[46px] text-[13.5px] leading-[1.75] text-ink-muted sm:pl-[54px]">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
