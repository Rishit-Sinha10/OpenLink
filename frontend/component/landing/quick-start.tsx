import Link from "next/link";
import {
  ArrowUpRight,
  KeyRound,
  PackageOpen,
  Send,
  FileJson,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "./section-heading";
const STEPS: { title: string; body: string; icon: LucideIcon }[] = [
  {
    title: "Install nothing, or self-host",
    body: "The hosted gateway is a plain HTTP endpoint. Prefer to run it yourself? The backend is MIT licensed and lives in the same repository.",
    icon: PackageOpen,
  },
  {
    title: "Create a key and keep it server-side",
    body: "Sign in, open API Keys, and create one. Put the secret in your server environment. Provider credentials never leave the gateway.",
    icon: KeyRound,
  },
  {
    title: "Send your first request",
    body: "Name the provider per request: gemini or sarvam. The body is a prompt and a provider name, validated by Zod.",
    icon: Send,
  },
  {
    title: "Read one predictable response",
    body: "Success returns provider, model, and content. Failures return a stable error.code and error.message you can branch on.",
    icon: FileJson,
  },
];
export async function QuickStart() {
  return (
    <section
      id="quickstart"
      className="flex w-full min-w-0 scroll-mt-20 flex-col gap-8"
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          title="From zero to a typed response."
          body="No client SDK to install. Create a key, store it on your server, and send one request."
        />
        <Link
          href="/docs/quickstart"
          className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          Full quickstart
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {STEPS.map((step, index) => {
          const Icon = step.icon;

          return (
            <div
              key={step.title}
              className="group relative flex min-w-0 flex-col rounded-xl border border-line bg-white p-5 transition-all duration-200 hover:-translate-y-1"
            >
              {/* Card header */}
              <div className="flex items-start justify-between">
                <Icon className="size-5" aria-hidden />

                <span className="font-mono text-[11px] tracking-wider text-ink-muted/60">
                  STEP 0{index + 1}
                </span>
              </div>

              {/* Content */}
              <div className="mt-5">
                <h3 className="text-[15px] font-semibold tracking-tight text-ink">
                  {step.title}
                </h3>

                <p className="mt-2 text-[13px] leading-[1.75] text-ink-muted">
                  {step.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
