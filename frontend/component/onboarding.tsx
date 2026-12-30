import Link from "next/link";
import { ArrowRight, BookOpen, KeyRound, Send, Terminal } from "lucide-react";
import { SelectionFrame } from "./ui/selection-frame";
import { buttonClass } from "./dashboard/ui";
import { ProviderMark } from "./provider-mark";

const NEXT_STEPS = [
  {
    title: "Send your first request",
    description: (
      <>
        Follow the quickstart to call{" "}
        <span className="inline-flex items-center gap-1 align-baseline font-medium text-ink">
          <ProviderMark
            provider="gemini"
            className="inline-block size-3.5 align-[-2px] text-forest"
          />
          Gemini
        </span>{" "}
        or{" "}
        <span className="inline-flex items-center gap-1 align-baseline font-medium text-ink">
          <ProviderMark
            provider="sarvam"
            className="inline-block size-3.5 align-[-2px] text-forest"
          />
          Sarvam
        </span>{" "}
        through the unified endpoint.
      </>
    ),
    href: "/docs/quickstart",
    icon: Send,
  },
  {
    title: "Explore API Playground",
    description: "Try providers and models directly from the dashboard.",
    href: "/dashboard/playground",
    icon: Terminal,
  },
  {
    title: "Read documentation",
    description: "Review routing, limits, usage, and response formats.",
    href: "/docs",
    icon: BookOpen,
  },
];

/** First-run guide shown when the account has no gateway requests yet. */
export function Onboarding() {
  return (
    <section
      aria-labelledby="onboarding-title"
      className="overflow-hidden rounded-xl border border-line bg-surface"
    >
      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 lg:p-10">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-ink-subtle uppercase">
            <span className="text-forest" aria-hidden>
              /
            </span>
            Getting started
          </p>
          <h2
            id="onboarding-title"
            className="mt-4 max-w-md font-lora text-[26px] leading-[1.12] tracking-[-0.035em] text-ink sm:text-[30px]"
          >
            Get started with OpenLink
          </h2>
          <p className="mt-4 max-w-md text-[13px] leading-relaxed text-ink-muted">
            Create a key, send your{" "}
            <SelectionFrame>first request</SelectionFrame>, and watch usage
            appear on this page automatically.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard/api-keys"
              className={buttonClass({ variant: "primary" })}
            >
              <KeyRound className="size-4" strokeWidth={1.75} aria-hidden />
              Create your first API key
            </Link>
          </div>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-subtle">
            No requests recorded yet. Metrics, activity, and the request ledger
            populate as soon as traffic flows through the gateway.
          </p>
        </div>

        <ul className="flex min-w-0 flex-col gap-2.5">
          {NEXT_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="min-w-0">
                <Link
                  href={step.href}
                  className="group flex h-full items-start gap-3.5 rounded-lg border border-line bg-background/60 p-4 transition-colors hover:border-line-strong hover:bg-paper-soft/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface text-ink-muted transition-colors group-hover:border-forest/25 group-hover:bg-forest-soft group-hover:text-forest"
                    aria-hidden="true"
                  >
                    <Icon className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-ink">
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-muted">
                      {step.description}
                    </span>
                  </span>
                  <ArrowRight
                    className="mt-0.5 size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transform-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
