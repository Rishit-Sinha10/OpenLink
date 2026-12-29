import type { UsageRange } from "@/lib/api";

export type MetricKey = "requests" | "latency" | "errors" | "tokens";

export const PERIODS: {
  key: UsageRange;
  label: string;
  selectLabel: string;
}[] = [
  { key: "1h", label: "1H", selectLabel: "Last hour" },
  { key: "24h", label: "24H", selectLabel: "Last 24 hours" },
  { key: "7d", label: "7D", selectLabel: "Last 7 days" },
  { key: "30d", label: "30D", selectLabel: "Last 30 days" },
];

export function periodLabel(range: UsageRange): string {
  return PERIODS.find((period) => period.key === range)?.selectLabel ?? range;
}

/**
 * Chart series use the restrained forest-green accent from the landing hero so
 * the dashboard stays monochrome plus one accent colour. Fills stay faint.
 */
export const METRICS: Record<
  MetricKey,
  {
    label: string;
    color: string;
    fill: string;
    soft: string;
    fmt: (n: number) => string;
  }
> = {
  requests: {
    label: "Requests",
    color: "#28594d",
    fill: "rgba(40, 89, 77, 0.08)",
    soft: "rgba(40, 89, 77, 0.22)",
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
  latency: {
    label: "Latency",
    color: "#28594d",
    fill: "rgba(40, 89, 77, 0.08)",
    soft: "rgba(40, 89, 77, 0.22)",
    fmt: (n) => `${Math.round(n)} ms`,
  },
  errors: {
    label: "Errors",
    color: "#28594d",
    fill: "rgba(40, 89, 77, 0.08)",
    soft: "rgba(40, 89, 77, 0.22)",
    fmt: (n) => `${Math.round(n)}`,
  },
  tokens: {
    label: "Tokens",
    color: "#28594d",
    fill: "rgba(40, 89, 77, 0.08)",
    soft: "rgba(40, 89, 77, 0.22)",
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
};

export function formatBucketLabel(iso: string, range: UsageRange): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  if (range === "1h" || range === "24h") {
    return new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  if (range === "7d") {
    return new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      day: "numeric",
    }).format(date);
  }
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

/** Compact timestamp for dense table rows; the drawer keeps the full value. */
export function formatRequestTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    ...(sameYear ? {} : { year: "numeric" }),
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function statusLabel(status: number): string {
  if (status >= 200 && status < 300) return "OK";
  if (status === 429) return "Rate Limited";
  if (status >= 500) return "Server Error";
  if (status >= 400) return "Client Error";
  return "Unknown";
}

export function statusTextClass(status: number): string {
  if (status < 400) return "text-success";
  if (status === 429) return "text-ink-muted";
  return "text-danger";
}

export function statusDotClass(status: number): string {
  if (status < 400) return "bg-success";
  if (status === 429) return "bg-ink-subtle";
  return "bg-danger";
}

const PROVIDER_LABELS: Record<string, string> = {
  gemini: "Gemini",
  sarvam: "Sarvam",
  anthropic: "Anthropic",
};

export function providerLabel(provider: string): string {
  return (
    PROVIDER_LABELS[provider.toLowerCase()] ??
    provider.charAt(0).toUpperCase() + provider.slice(1)
  );
}
