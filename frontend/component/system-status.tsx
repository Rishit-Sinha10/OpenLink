import type { UsageRange, UsageSummary } from "@/lib/api";
import { periodLabel } from "./usage-format";
import { cn } from "@/app/docs/utils";

function Dot({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full", className)}
    />
  );
}

export function SystemStatus({
  summary,
  period,
  error,
  loading = false,
}: {
  summary: UsageSummary;
  period: UsageRange;
  error: string | null;
  loading?: boolean;
}) {
  const successRate =
    summary.totalRequests === 0
      ? 0
      : (summary.successfulRequests / summary.totalRequests) * 100;

  const statusLabel = error
    ? "ledger unavailable"
    : loading
      ? "updating usage"
      : "ledger connected";

  const separator = (
    <span aria-hidden="true" className="hidden h-3 w-px bg-line sm:block" />
  );

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[11px] text-ink-subtle">
      <span className="font-medium tracking-[0.02em] text-ink">
        OpenLink Gateway v0.4.1
      </span>
      {separator}
      <span className="inline-flex items-center gap-1.5">
        <Dot
          className={
            error
              ? "bg-danger"
              : loading
                ? "bg-ink-subtle motion-safe:animate-pulse"
                : "bg-success"
          }
        />
        {statusLabel}
      </span>
      {separator}
      <span>
        {summary.byProvider.length} provider
        {summary.byProvider.length === 1 ? "" : "s"} tracked
      </span>
      {separator}
      <span>
        {summary.totalRequests.toLocaleString()} requests in{" "}
        {periodLabel(period).toLowerCase()}
      </span>
      {separator}
      <span
        className={cn(
          "inline-flex items-center gap-1.5",
          summary.totalRequests === 0
            ? "text-ink-subtle"
            : successRate >= 99
              ? "text-success"
              : "text-ink-muted",
        )}
      >
        {summary.totalRequests === 0
          ? "no requests"
          : `${successRate.toFixed(1)}% success`}
      </span>
    </div>
  );
}
