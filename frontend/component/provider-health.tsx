import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { UsageByProvider } from "@/lib/api";
import { providerLabel, statusTextClass } from "./usage-format";
import { SectionTitle } from "./section-title";

function successRate(provider: UsageByProvider): number {
  if (provider.requests === 0) return 100;
  return ((provider.requests - provider.errors) / provider.requests) * 100;
}

export function ProviderHealth({
  providers,
}: {
  providers: UsageByProvider[];
}) {
  return (
    <section className="mt-8">
      <SectionTitle
        title="Provider Health"
        subtitle="Status and throughput per connected provider."
      />
      {providers.length === 0 ? (
        <div className="rounded border border-line bg-surface px-4 py-10 text-center font-mono text-[12px] text-subtle">
          No provider traffic yet. Send a request through the playground to
          populate provider health.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {providers.map((provider) => {
            const success = successRate(provider);
            const status =
              provider.errors === 0
                ? "Healthy"
                : success >= 95
                  ? "Degraded"
                  : "Issues";
            const statusClass =
              provider.errors === 0
                ? "text-ok"
                : success >= 95
                  ? "text-warn"
                  : "text-danger";

            return (
              <article
                key={provider.provider}
                className="rounded border border-line bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-foreground font-mono text-sm font-medium text-background"
                    aria-hidden
                  >
                    {providerLabel(provider.provider).charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">
                      {providerLabel(provider.provider)}
                    </p>
                    <p className="truncate font-mono text-[11px] text-subtle">
                      {provider.requests.toLocaleString()} requests
                    </p>
                  </div>
                  <span
                    className={`ml-auto flex items-center gap-1.5 font-mono text-[11px] ${statusClass}`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: "currentColor" }}
                      aria-hidden
                    />
                    {status}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-3 gap-2 border-y border-line py-3">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                      Latency
                    </dt>
                    <dd className="mt-1 font-mono text-[12px] font-medium tabular-nums">
                      {provider.averageLatencyMs.toLocaleString()} ms
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                      Errors
                    </dt>
                    <dd
                      className={`mt-1 font-mono text-[12px] font-medium tabular-nums ${statusTextClass(
                        provider.errors > 0 ? 500 : 200,
                      )}`}
                    >
                      {provider.errors.toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-faint">
                      Success
                    </dt>
                    <dd
                      className={`mt-1 font-mono text-[12px] font-medium tabular-nums ${statusClass}`}
                    >
                      {success.toFixed(1)}%
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-foreground"
                    style={{ width: `${Math.max(success, 2)}%` }}
                    aria-hidden
                  />
                </div>

                <Link
                  href="/dashboard/usage"
                  className="mt-4 flex items-center justify-center gap-1.5 rounded border border-line py-1.5 text-[12px] font-medium text-muted transition-colors hover:bg-neutral-100 hover:text-foreground"
                >
                  View usage
                  <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
