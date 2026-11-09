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

export const METRICS: Record<
  MetricKey,
  { label: string; color: string; fill: string; fmt: (n: number) => string }
> = {
  requests: {
    label: "Requests",
    color: "#0a0a0a",
    fill: "rgba(10, 10, 10, 0.05)",
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
  latency: {
    label: "Latency",
    color: "#525252",
    fill: "rgba(82, 82, 82, 0.06)",
    fmt: (n) => `${Math.round(n)} ms`,
  },
  errors: {
    label: "Errors",
    color: "#d97706",
    fill: "rgba(217, 119, 6, 0.07)",
    fmt: (n) => `${Math.round(n)}`,
  },
  tokens: {
    label: "Tokens",
    color: "#16a34a",
    fill: "rgba(22, 163, 74, 0.06)",
    fmt: (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n)}`),
  },
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatBucketLabel(iso: string, range: UsageRange): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  if (range === "1h" || range === "24h") {
    return timeFormatter.format(date);
  }
  if (range === "7d") {
    return `${dateFormatter.format(date)} ${timeFormatter.format(date)}`;
  }
  return dateFormatter.format(date);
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

export function statusLabel(status: number): string {
  if (status >= 200 && status < 300) return "OK";
  if (status === 429) return "Rate Limited";
  if (status >= 500) return "Server Error";
  if (status >= 400) return "Client Error";
  return "Unknown";
}

export function statusTextClass(status: number): string {
  if (status < 400) return "text-ok";
  if (status === 429) return "text-warn";
  return "text-danger";
}

const PROVIDER_LABELS: Record<string, string> = {
  gemini: "Google",
  sarvam: "Sarvam",
  anthropic: "Anthropic",
};

export function providerLabel(provider: string): string {
  return (
    PROVIDER_LABELS[provider.toLowerCase()] ??
    provider.charAt(0).toUpperCase() + provider.slice(1)
  );
}
