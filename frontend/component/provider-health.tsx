import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { UsageByProvider, UsageRange } from "@/lib/api";
import { periodLabel, providerLabel } from "./usage-format";
import { SectionTitle } from "./section-title";

function successRate(provider: UsageByProvider): number {
  if (provider.requests === 0) return 0;
  return ((provider.requests - provider.errors) / provider.requests) * 100;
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
  return (
    <section className="mt-8" aria-busy={loading}>
      <SectionTitle
        title="Provider Health"
        subtitle={`Observed request outcomes in the ${periodLabel(period).toLowerCase()} period. This is not a live upstream health check.`}
      />

      {loading && providers.length === 0 ? (
        <div
          className="border border-line bg-surface px-4 py-8 text-center font-mono text-[11px] text-subtle"
          role="status"
        >
          Loading provider activity…
        </div>
      ) : providers.length === 0 ? (
        <div className="border border-line bg-surface px-4 py-8 text-center">
          <p className="text-[13px] font-medium text-foreground">
            No provider requests in this period
          </p>
          <p className="mt-1 text-[12px] text-subtle">
            Send a gateway request to see observed usage and outcomes here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {providers.map((provider) => {
            const success = successRate(provider);
            const hasErrors = provider.errors > 0;
            const outcome = hasErrors
              ? "Errors recorded"
              : "No errors recorded";
            const outcomeClass = hasErrors ? "text-danger" : "text-ok";

            return (
              <article
                key={provider.provider}
                className="min-w-0 border border-line bg-surface p-4 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center bg-foreground font-mono text-[13px] font-medium text-background"
                    aria-hidden="true"
                  >
                    {providerLabel(provider.provider).charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-semibold tracking-[-0.015em]">
                      {providerLabel(provider.provider)}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] text-subtle">
                      {provider.requests.toLocaleString()} requests observed
                    </p>
                  </div>
                  <span
                    className={`ml-auto flex shrink-0 items-center gap-1.5 pt-1 font-mono text-[10px] ${outcomeClass}`}
                  >
                    <span
                      className="size-1.5 rounded-full bg-current"
                      aria-hidden="true"
                    />
                    {outcome}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-4 sm:grid-cols-4">
                  <div className="min-w-0">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">
                      Requests
                    </dt>
                    <dd className="mt-1.5 truncate font-mono text-[14px] font-medium tabular-nums">
                      {provider.requests.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">
                      Avg latency
                    </dt>
                    <dd className="mt-1.5 truncate font-mono text-[14px] font-medium tabular-nums">
                      {provider.averageLatencyMs.toLocaleString()}
                      <span className="ml-0.5 text-[10px] font-normal text-subtle">
                        ms
                      </span>
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">
                      Errors
                    </dt>
                    <dd
                      className={`mt-1.5 truncate font-mono text-[14px] font-medium tabular-nums ${
                        hasErrors ? "text-danger" : "text-foreground"
                      }`}
                    >
                      {provider.errors.toLocaleString()}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.1em] text-subtle">
                      Success rate
                    </dt>
                    <dd
                      className={`mt-1.5 truncate font-mono text-[14px] font-medium tabular-nums ${
                        hasErrors ? "text-danger" : "text-foreground"
                      }`}
                    >
                      {success.toFixed(1)}%
                    </dd>
                  </div>
                </dl>

                {usageHref ? (
                  <Link
                    href={usageHref}
                    className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] font-medium text-subtle transition-colors hover:text-foreground"
                  >
                    View usage details
                    <ArrowRight
                      className="size-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
