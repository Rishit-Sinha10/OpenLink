import Link from "next/link";
import { Activity, ArrowUpRight } from "lucide-react";
import { GitHubMark, OpenLinkMark } from "@/lib/icons";
import { GITHUB_ISSUES_URL, GITHUB_URL, LICENSE_URL } from "@/lib/site";

// Optional. With no status URL, the footer links to GitHub Issues.
const discord = process.env.NEXT_PUBLIC_DISCORD_URL;
const status = process.env.NEXT_PUBLIC_STATUS_URL;

const linkClass =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm px-2 text-neutral-600 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function SiteFooter() {
  return (
    <footer className="@container mx-auto w-full min-w-0 max-w-[1200px] border-t border-line font-sans">
      {/* Equal outer columns keep the navigation centered even when the links change. */}
      <div className="grid items-center justify-items-center gap-1 pt-5 pb-4 text-[13px] font-medium @min-[50rem]:grid-cols-[1fr_auto_1fr] @min-[50rem]:gap-4 @min-[50rem]:pt-6">
        <div className="flex items-center @min-[50rem]:justify-self-start">
          <Link href="/" className={`${linkClass} gap-2 text-ink!`}>
            <OpenLinkMark />

            <span className="text-sm font-semibold tracking-[-0.035em]">
              OpenLink
            </span>
          </Link>
          <span aria-hidden="true" className="text-neutral-400">
            ·
          </span>
          <a href={LICENSE_URL} className={`${linkClass} font-normal`}>
            MIT licensed
          </a>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-1 @max-[340px]:gap-x-0 @max-[340px]:text-xs @max-[340px]:[&_a]:px-1"
        >
          <a href={GITHUB_URL} className={`${linkClass} [&_svg]:size-4`}>
            GitHub
          </a>
          {discord && (
            <a href={discord} className={linkClass}>
              Discord
            </a>
          )}
          <Link href="/docs" className={linkClass}>
            Docs
          </Link>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
          <Link href="/terms" className={linkClass}>
            Terms
          </Link>
        </nav>

        <a
          href={status || GITHUB_ISSUES_URL}
          className={`${linkClass} @min-[50rem]:justify-self-end`}
        >
          {status && <Activity aria-hidden className="size-4" />}
          {status ? "System status" : "Report an issue"}
          <ArrowUpRight aria-hidden className="size-3.5" />
        </a>
      </div>

      {/* One image spans all letters. Right padding balances Inter’s negative tracking. */}
      <p
        aria-hidden="true"
        className="w-full bg-[#125e55] bg-[url('/background.png')] bg-cover bg-center bg-clip-text pr-[0.104em] pb-[0.08em] text-center text-[length:23.1cqw] leading-[1.12] font-bold tracking-[-0.061em] whitespace-nowrap text-transparent select-none"
      >
        OpenLink
      </p>
    </footer>
  );
}
