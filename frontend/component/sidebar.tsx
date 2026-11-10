"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { FOOTER_LINKS, NAV_SECTIONS } from "./nav";
import { displayName, initials, useUser } from "@/lib/use-user";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, loading } = useUser();
  const name = displayName(user);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
          aria-label="OpenLink dashboard"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded bg-foreground">
            <span className="font-mono text-[9px] font-semibold tracking-tight text-background">
              OL
            </span>
          </span>
          <span className="font-mono text-[13px] font-semibold tracking-[0.22em]">
            OPENLINK
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />
        </Link>
        {onNavigate && (
          <button
            onClick={onNavigate}
            className="rounded p-1 text-subtle hover:bg-neutral-100 hover:text-foreground"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-6">
          {NAV_SECTIONS.map((section) => (
            <li key={section.label ?? "top"}>
              {section.label && (
                <p className="mb-1.5 px-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-faint">
                  {section.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-2.5 rounded px-2 py-1.5 text-[13px] transition-colors ${
                          active
                            ? "bg-foreground font-medium text-background"
                            : "font-normal text-muted hover:bg-neutral-100 hover:text-foreground"
                        }`}
                        aria-current={active ? "page" : undefined}
                      >
                        <Icon className="h-[15px] w-[15px] shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`ml-auto rounded px-1.5 py-px font-mono text-[10px] leading-tight ${
                              active
                                ? "bg-background/20 text-background"
                                : "bg-warn/10 text-warn"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-line px-3 py-3">
        <ul className="space-y-0.5">
          {FOOTER_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={onNavigate}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-2.5 rounded px-2 py-1.5 text-[13px] font-normal text-muted transition-colors hover:bg-neutral-100 hover:text-foreground"
                >
                  <Icon className="h-[15px] w-[15px] shrink-0" strokeWidth={1.75} />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          className="mt-3 flex items-center gap-2.5 rounded border border-line bg-background px-2.5 py-2.5 transition-colors hover:border-line-strong"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground font-mono text-[10px] font-medium text-background">
            {loading ? "\u00b7" : initials(name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[12px] font-medium leading-tight">
              {loading ? "Loading..." : name}
            </span>
            <span className="block truncate font-mono text-[10px] leading-tight text-subtle">
              {user?.email ?? "Signed in"}
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}

export function Sidebar({
  drawerOpen,
  onDrawerChange,
}: {
  drawerOpen: boolean;
  onDrawerChange: (open: boolean) => void;
}) {
  return (
    <>
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-foreground/20 md:hidden"
              onClick={() => onDrawerChange(false)}
              aria-label="Close menu"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-line bg-surface md:hidden"
              role="dialog"
              aria-modal="true"
            >
              <SidebarContent onNavigate={() => onDrawerChange(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface md:block">
        <SidebarContent />
      </aside>
    </>
  );
}