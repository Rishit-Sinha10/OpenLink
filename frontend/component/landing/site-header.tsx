import Link from "next/link";
import { GitHubMark } from "@/lib/icons";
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
  "flex h-6 min-w-0 items-center";

const linkClass =
  "rounded-md px-1.5 py-0.625 text-[10px] font-medium text-ink-muted transition-colors hover:text-ink";

// desktop-only roomier links (mobile row keeps using linkClass)
const desktopLinkClass = `${linkClass} md:px-1.5 md:py-1 md:text-sm`;
export function SiteHeader() {
  return (
    <header className="w-full min-w-0">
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
            <GitHubMark aria-hidden />
          </a>
        </div>
      </div>

      {/* Row 2 (mobile only): all links in one horizontal line */}
      <nav
        aria-label="Main navigation"
        className="border-t border-line md:hidden"
      >
        <div className="flex items-center gap-0.5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
            <GitHubMark aria-hidden />
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}
