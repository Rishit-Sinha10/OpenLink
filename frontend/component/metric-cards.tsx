import {
  Activity,
  CircleCheck,
  Coins,
  Timer,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UsageRange, UsageSummary } from "@/lib/api";
import { periodLabel } from "./usage-format";
import { cn } from "@/app/docs/utils";

function formatCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 10_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString();
}

const CELL_BORDERS = [
  "border-b border-line md:border-b-0",
  "border-b border-l border-line md:border-b-0",
  "border-b border-line md:border-b-0 md:border-l",
  "border-l border-line",
];

type Metric = {
  label: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
};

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

  const metrics: Metric[] = [
    {
      label: "API Requests",
      value: formatCount(summary.totalRequests),
      icon: Activity,
    },
    {
      label: "Success Rate",
      value: successRate.toFixed(1),
      unit: "%",
      icon: CircleCheck,
    },
    {
      label: "Average Latency",
      value: summary.averageLatencyMs.toLocaleString(),
      unit: "ms",
      icon: Timer,
    },
    {
      label: "Total Tokens",
      value: formatCount(summary.totalTokens),
      icon: Coins,
    },
  ];

  return (
    <dl
      className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-4"
      aria-busy={loading}
    >
      {metrics.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <div
            key={metric.label}
            className={cn("min-w-0 px-4 py-4 sm:px-5 sm:py-5", CELL_BORDERS[index])}
          >
            <dt className="flex items-center gap-1.5 text-[12px] leading-none font-medium text-ink-muted">
              <Icon
                className="size-3.5 shrink-0 text-ink-subtle"
                strokeWidth={1.75}
                aria-hidden
              />
              <span className="truncate">{metric.label}</span>
            </dt>
            <dd className="mt-3.5">
              <span className="block truncate text-[26px] leading-none font-medium tracking-[-0.045em] text-ink tabular-nums sm:text-[28px] xl:text-[30px]">
                {loading ? (
                  "—"
                ) : (
                  <>
                    {metric.value}
                    {metric.unit && (
                      <span className="ml-1 align-baseline text-[14px] font-normal tracking-normal text-ink-muted">
                        {metric.unit}
                      </span>
                    )}
                  </>
                )}
              </span>
              <span className="mt-2 block truncate font-mono text-[11px] leading-none text-ink-subtle">
                {loading ? "Updating…" : periodLabel(period)}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
