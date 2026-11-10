"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, GitBranch, Menu, Search, X } from "lucide-react";
import { DOC_TREE } from "@/app/docs/index";
import { DocsPalette } from "./docs-palette";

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

export function DocsShell({ children }: { children: React.ReactNode }) {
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

          <Link
            href="/"
            className="flex items-center gap-1 font-mono text-[13px] font-medium tracking-tight"
          >
            <span className="select-none text-faint" aria-hidden>
              {">"}
            </span>
            openlink
            <span className="text-line-strong">/</span>
            <span className="hidden sm:inline">docs</span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-8 w-8 items-center justify-center gap-2 rounded border border-line bg-surface text-faint transition-colors hover:border-line-strong hover:text-subtle md:w-48 md:justify-start md:px-2.5"
              aria-label="Search documentation"
            >
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span className="hidden font-mono text-[11.5px] md:inline">
                Search…
              </span>
              <kbd className="ml-auto hidden rounded border border-line px-1 py-px font-mono text-[9.5px] md:inline">
                ⌘K
              </kbd>
            </button>
            <a
              href="https://github.com/Rishit-Sinha10/OpenLink"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-8 items-center gap-1.5 rounded px-2.5 font-mono text-[11.5px] text-subtle transition-colors hover:text-foreground sm:flex"
            >
              <GitBranch className="h-3.5 w-3.5" strokeWidth={1.75} />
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

      <div className="border-b border-warn/30 bg-warn/5">
        <p className="mx-auto max-w-[1440px] px-4 py-2 font-mono text-[10.5px] leading-relaxed text-warn md:px-6">
          Beta docs: the shipped API is{" "}
          <code className="text-foreground">POST /api/v1/generate</code> for{" "}
          <code className="text-foreground">gemini</code> and{" "}
          <code className="text-foreground">sarvam</code>. Some pages below
          describe planned features. See the{" "}
          <Link
            href="/#quickstart"
            className="underline decoration-warn/50 underline-offset-2 hover:text-foreground"
          >
            shipped quick start
          </Link>
          .
        </p>
      </div>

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
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-4 font-mono text-[11px] text-faint md:px-6">
          <span>
            <span className="select-none" aria-hidden>
              {">"}
            </span>{" "}
            openlink · docs
          </span>
          <a
            href="https://github.com/Rishit-Sinha10/OpenLink"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-foreground"
          >
            report an issue ↗
          </a>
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