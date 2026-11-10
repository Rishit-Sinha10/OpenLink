import type { UsageRange, UsageSummary } from "@/lib/api";
import { periodLabel } from "./usage-format";

function formatCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString();
}

export function MetricCards({
  summary,
  period,
  loading = false,
}: {
  summary: UsageSummary;
  period: UsageRange;
  loading?: boolean;
}) {
  const successRate =
    summary.totalRequests === 0
      ? 0
      : (summary.successfulRequests / summary.totalRequests) * 100;

  const metrics = [
    { label: "API Requests", value: formatCount(summary.totalRequests) },
    { label: "Success Rate", value: `${successRate.toFixed(1)}%` },
    {
      label: "Avg Latency",
      value: `${summary.averageLatencyMs.toLocaleString()}ms`,
    },
    { label: "Tokens", value: formatCount(summary.totalTokens) },
  ];

  return (
    <div
      className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
      aria-busy={loading}
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="min-w-0 border border-line bg-surface p-4 sm:p-5"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
            {metric.label}
          </p>
          <p className="mt-3 truncate font-mono text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium leading-none tabular-nums tracking-[-0.04em]">
            {loading ? "—" : metric.value}
          </p>
          <p className="mt-3 font-mono text-[10px] text-subtle">
            {loading ? "Updating" : periodLabel(period)}
          </p>
        </div>
      ))}
    </div>
  );
}
