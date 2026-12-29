import Link from "next/link";
import { Activity, ArrowUpRight } from "lucide-react";
import { GitHubMark, OpenLinkMark } from "@/lib/icons";
import { GITHUB_ISSUES_URL, GITHUB_URL, LICENSE_URL } from "@/lib/site";
import { Brand } from "./brand";
const EMAIL = "info@harnavventures.com";
const PHONE = "+91 73000 75358";
const PHONE_LINK = "+917300075358";
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About us", href: "/about" },
  { label: "Why Us", href: "/why-us" },
  { label: "Our Products", href: "/products" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
];
const navLinkClasses =
  "inline-flex min-h-11 items-center rounded-sm font-sans text-[0.9375rem] transition-colors hover:text-brass focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2";

const contactLinkClasses =
  "inline-flex min-h-11 items-center rounded-sm text-graphite underline decoration-transparent underline-offset-4 transition-colors hover:text-brass hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2";
// Optional. With no status URL, the footer links to GitHub Issues.
const discord = process.env.NEXT_PUBLIC_DISCORD_URL;
const status = process.env.NEXT_PUBLIC_STATUS_URL;
const linkClass =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm px-2 text-neutral-600 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function SiteFooter() {
  return (
    <footer className="@container mx-auto w-full min-w-0 max-w-[1200px] border-t border-line font-sans">
      {/* Equal outer columns keep the navigation centered even when the links change. */}
      <div className="flex flex-col gap-10 py-10 sm:py-14">
        {/* ROW 1: left block (brand + text + contact) | right block (links) */}
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          {/* LEFT: stacked vertically */}
          <div className="flex min-w-0 flex-col gap-5">
            <Link
              href="/"
              aria-label="OpenLink home"
              className="inline-flex min-h-11 items-center gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <Brand />
              </div>
            </Link>

            <p className="t-body font-lora max-w-[42ch]">
              Your Trusted Partner for Plywood, MDF Boards,Inner Laminates, and
              Ceiling Materials Across India
            </p>

            {/* Email + Phone */}
            {/* Email + Phone + Social */}
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-10 sm:gap-y-4">
              <div>
                <p id="footer-social-heading" className="t-label text-brass">
                  Social
                </p>
                {/* <ul
                  aria-labelledby="footer-social-heading"
                  className="mt-1 flex items-center gap-1"
                >
                  {SOCIALS.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="inline-flex size-11 items-center justify-center rounded-sm transition-colors hover:text-brass focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
                      >
                        <HugeiconsIcon
                          icon={Icon}
                          size={22}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul> */}
              </div>
            </div>
          </div>

          {/* RIGHT: all links in one row (unchanged) */}
          <nav aria-label="Footer" className="md:pt-4">
            <ul className="grid gap-x-6 gap-y-2 md:justify-end">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={navLinkClasses}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
      <div className="grid items-center justify-items-center gap-1 pt-5 pb-4 text-[13px] font-medium @min-[50rem]:grid-cols-[1fr_auto_1fr] @min-[50rem]:gap-4 @min-[50rem]:pt-6">
        <div className="flex items-center @min-[50rem]:justify-self-start">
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
