import Link from "next/link";
import { GithubMark } from "@/component/ui/github-icon";
import { GITHUB_URL } from "@/lib/site";
import { Brand } from "./brand";

const LINKS = [
  { label: "Dashboard", href: "#dashboard" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Providers", href: "#providers" },
  { label: "Quickstart", href: "#quickstart" },
  { label: "Docs", href: "/docs", route: true },
];
const CONTAINER =
  "mx-auto flex h-8 items-center md:h-14 md:max-w-6xl md:px-6 lg:px-8 rounded-md";

const linkClass =
  "rounded-md px-2.5 py-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink";

// desktop-only roomier links (mobile row keeps using linkClass)
const desktopLinkClass = `${linkClass} md:px-3.5 md:py-2 md:text-sm`;
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur-md">
      {/* Row 1: brand, desktop nav, actions */}
      <div className={CONTAINER}>
        <Brand className="shrink-0" />

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center justify-center gap-1 md:flex"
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

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
            className="hidden size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:text-ink lg:flex"
          >
            <GithubMark className="size-[18px]" aria-hidden />
          </a>
          <Link
            href="/auth"
            className="flex h-8 items-center rounded-md bg-ink px-3 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 md:h-9 md:px-4 md:text-[13px]"
          >
            Get started
          </Link>
        </div>
      </div>

      {/* Row 2 (mobile only): all links in one horizontal line */}
      <nav
        aria-label="Main navigation"
        className="border-t border-line md:hidden"
      >
        <div className="flex items-center gap-0.5 overflow-x-auto px-2 whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {LINKS.map((link) =>
            link.route ? (
              <Link
                key={link.href}
                href={link.href}
                className={`${linkClass} shrink-0`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className={`${linkClass} shrink-0`}
              >
                {link.label}
              </a>
            ),
          )}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} flex shrink-0 items-center gap-1.5`}
          >
            <GithubMark className="size-3.5" aria-hidden />
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
