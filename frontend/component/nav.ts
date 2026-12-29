import {
  Activity,
  BookOpen,
  Braces,
  ChartColumn,
  Cpu,
  GitBranch,
  Globe,
  KeyRound,
  ScrollText,
  Server,
  Settings,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GITHUB_URL } from "@/lib/site";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export type NavSection = {
  label: string | null;
  items: NavItem[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    label: null,
    items: [{ label: "Overview", href: "/dashboard", icon: Activity }],
  },
  {
    label: "Develop",
    items: [
      { label: "API Playground", href: "/dashboard/playground", icon: Terminal },
      { label: "Requests", href: "/dashboard/requests", icon: Braces },
      { label: "API Keys", href: "/dashboard/api-keys", icon: KeyRound },
    ],
  },
  {
    label: "Routing",
    items: [
      { label: "Providers", href: "/dashboard/providers", icon: Server },
      { label: "Models", href: "/dashboard/models", icon: Cpu },
    ],
  },
  {
    label: "Observability",
    items: [
      { label: "Logs", href: "/dashboard/logs", icon: ScrollText },
      { label: "Errors", href: "/dashboard/errors", icon: TriangleAlert },
      { label: "Usage", href: "/dashboard/usage", icon: ChartColumn },
    ],
  },
];

export const SETTINGS_ITEM: NavItem = {
  label: "Settings",
  href: "/dashboard/settings",
  icon: Settings,
};

/** Outbound and supporting links surfaced by the command palette. */
export const FOOTER_LINKS: {
  label: string;
  href: string;
  icon: LucideIcon;
  external?: boolean;
}[] = [
  { label: "Website", href: "/", icon: Globe },
  { label: "Documentation", href: "/docs", icon: BookOpen },
  { label: "GitHub", href: GITHUB_URL, icon: GitBranch, external: true },
];

export const PRIMARY_NAV_ITEMS = NAV_SECTIONS.flatMap(
  (section) => section.items,
);

export const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, SETTINGS_ITEM];

/**
 * Overview only matches exactly; every other item also owns its nested routes.
 */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard" || pathname === "/dashboard/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function findNavItem(pathname: string): NavItem | undefined {
  return ALL_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href));
}

export function pageTitle(pathname: string): string {
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return "Overview";
  }
  for (const item of ALL_NAV_ITEMS) {
    if (isNavItemActive(pathname, item.href)) {
      return item.label;
    }
  }
  const segment = pathname.split("/").filter(Boolean).pop() ?? "Overview";
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
