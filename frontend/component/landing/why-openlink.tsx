import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./section-heading";

const TRADITIONAL = [
  "Provider-specific request and response shapes",
  "Authentication details repeated across integrations",
  "Validation and error handling reimplemented per provider",
];

const OPENLINK = [
  "One generate endpoint; choose Gemini or Sarvam per request",
  "OpenLink API key at the gateway; provider credentials stay server-side",
  "Validated input and a shared success and error response shape",
];

export function WhyOpenLink() {
  return (
    <section className="flex w-full min-w-0 flex-col gap-8">
      <SectionHeading
        title="Less provider-specific glue in your application."
        body="OpenLink centralizes the integration work that otherwise gets repeated every time an application adds a provider."
      />
      <div className="grid min-w-0 overflow-hidden rounded-lg border border-line bg-white md:grid-cols-[1fr_auto_1fr]">
        <div className="min-w-0 p-5 sm:p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
            Direct integrations
          </p>
          <ul className="mt-5 space-y-4">
            {TRADITIONAL.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-[13px] leading-[1.65] text-ink-muted"
              >
                <span
                  className="mt-2 size-1 shrink-0 rounded-full bg-line-strong"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div
          className="flex items-center justify-center border-y border-line bg-paper-soft px-5 py-3 md:border-x md:border-y-0"
          aria-hidden
        >
          <ArrowRight className="size-4 text-ink-subtle" strokeWidth={1.5} />
        </div>
        <div className="min-w-0 bg-[#0A0A0A] p-5 text-[#FAFAFA] sm:p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A3A3A3]">
            Through OpenLink
          </p>
          <ul className="mt-5 space-y-4">
            {OPENLINK.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-[13px] leading-[1.65] text-[#D4D4D4]"
              >
                <span
                  className="mt-2 size-1 shrink-0 rounded-full bg-[#A3A3A3]"
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
