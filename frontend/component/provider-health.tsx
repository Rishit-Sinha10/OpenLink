import Link from "next/link";
import { ArrowRight, ChartColumn } from "lucide-react";
import type { UsageByProvider, UsageRange } from "@/lib/api";
import { periodLabel, providerLabel } from "./usage-format";
import { ProviderTile } from "./dashboard/provider-mark";
import { EmptyState } from "./dashboard/empty-state";
import { cn } from "@/app/docs/utils";

function successRate(provider: UsageByProvider): number {
  if (provider.requests === 0) return 0;
  return ((provider.requests - provider.errors) / provider.requests) * 100;
}

function formatShare(share: number, requests: number): string {
  if (requests === 0 || share <= 0) return "0%";
  if (share < 1) return "<1%";
  return `${Math.round(share)}%`;
}

export function ProviderHealth({
  providers,
  period,
  loading = false,
  usageHref = "/dashboard/usage",
}: {
  providers: UsageByProvider[];
  period: UsageRange;
  loading?: boolean;
  usageHref?: string | null;
}) {
  const totalRequests = providers.reduce(
    (sum, provider) => sum + provider.requests,
    0,
  );

  return (
    <section
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface"
      aria-busy={loading}
    >
      <div className="border-b border-line px-4 py-4 sm:px-5">
        <h2 className="text-[14px] font-semibold tracking-[-0.015em] text-ink">
          Provider Usage
        </h2>
        <p className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">
          Request share across providers · {periodLabel(period).toLowerCase()}
        </p>
      </div>

      {loading && providers.length === 0 ? (
        <div
          className="flex flex-1 items-center justify-center px-5 py-10 text-[12px] text-ink-muted"
          role="status"
        >
          Loading provider activity…
        </div>
      ) : providers.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={ChartColumn}
          title="No provider requests in this period"
          description="Provider distribution appears here after your first gateway request."
        />
      ) : (
        <ul className="flex-1 space-y-5 px-4 py-5 sm:px-5">
          {providers.map((provider) => {
            const success = successRate(provider);
            const share =
              totalRequests === 0
                ? 0
                : (provider.requests / totalRequests) * 100;
            const name = providerLabel(provider.provider);
            const hasErrors = provider.errors > 0;

            return (
              <li key={provider.provider} className="min-w-0">
                <div className="flex items-start gap-3">
                  <ProviderTile provider={provider.provider} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="truncate text-[13.5px] font-medium text-ink">
                        {name}
                      </h3>
                      <span className="shrink-0 font-mono text-[12px] font-medium text-ink tabular-nums">
                        {formatShare(share, provider.requests)}
                      </span>
                    </div>

                    <div
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-soft"
                      role="progressbar"
                      aria-label={`${name} share of requests`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(share)}
                    >
                      <div
                        className="h-full rounded-full bg-[#28594d] transition-[width] duration-300"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(share, provider.requests > 0 ? 2 : 0),
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10.5px] text-ink-subtle">
                      <span className="tabular-nums">
                        {provider.requests.toLocaleString()} requests
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            hasErrors ? "bg-danger" : "bg-success",
                          )}
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">
                          {success.toFixed(1)}% success
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {usageHref ? (
        <Link
          href={usageHref}
          className="mt-auto flex shrink-0 items-center justify-between border-t border-line px-4 py-3 text-[12px] font-medium text-ink-muted transition-colors hover:bg-paper-soft/60 hover:text-ink sm:px-5"
        >
          View usage details
          <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}
