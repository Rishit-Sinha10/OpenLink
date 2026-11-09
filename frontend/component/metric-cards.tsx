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
}: {
  summary: UsageSummary;
  period: UsageRange;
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
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded border border-line bg-surface p-4"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            {metric.label}
          </p>
          <p className="mt-2.5 font-mono text-2xl font-medium leading-none tabular-nums md:text-[28px]">
            {metric.value}
          </p>
          <p className="mt-2.5 font-mono text-[11px] text-faint">
            {periodLabel(period)}
          </p>
        </div>
      ))}
    </div>
  );
}
