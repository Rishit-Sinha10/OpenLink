import { Plus } from "lucide-react";
import Link from "next/link";
import { ProviderMentions } from "../provider-mentions";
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
    <section id="faq" aria-labelledby="faq-heading" className="w-full min-w-0">
      <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.5fr] lg:gap-20">
        {/* Section heading */}
        <div className="space-y-4">
          <SectionHeading
            title="Frequently asked questions"
            body=" Everything you need to know before integrating OpenLink into your
            application."
          ></SectionHeading>

          <a
            href="/docs"
            className="group inline-flex items-center gap-2 pt-2 text-sm font-medium text-ink transition-colors hover:text-ink-muted"
          >
            Explore documentation
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </a>
        </div>

        {/* FAQ accordion */}
        <div className="divide-y divide-line border-y border-line">
          {ITEMS.map((item, index) => (
            <details
              key={item.question}
              name="openlink-faq"
              open={index === 0}
              className="group transition-colors duration-200"
            >
              <summary className="grid cursor-pointer list-none grid-cols-[1.5rem_1fr_1.25rem] items-center gap-3 py-5 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:gap-4 sm:py-6 [&::-webkit-details-marker]:hidden">
                {/* Index */}
                <span
                  aria-hidden="true"
                  className="font-mono text-[11px] tabular-nums text-ink-faint transition-colors group-open:text-ink"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                {/* Question */}
                <span className="text-[15px] font-medium tracking-[-0.025em] text-ink-muted transition-colors duration-200 group-open:text-ink group-hover:text-ink sm:text-base">
                  {item.question}
                </span>

                {/* Toggle icon */}
                <Plus
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-[18px] text-ink-subtle transition-all duration-300 ease-in-out group-open:rotate-45 group-open:text-ink group-hover:text-ink motion-reduce:transition-none"
                />
              </summary>

              {/* Answer */}
              <div className="pr-8 pb-6 pl-9 sm:pr-10 sm:pl-10">
                <p className="max-w-xl text-[14px] leading-7 text-pretty text-ink-muted">
                  <ProviderMentions
                    text={item.answer}
                    markClassName="text-forest"
                  />
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
