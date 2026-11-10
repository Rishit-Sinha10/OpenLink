import { Plus } from "lucide-react";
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
    question: "How does provider routing work?",
    answer:
      "Each request names a provider in the body. OpenLink looks that name up in the provider registry and calls the matching adapter. There is no automatic fallback or model auto-routing.",
  },
  {
    question: "How are API errors handled?",
    answer:
      "Errors return a stable HTTP status and a JSON envelope with error.code and error.message. Codes cover validation, authentication, rate limits, quotas, unsupported providers, provider failures, and timeouts.",
  },
  {
    question: "Does OpenLink support TypeScript?",
    answer:
      "Yes. The gateway is written in TypeScript. The request and response types live in the repository, and the HTTP contract is a plain JSON endpoint that any client can call.",
  },
  {
    question: "How do I configure provider credentials?",
    answer:
      "Provider credentials are server-side environment variables: GEMINI_API_KEY for Gemini and SARVAM_API_KEY for Sarvam. Model and base URL overrides are optional environment variables.",
  },
  {
    question: "Is OpenLink open source?",
    answer:
      "Yes. The gateway, frontend, and tests are in a single MIT-licensed repository. You can inspect the implementation, self-host it, open issues, and submit pull requests.",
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
            className="group overflow-hidden rounded-xl border border-line bg-white transition-colors open:border-line-strong"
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
