"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Brand } from "./landing/brand";
import { NAV_SECTIONS, SETTINGS_ITEM, findNavItem } from "./nav";
import type { NavItem } from "./nav";
import { displayName, initials, useUser } from "@/lib/use-user";

function navItemClass(active: boolean, collapsed: boolean) {
  return [
    "group relative flex items-center rounded-lg text-[13px] leading-5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
    collapsed ? "mx-auto size-9 justify-center" : "w-full gap-2.5 px-2.5 py-[7px]",
    active
      ? "bg-forest-soft font-medium text-forest"
      : "font-normal text-ink-muted hover:bg-paper-soft hover:text-ink",
  ].join(" ");
}

function NavLink({
  item,
  active,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
      className={navItemClass(active, collapsed)}
    >
      <Icon
        className="size-4 shrink-0"
        strokeWidth={active ? 2 : 1.75}
        aria-hidden="true"
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto rounded-md bg-paper-soft px-1.5 py-px font-mono text-[10px] leading-tight text-ink-muted">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

function SidebarContent({
  collapsed = false,
  onNavigate,
  onClose,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const { user, loading } = useUser();
  const name = displayName(user);
  const email = user?.email ?? "Signed in";
  const activeHref = findNavItem(pathname)?.href;
  const settingsActive =
    activeHref === SETTINGS_ITEM.href ||
    pathname.startsWith(`${SETTINGS_ITEM.href}/`);

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div
        className={`flex h-14 shrink-0 items-center border-b border-line ${
          collapsed ? "justify-center px-2" : "justify-between gap-2 px-4"
        }`}
      >
        <Brand
          className={
            collapsed
              ? "justify-center [&>span]:hidden"
              : "min-w-0"
          }
        />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            aria-label="Close navigation menu"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label="Dashboard navigation"
        className={`min-h-0 flex-1 overflow-y-auto py-4 ${
          collapsed ? "px-2" : "px-3"
        }`}
      >
        {NAV_SECTIONS.map((section, sectionIndex) => (
          <div
            key={section.label ?? "primary"}
            className={sectionIndex === 0 ? "" : collapsed ? "mt-3" : "mt-5"}
          >
            {section.label ? (
              collapsed ? (
                <div
                  aria-hidden="true"
                  className="mx-auto mb-2 h-px w-6 bg-line"
                />
              ) : (
                <p className="mb-1.5 px-2.5 font-mono text-[10px] font-medium tracking-[0.16em] text-ink-subtle uppercase">
                  {section.label}
                </p>
              )
            ) : null}
            <ul className={collapsed ? "space-y-1" : "space-y-0.5"}>
              {section.items.map((item) => (
                <li key={item.href}>
                  <NavLink
                    item={item}
                    active={activeHref === item.href}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={`shrink-0 border-t border-line ${
          collapsed ? "flex flex-col items-center gap-1.5 px-2 py-3" : "px-3 py-3"
        }`}
      >
        <ul className={collapsed ? "" : "space-y-0.5"}>
          <li>
            <NavLink
              item={SETTINGS_ITEM}
              active={settingsActive}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          </li>
        </ul>

        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          aria-label={collapsed ? `Account settings for ${name}` : undefined}
          title={collapsed ? name : undefined}
          className={
            collapsed
              ? "mt-1 inline-flex size-9 items-center justify-center rounded-full transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              : "mt-2 flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          }
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[10px] font-medium tracking-[0.02em] text-background"
            aria-hidden="true"
          >
            {loading ? "\u00b7" : initials(name)}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] leading-tight font-medium text-ink">
                {loading ? "Loading…" : name}
              </span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-ink-subtle">
                {loading ? "Signed in" : email}
              </span>
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}

export function Sidebar({
  collapsed,
  drawerOpen,
  onDrawerChange,
}: {
  collapsed: boolean;
  drawerOpen: boolean;
  onDrawerChange: (open: boolean) => void;
}) {
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onDrawerChange(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    drawerRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, onDrawerChange]);

  return (
    <>
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
              onClick={() => onDrawerChange(false)}
              aria-label="Close navigation menu"
              tabIndex={-1}
            />
            <motion.aside
              ref={drawerRef}
              id="mobile-navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.22, ease: "easeOut" }}
              className="fixed inset-y-0 left-0 z-50 w-[264px] max-w-[85vw] border-r border-line bg-surface shadow-[0_16px_40px_rgba(10,10,10,0.18)] lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
            >
              <SidebarContent
                onNavigate={() => onDrawerChange(false)}
                onClose={() => onDrawerChange(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-line bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none lg:block ${
          collapsed ? "w-16" : "w-56"
        }`}
        aria-label="Sidebar"
      >
        <SidebarContent collapsed={collapsed} />
      </aside>
    </>
  );
}
