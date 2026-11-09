import type { UsageRange, UsageSummary } from "@/lib/api";
import { periodLabel } from "./usage-format";

export function SystemStatus({
  summary,
  period,
  error,
}: {
  summary: UsageSummary;
  period: UsageRange;
  error: string | null;
}) {
  const successRate =
    summary.totalRequests === 0
      ? 0
      : (summary.successfulRequests / summary.totalRequests) * 100;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-l-2 border-foreground pl-3 font-mono text-[11px] text-muted">
      <span className="font-medium text-foreground">OPENLINK GATEWAY v0.4.1</span>
      <span aria-hidden className="text-faint">
        |
      </span>
      <span className="flex items-center gap-1.5">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            error ? "bg-danger" : "bg-ok"
          }`}
          aria-hidden
        />
        {error ? "ledger unavailable" : "ledger connected"}
      </span>
      <span aria-hidden className="text-faint">
        |
      </span>
      <span>
        {summary.byProvider.length} provider
        {summary.byProvider.length === 1 ? "" : "s"} tracked
      </span>
      <span aria-hidden className="text-faint">
        |
      </span>
      <span>
        {summary.totalRequests.toLocaleString()} requests in{" "}
        {periodLabel(period).toLowerCase()}
      </span>
      <span aria-hidden className="text-faint">
        |
      </span>
      <span className={successRate >= 99 || summary.totalRequests === 0 ? "text-ok" : "text-warn"}>
        {summary.totalRequests === 0 ? "no traffic" : `${successRate.toFixed(1)}% success`}
      </span>
    </div>
  );
}
