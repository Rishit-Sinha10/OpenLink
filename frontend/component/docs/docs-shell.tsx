"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  GitBranch,
  Menu,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";
import { DOC_TREE } from "@/app/docs/index";
import { DocsPalette } from "./docs-palette";
import { Brand } from "../landing/brand";
import { GitHubMark } from "@/lib/icons";
import { GITHUB_ISSUES_URL, GITHUB_URL } from "@/lib/site";
function SidebarBody({
  pathname,
  collapsed,
  onToggle,
  onNavigate,
}: {
  pathname: string;
  collapsed: Set<string>;
  onToggle: (label: string) => void;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Docs navigation">
      {DOC_TREE.map((group) => {
        const isCollapsed = collapsed.has(group.label);
        return (
          <div key={group.label} className="mb-5">
            <button
              type="button"
              onClick={() => onToggle(group.label)}
              aria-expanded={!isCollapsed}
              className="group flex w-full items-center gap-1.5 rounded px-2 py-1 text-left font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-faint transition-colors hover:text-subtle"
            >
              <ChevronRight
                className={`h-3 w-3 shrink-0 transition-transform ${
                  isCollapsed ? "" : "rotate-90 text-foreground"
                }`}
                strokeWidth={2}
              />
              {group.label}
            </button>
            {!isCollapsed && (
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.path;
                  const cls = `flex items-center gap-2 rounded px-2 py-1.5 text-[13px] transition-colors ${
                    active
                      ? "bg-foreground font-medium text-background"
                      : "text-muted hover:bg-neutral-100 hover:text-foreground"
                  }`;
                  return item.external ? (
                    <li key={item.path}>
                      <a
                        href={item.path}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={onNavigate}
                        className={cls}
                      >
                        <span className="truncate">{item.label}</span>
                        <span className="ml-auto font-mono text-[9px] text-faint">
                          ↗
                        </span>
                      </a>
                    </li>
                  ) : (
                    <li key={item.path}>
                      <Link
                        href={item.path}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cls}
                      >
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function DocsShell({
  children,
  inverse = false,
}: {
  children: React.ReactNode;
  inverse: Boolean;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      } else if (e.key === "/") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function toggle(label: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {paletteOpen && <DocsPalette onClose={() => setPaletteOpen(false)} />}

      <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-2.5 px-4 md:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded p-1.5 text-subtle transition-colors hover:bg-neutral-100 hover:text-foreground lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <Brand />
          <span
            className={`text-sm font-semibold tracking-[-0.035em] ${
              inverse ? "text-white" : "text-ink"
            }`}
          >
            docs
          </span>

          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://github.com/Rishit-Sinha10/OpenLink"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-8 items-center gap-1.5 rounded px-2.5 font-mono text-[11.5px] text-subtle transition-colors hover:text-foreground sm:flex"
            >
              <GitHubMark />
              GitHub
            </a>
            <Link
              href="/docs/quickstart"
              className="hidden h-8 items-center rounded bg-foreground px-3 font-mono text-[11.5px] font-medium text-background transition-opacity hover:opacity-85 sm:flex"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-start">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-line py-6 lg:block">
          <SidebarBody
            pathname={pathname}
            collapsed={collapsed}
            onToggle={toggle}
          />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex min-h-12 max-w-[1440px] flex-wrap items-center justify-between gap-x-2 px-4 py-1 md:px-6">
          <Brand className="min-h-11" />

          <nav
            aria-label="Documentation footer"
            className="flex items-center gap-1 text-subtle sm:gap-3"
          >
            <a
              href={`${GITHUB_ISSUES_URL}/new`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm font-mono text-xs transition-colors hover:text-foreground"
            >
              Report an issue
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="OpenLink on GitHub"
              className="inline-flex size-11 items-center justify-center rounded-md transition-colors hover:bg-elevated hover:text-foreground"
            >
              <GitHubMark />
            </a>
          </nav>
        </div>
      </footer>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-foreground/20 lg:hidden"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface lg:hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-3">
                <span className="font-mono text-[12px] font-medium">
                  <span className="select-none text-faint" aria-hidden>
                    {">"}
                  </span>{" "}
                  openlink/docs
                </span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="rounded p-1 text-subtle transition-colors hover:bg-neutral-100 hover:text-foreground"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-5">
                <SidebarBody
                  pathname={pathname}
                  collapsed={collapsed}
                  onToggle={toggle}
                  onNavigate={() => setDrawerOpen(false)}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
