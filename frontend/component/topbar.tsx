"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from "lucide-react";
import { CommandPalette } from "./command-palette";
import { ThemeToggle } from "./theme-toggle";
import { pageTitle } from "./nav";
import { GithubMark } from "./ui/github-icon";
import { GITHUB_URL } from "@/lib/site";

const iconButton =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function Topbar({
  collapsed,
  onMenuClick,
  onCollapseToggle,
}: {
  collapsed: boolean;
  onMenuClick: () => void;
  onCollapseToggle: () => void;
}) {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const title = pageTitle(pathname);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-background/90 px-3 backdrop-blur-md sm:px-5 lg:px-6">
        <button
          type="button"
          onClick={onMenuClick}
          className={`${iconButton} -ml-1 lg:hidden`}
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-controls="mobile-navigation"
        >
          <Menu className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onCollapseToggle}
          className={`${iconButton} -ml-1.5 max-lg:hidden`}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          aria-controls="dashboard-sidebar"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen
              className="size-[18px]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <PanelLeftClose
              className="size-[18px]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </button>

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
            <li className="hidden sm:block">
              <Link
                href="/dashboard"
                className="rounded text-ink-subtle transition-colors hover:text-ink"
              >
                OpenLink
              </Link>
            </li>
            <li className="hidden sm:block" aria-hidden="true">
              <ChevronRight
                className="size-3.5 text-ink-subtle/70"
                strokeWidth={1.75}
              />
            </li>
            <li
              className="min-w-0 truncate font-medium text-ink"
              aria-current="page"
            >
              {title}
            </li>
          </ol>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search pages and commands"
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
            className="inline-flex h-8 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-[12.5px] text-ink-muted transition-colors hover:border-line-strong hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <Search
              className="size-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden items-center rounded-md border border-line bg-paper-soft px-1.5 py-px font-mono text-[10px] leading-4 text-ink-subtle md:inline-flex">
              Ctrl K
            </kbd>
          </button>

          <Link
            href="/docs"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <BookOpen
              className="size-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Docs</span>
            <span className="sr-only sm:hidden">Documentation</span>
          </Link>

          <ThemeToggle
            className="size-8 rounded-lg"
            iconClassName="size-4"
          />

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="OpenLink on GitHub"
            title="GitHub"
            className={iconButton}
          >
            <GithubMark className="size-4" />
          </a>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </>
  );
}
