"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BookOpen, Menu, Search, X } from "lucide-react";
import { DOC_TREE } from "@/lib/docs/index";
import type { DocTreeItem } from "@/lib/docs/types";

export function DocsFrame({
  pathname,
  children,
}: {
  pathname: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();

  const renderItems = (items: DocTreeItem[]) =>
    items
      .filter((item) => item.label.toLowerCase().includes(normalizedQuery))
      .map((item) => {
        const active = pathname === item.path;
        const className = `block rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
          active
            ? "bg-neutral-100 font-medium text-foreground"
            : "text-muted hover:bg-neutral-100 hover:text-foreground"
        }`;

        return (
          <Link
            key={item.path}
            href={item.path}
            className={className}
            aria-current={active ? "page" : undefined}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex items-center justify-between gap-2">
              {item.label}
              {item.external && (
                <ArrowUpRight className="size-3.5 text-subtle" aria-hidden />
              )}
            </span>
          </Link>
        );
      });

  const sidebar = (
    <>
      <div className="px-4 pb-4">
        <label className="flex h-9 items-center gap-2 rounded-md border border-line bg-background px-2.5 text-subtle focus-within:border-line-strong">
          <Search className="size-3.5 shrink-0" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search docs..."
            aria-label="Filter documentation pages"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-foreground outline-none placeholder:text-faint"
          />
          <kbd className="hidden rounded border border-line px-1 font-mono text-[9px] text-faint sm:inline">
            /
          </kbd>
        </label>
      </div>
      <nav aria-label="Documentation" className="flex-1 overflow-y-auto px-3 pb-8">
        {DOC_TREE.map((group) => {
          const filteredItems = group.items.filter((item) =>
            item.label.toLowerCase().includes(normalizedQuery),
          );
          if (!filteredItems.length) return null;

          return (
            <section key={group.label} className="mb-6">
              <h2 className="mb-1.5 px-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.13em] text-faint">
                {group.label}
              </h2>
              <div className="space-y-0.5">{renderItems(filteredItems)}</div>
            </section>
          );
        })}
        {normalizedQuery &&
          !DOC_TREE.some((group) =>
            group.items.some((item) =>
              item.label.toLowerCase().includes(normalizedQuery),
            ),
          ) && (
            <p className="px-2.5 py-3 text-xs text-subtle">
              No documentation pages found.
            </p>
          )}
      </nav>
    </>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-line bg-background/95 px-4 backdrop-blur md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="OpenLink home"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-foreground font-mono text-[10px] font-semibold text-background">
            OL
          </span>
          <span className="font-mono text-[13px] font-semibold tracking-[0.16em]">
            OPENLINK
          </span>
        </Link>

        <span className="ml-3 rounded-full border border-line px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-subtle">
          Docs
        </span>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="https://github.com/openlink/openlink"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-neutral-100 hover:text-foreground sm:flex"
          >
            GitHub
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          <Link
            href="/auth"
            className="rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-85"
          >
            Dashboard
          </Link>
          <button
            type="button"
            className="ml-1 inline-flex size-8 items-center justify-center rounded-md text-muted hover:bg-neutral-100 md:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close documentation menu" : "Open documentation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden />
            ) : (
              <Menu className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </header>

      <aside className="fixed inset-y-14 left-0 hidden w-[260px] flex-col border-r border-line bg-background md:flex">
        <div className="flex items-center gap-2 px-5 pb-4 pt-6">
          <BookOpen className="size-4 text-subtle" aria-hidden />
          <span className="text-[13px] font-medium">Documentation</span>
        </div>
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-20 flex flex-col border-b border-line bg-background shadow-xl md:hidden">
          <div className="flex items-center gap-2 px-5 pb-4 pt-5">
            <BookOpen className="size-4 text-subtle" aria-hidden />
            <span className="text-[13px] font-medium">Documentation</span>
          </div>
          {sidebar}
        </div>
      )}

      <main className="mx-auto min-w-0 max-w-[1180px] px-5 py-10 md:ml-[260px] md:px-10 md:py-14 xl:px-8">
        {children}
        <footer className="mt-16 border-t border-line pt-5 text-[11px] text-subtle">
          OpenLink documentation · <Link href="/" className="hover:text-foreground">Back to home</Link>
        </footer>
      </main>
    </div>
  );
}
