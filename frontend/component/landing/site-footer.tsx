import Link from "next/link";
import { GITHUB_ISSUES_URL, GITHUB_URL, LICENSE_URL } from "@/lib/site";
import { Brand } from "./brand";

const COLUMNS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Platform", href: "#product" },
      { label: "Dashboard preview", href: "#dashboard" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Providers", href: "#providers" },
      { label: "Quick start", href: "#quickstart" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "Architecture", href: "/docs/architecture" },
      { label: "Unified API", href: "/docs/unified-api" },
    ],
  },
  {
    title: "Project",
    links: [
      { label: "GitHub", href: GITHUB_URL, external: true },
      { label: "Issues", href: GITHUB_ISSUES_URL, external: true },
      { label: "MIT License", href: LICENSE_URL, external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <section className="w-full min-w-0">
      <footer className="border-t border-line landing-blueprint">
        <div className="w-full py-8">
          <div className="grid gap-10 md:grid-cols-[1.2fr_1.8fr]">
            <div>
              <Brand />
              <p className="mt-4 max-w-xs text-[12.5px] leading-[1.7] text-ink-muted">
                A developer-first gateway for Gemini and Sarvam. Open source
                under the MIT license.
              </p>
              <p className="mt-5 font-mono text-[10px] text-ink-faint">
                One endpoint / explicit provider selection
              </p>
            </div>

            <nav
              className="grid grid-cols-2 gap-8 sm:grid-cols-3"
              aria-label="Footer"
            >
              {COLUMNS.map((column) => (
                <div key={column.title}>
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">
                    {column.title}
                  </p>
                  <ul className="mt-3.5 space-y-2.5">
                    {column.links.map((link) =>
                      link.external ? (
                        <li key={link.label}>
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[13px] text-ink-muted transition-colors hover:text-ink"
                          >
                            {link.label}
                          </a>
                        </li>
                      ) : (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className="text-[13px] text-ink-muted transition-colors hover:text-ink"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[10px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 OpenLink contributors</p>
            <p className="flex items-center gap-2">
              <span
                className="size-1.5 rounded-full bg-ink-subtle"
                aria-hidden
              />
              Built in TypeScript · MIT licensed
            </p>
          </div>
        </div>
      </footer>
    </section>
  );
}
