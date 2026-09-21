import {
  Activity,
  BookOpen,
  Braces,
  ChartColumn,
  Cpu,
  GitBranch,
  KeyRound,
  ScrollText,
  Server,
  Settings,
  Terminal,
  TriangleAlert,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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
    label: "Playground",
    items: [
      { label: "API Playground", href: "/dashboard/playground", icon: Terminal },
      { label: "Requests", href: "/dashboard/requests", icon: Braces },
    ],
  },
  {
    label: "Providers",
    items: [
      { label: "Providers", href: "/dashboard/providers", icon: Server },
      { label: "Models", href: "/dashboard/models", icon: Cpu },
    ],
  },
  {
    label: "Observability",
    items: [
      { label: "Logs", href: "/dashboard/logs", icon: ScrollText },
      { label: "Errors", href: "/dashboard/errors", icon: TriangleAlert, badge: "12" },
      { label: "Usage", href: "/dashboard/usage", icon: ChartColumn },
    ],
  },
  {
    label: "Configuration",
    items: [
      { label: "API Keys", href: "/dashboard/api-keys", icon: KeyRound },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export const FOOTER_LINKS: { label: string; href: string; icon: LucideIcon; external?: boolean }[] = [
  { label: "Website", href: "/", icon: Activity },
  { label: "Documentation", href: "https://openlink.dev/docs", icon: BookOpen, external: true },
  { label: "GitHub", href: "https://github.com/openlink/openlink", icon: GitBranch, external: true },
  { label: "User Profile", href: "/dashboard/settings", icon: User },
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);