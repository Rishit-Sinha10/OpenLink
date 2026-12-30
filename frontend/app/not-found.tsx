import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/component/landing/brand";
import { ThemeToggle } from "@/component/theme-toggle";

export default function NotFound() {
  return (
    <div className="landing landing-blueprint flex min-h-screen flex-col bg-paper text-ink">
      <header className="px-4 pt-4">
        <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between rounded-2xl border border-line bg-paper/85 px-4 backdrop-blur-xl">
          <Brand />
          <ThemeToggle className="size-9" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col justify-center px-5 py-20">
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
          <span className="text-brand" aria-hidden>
            /
          </span>
          error 404
        </p>
        <h1 className="mt-5 max-w-xl font-display text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.055em]">
          This page does not exist.
        </h1>
        <p className="mt-5 max-w-md text-[14.5px] leading-[1.75] text-ink-muted">
          The URL may be outdated, or the page may have moved. The gateway
          endpoint and documentation are still where you left them.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-background transition-transform hover:-translate-y-px"
          >
            Back to home
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          <Link
            href="/docs"
            className="flex h-10 items-center rounded-xl border border-line-strong bg-surface/70 px-4 text-[12.5px] font-semibold text-ink transition-colors hover:bg-surface"
          >
            Documentation
          </Link>
        </div>
      </main>
    </div>
  );
}
