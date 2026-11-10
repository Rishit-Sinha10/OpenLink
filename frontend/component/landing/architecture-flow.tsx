import { ArrowRight } from "lucide-react";
import { SectionHeading } from "./section-heading";

const NODES = [
  {
    title: "Application",
    detail: "Your server sends a prompt and names a provider.",
  },
  {
    title: "OpenLink gateway",
    detail: "Verifies the API key, enforces limits, validates the body.",
    accent: false,
  },
  {
    title: "Provider registry",
    detail: "Resolves the provider name to a registered adapter.",
  },
  {
    title: "Provider",
    detail: "Calls the provider with a configured 30s timeout.",
  },
  {
    title: "Response",
    detail: "Returns one normalized shape and records usage metadata.",
  },
];

export function ArchitectureFlow() {
  return (
    <section
      id="how-it-works"
      className="flex w-full min-w-0 scroll-mt-20 flex-col gap-8"
    >
      <SectionHeading
        title="A clear path from prompt to response."
        body="One request passes through validation, key limits, and provider routing before returning a consistent result."
      />
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_1px_0_rgba(18,21,27,0.03),0_24px_70px_-50px_rgba(18,21,27,0.5)]">
        <div className="flex flex-col divide-y divide-line md:grid md:grid-cols-5 md:divide-x md:divide-y-0">
          {NODES.map((node, index) => (
            <article
              key={node.title}
              className={`relative flex flex-col p-5 lg:p-6 ${
                node.accent ? "bg-brand-soft/70" : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    node.accent ? "text-brand" : "text-ink-faint"
                  }`}
                >
                  0{index + 1}
                </span>
                {node.accent ? (
                  <span className="rounded-full border border-brand-line bg-white px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-brand">
                    gateway
                  </span>
                ) : index === NODES.length - 1 ? (
                  <span
                    className="size-2 rounded-full border border-line-strong"
                    aria-hidden
                  />
                ) : (
                  <ArrowRight
                    className="size-3 text-ink-faint/60"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                )}
              </div>
              <h3 className="mt-5 text-[14px] font-semibold tracking-[-0.015em] text-ink">
                {node.title}
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-[1.65] text-ink-muted">
                {node.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
