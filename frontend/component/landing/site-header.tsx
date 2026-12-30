"use client";
import Link from "next/link";
import { GitHubMark } from "@/lib/icons";
import { GITHUB_URL } from "@/lib/site";
import { Brand } from "./brand";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/component/theme-toggle";

const LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Quickstart", href: "/docs/quickstart" },
  { label: "Docs", href: "/docs", route: true },
];

const linkClass =
  "rounded-md px-1.5 py-0.625 text-[10px] font-medium text-ink-muted transition-colors hover:text-ink";
const desktopLinkClass = `${linkClass} md:px-1.5 md:py-1 md:text-sm`;

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="w-full min-w-0">
      {/* Desktop header row */}
      <div className="hidden h-10 min-w-0 items-center md:flex">
        <Brand className="shrink-0" />

        <nav
          aria-label="Main navigation"
          className="flex flex-1 items-center justify-center gap-1"
        >
          {LINKS.map((link) =>
            link.route ? (
              <Link
                key={link.href}
                href={link.href}
                className={desktopLinkClass}
              >
                {link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} className={desktopLinkClass}>
                {link.label}
              </a>
            ),
          )}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
          <ThemeToggle className="size-9" />
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="hidden size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink lg:flex"
          >
            <GitHubMark aria-hidden />
          </a>
        </div>
      </div>

      {/* Mobile header row */}
      <div className="flex min-h-10 items-center justify-between md:hidden">
        <Brand className="shrink-0" />

        <div className="relative flex items-center gap-1">
          <ThemeToggle className="size-10" />
          <button
            type="button"
            onClick={() => setDrawerOpen(!drawerOpen)}
            aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-navigation"
            className="inline-flex size-10 items-center justify-center rounded-md transition-colors hover:bg-paper-soft"
          >
            {drawerOpen ? (
              <X className="size-5" strokeWidth={1.75} />
            ) : (
              <Menu className="size-5" strokeWidth={1.75} />
            )}
          </button>

          {drawerOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDrawerOpen(false)}
                aria-hidden="true"
              />
              <nav
                id="mobile-navigation"
                aria-label="Mobile navigation"
                className="absolute right-0 top-full z-50 mt-2 flex h-fit w-max max-w-[calc(100vw-2rem)] flex-col items-start gap-1 rounded-xl border border-line bg-surface p-2 shadow-lg"
              >
                {LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex w-fit items-center rounded-md px-3 py-2 font-mono text-[13px] text-ink transition-colors hover:bg-paper-soft"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
