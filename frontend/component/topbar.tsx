"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronRight, GitBranch, Menu, Search } from "lucide-react";
import { CommandPalette } from "./command-palette";
import { NAV_SECTIONS } from "./nav";
import { displayName, initials, useUser } from "@/lib/use-user";

function pageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Overview";
  for (const section of NAV_SECTIONS) {
    const found = section.items.find((i) => i.href === pathname);
    if (found) return found.label;
  }
  return pathname
    .slice(1)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { user, loading } = useUser();
  const name = displayName(user);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-background/90 px-4 backdrop-blur md:px-6">
        <button
          onClick={onMenuClick}
          className="-ml-1 rounded p-1.5 text-muted hover:bg-neutral-100 hover:text-foreground md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>

        <div className="hidden items-center gap-1.5 text-sm md:flex">
          <span className="text-subtle">OpenLink</span>
          <ChevronRight className="h-3.5 w-3.5 text-faint" />
          <span className="font-medium">{pageTitle(pathname)}</span>
        </div>
        <p className="font-mono text-sm font-medium md:hidden">
          {pageTitle(pathname)}
        </p>

        <div className="ml-auto flex items-center gap-1.5 md:gap-2">
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex h-8 items-center gap-2 rounded border border-line bg-surface px-2.5 text-subtle transition-colors hover:border-line-strong hover:text-foreground"
            aria-label="Search (Command K)"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden text-[12px] lg:inline">Search</span>
            <kbd className="rounded border border-line px-1 font-mono text-[10px] text-subtle">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/docs"
            className="hidden h-8 items-center gap-1.5 rounded px-2 text-[12px] text-muted transition-colors hover:bg-neutral-100 hover:text-foreground sm:flex"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
            Docs
          </Link>

          <Link
            href="https://github.com/Rishit-Sinha10/OpenLink"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-8 items-center gap-1.5 rounded px-2 text-[12px] text-muted transition-colors hover:bg-neutral-100 hover:text-foreground sm:flex"
            aria-label="OpenLink on GitHub"
          >
            <GitBranch className="h-3.5 w-3.5" strokeWidth={1.75} />
            GitHub
          </Link>

          <Link
            href="/dashboard/settings"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground font-mono text-[10px] font-medium text-background transition-opacity hover:opacity-80"
            aria-label={`Account settings for ${name}`}
            title={name}
          >
            {loading ? "\u00b7" : initials(name)}
          </Link>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}