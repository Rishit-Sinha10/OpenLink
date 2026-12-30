"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/component/landing/brand";
import { ThemeToggle } from "@/component/theme-toggle";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
          error
        </p>
        <h1 className="mt-5 max-w-xl font-display text-[clamp(2.4rem,6vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.055em]">
          Something went wrong.
        </h1>
        <p className="mt-5 max-w-md text-[14.5px] leading-[1.75] text-ink-muted">
          This page failed to render. You can retry the request or return to the
          home page.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[10.5px] text-ink-faint">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-background transition-transform hover:-translate-y-px"
          >
            Try again
            <ArrowUpRight className="size-3.5" aria-hidden />
          </button>
          <Link
            href="/"
            className="flex h-10 items-center rounded-xl border border-line-strong bg-surface/70 px-4 text-[12.5px] font-semibold text-ink transition-colors hover:bg-surface"
          >
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
