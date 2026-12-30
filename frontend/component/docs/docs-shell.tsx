"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronRight, Menu, Search, X } from "lucide-react";
import { DOC_TREE } from "@/app/docs/index";
import { DocsPalette } from "./docs-palette";
import { Brand } from "../landing/brand";
import { ThemeToggle } from "../theme-toggle";
import { GitHubMark } from "@/lib/icons";

/** Forces the coloured mark into solid ink so the docs chrome stays monochrome. */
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
    <nav aria-label="Docs navigation" className="space-y-5">
      {DOC_TREE.map((group) => {
        const isCollapsed = collapsed.has(group.label);
        return (
          <div key={group.label}>
            <button
              type="button"
              onClick={() => onToggle(group.label)}
              aria-expanded={!isCollapsed}
              className="flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-left text-[13px] font-semibold text-foreground transition-colors hover:bg-elevated"
            >
              <ChevronRight
                aria-hidden
                className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150 ${
                  isCollapsed ? "" : "rotate-90"
                }`}
                strokeWidth={2}
              />
              {group.label}
            </button>
            {!isCollapsed && (
              <ul className="mt-0.5 space-y-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.path;
                  const cls = `flex h-8 items-center gap-2 rounded-md px-2.5 text-[14px] transition-colors ${
                    active
                      ? "bg-elevated font-medium text-foreground"
                      : "text-muted hover:bg-elevated hover:text-foreground"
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
                        <ArrowUpRight
                          aria-hidden
                          className="ml-auto h-3 w-3 shrink-0 text-muted"
                        />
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
    <div className="docs-theme flex min-h-screen flex-col bg-background text-foreground">
      {paletteOpen && <DocsPalette onClose={() => setPaletteOpen(false)} />}

      <header className="sticky top-0 z-40 border-b border-line bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-4 sm:gap-3 md:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="-ml-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-foreground lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4.5 w-4.5" strokeWidth={1.75} />
          </button>

          <Brand />
          <span
            className="hidden text-[15px] text-line-strong sm:inline"
            aria-hidden
          >
            /
          </span>
          <span className="text-[14px] font-medium max-[379px]:hidden">
            Docs
          </span>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle className="size-8" iconClassName="size-4" />
            <a
              href="https://github.com/Rishit-Sinha10/OpenLink"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="OpenLink on GitHub"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-foreground"
            >
              <GitHubMark />
            </a>

            <Link
              href="/docs/quickstart"
              className="ml-1 inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-md bg-foreground px-2.5 text-[13px] font-medium text-background transition-opacity hover:opacity-85 sm:ml-1.5 sm:px-3"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-start">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-line px-3 py-6 lg:block">
          <SidebarBody
            pathname={pathname}
            collapsed={collapsed}
            onToggle={toggle}
          />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-line bg-background lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Docs navigation"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
                <Brand />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-foreground"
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
