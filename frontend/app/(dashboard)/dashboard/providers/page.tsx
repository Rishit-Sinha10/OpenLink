"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CircleAlert,
  CircleCheck,
  Clock,
  RefreshCw,
  Server,
  TriangleAlert,
} from "lucide-react";
import { PageHeader } from "@/component/page-header";
import {
  fetchWithSession,
  type GatewayConfig,
  type UsageRange,
  type UsageSummary,
} from "@/lib/api";

const EMPTY_SUMMARY: UsageSummary = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  averageLatencyMs: 0,
  totalTokens: 0,
  byProvider: [],
  byStatus: [],
};

const RANGES: { value: UsageRange; label: string }[] = [
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

export default function ProvidersPage() {
  const [config, setConfig] = useState<GatewayConfig | null>(null);
  const [summary, setSummary] = useState<UsageSummary>(EMPTY_SUMMARY);
  const [range, setRange] = useState<UsageRange>("24h");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [configResponse, summaryResponse] = await Promise.all([
          fetchWithSession("/api/gateway/config"),
          fetchWithSession(`/api/usage/summary?range=${range}`),
        ]);
        if (!configResponse.ok || !summaryResponse.ok) {
          throw new Error("Unable to load provider status.");
        }
        const configBody = (await configResponse.json()) as GatewayConfig;
        const summaryBody = (await summaryResponse.json()) as UsageSummary;
        if (active) {
          setConfig(configBody);
          setSummary(summaryBody);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load provider status.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [range, reloadToken]);

  const providers = config?.providers ?? [];
  const configured = providers.filter((provider) => provider.configured).length;
  const configuredTotal = providers.length || 2;
  const successRate =
    summary.totalRequests === 0
      ? null
      : (summary.successfulRequests / summary.totalRequests) * 100;

  const cards = [
    {
      label: "Providers ready",
      value: `${configured}/${configuredTotal}`,
      icon: Server,
    },
    {
      label: "Requests",
      value: summary.totalRequests.toLocaleString(),
      icon: Activity,
    },
    {
      label: "Error rate",
      value:
        successRate === null ? "\u2014" : `${(100 - successRate).toFixed(1)}%`,
      icon: TriangleAlert,
    },
    {
      label: "Avg latency",
      value: `${summary.averageLatencyMs.toLocaleString()}ms`,
      icon: Clock,
    },
  ];

  return (
    <>
      <PageHeader
        path="/dashboard/providers"
        title="Providers"
        description="Providers are configured on the OpenLink gateway. Requests are routed by the provider field and recorded against this account."
      >
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Time range</span>
            <select
              value={range}
              onChange={(event) =>
                setRange(event.target.value as UsageRange)
              }
              className="h-8 rounded border border-line bg-surface px-2.5 font-mono text-[12px] outline-none transition-colors hover:border-line-strong"
            >
              {RANGES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-surface px-2.5 text-[12px] transition-colors hover:border-line-strong"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Refresh
          </button>
        </div>
      </PageHeader>

      {error && (
        <p className="mb-4 rounded border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded border border-line bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  {card.label}
                </p>
                <Icon
                  className="h-3.5 w-3.5 text-faint"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </div>
              <p className="mt-2.5 font-mono text-2xl font-medium leading-none tabular-nums md:text-[28px]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-medium">Configured providers</h2>
            <p className="mt-0.5 text-[12px] text-subtle">
              Credentials and defaults are resolved from the gateway
              environment. Secrets are never exposed to the browser.
            </p>
          </div>
          <Link
            href="/dashboard/playground"
            className="font-mono text-[11.5px] text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Open playground
          </Link>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {loading &&
            providers.length === 0 &&
            Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="h-[220px] animate-pulse rounded border border-line bg-surface"
              />
            ))}

          {providers.map((provider) => {
            const usage = summary.byProvider.find(
              (entry) => entry.provider === provider.id,
            );
            const requests = usage?.requests ?? 0;
            const errors = usage?.errors ?? 0;
            const providerSuccess =
              requests === 0 ? null : ((requests - errors) / requests) * 100;

            return (
              <article
                key={provider.id}
                className="rounded border border-line bg-surface"
              >
                <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded border border-line bg-background font-mono text-[10px] font-semibold uppercase">
                      {provider.id.slice(0, 2)}
                    </span>
                    <div>
                      <h3 className="text-[13px] font-medium">
                        {provider.name}
                      </h3>
                      <p className="font-mono text-[10.5px] text-subtle">
                        {provider.id}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded border border-line px-2 py-1 font-mono text-[10.5px] ${
                      provider.configured ? "text-ok" : "text-warn"
                    }`}
                  >
                    {provider.configured ? (
                      <CircleCheck
                        className="h-3 w-3"
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    ) : (
                      <CircleAlert
                        className="h-3 w-3"
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    )}
                    {provider.configured ? "Configured" : "Missing key"}
                  </span>
                </div>

                <div className="space-y-3 px-4 py-3">
                  <div className="flex items-center justify-between gap-3 font-mono text-[11.5px]">
                    <span className="text-subtle">Model</span>
                    <span className="truncate text-foreground">
                      {provider.model}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 font-mono text-[11.5px]">
                    <span className="text-subtle">Environment</span>
                    <code className="rounded bg-background px-1.5 py-0.5 text-[10.5px]">
                      {provider.envKey}
                    </code>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-line pt-3">
                    <div>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-faint">
                        Requests
                      </p>
                      <p className="mt-1 font-mono text-[13px] tabular-nums">
                        {requests.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-faint">
                        Errors
                      </p>
                      <p
                        className={`mt-1 font-mono text-[13px] tabular-nums ${
                          errors > 0 ? "text-danger" : ""
                        }`}
                      >
                        {errors.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-faint">
                        Avg latency
                      </p>
                      <p className="mt-1 font-mono text-[13px] tabular-nums">
                        {usage?.averageLatencyMs ?? 0}ms
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-subtle">
                      <span>Success</span>
                      <span>
                        {providerSuccess === null
                          ? "No traffic"
                          : `${providerSuccess.toFixed(1)}%`}
                      </span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-background">
                      <div
                        className={`h-full rounded-full ${
                          providerSuccess === null
                            ? "bg-line-strong"
                            : providerSuccess >= 99
                              ? "bg-ok"
                              : providerSuccess >= 95
                                ? "bg-warn"
                                : "bg-danger"
                        }`}
                        style={{
                          width: `${providerSuccess ?? 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {!provider.configured && (
                  <p className="border-t border-line px-4 py-2.5 font-mono text-[10.5px] text-warn">
                    Set {provider.envKey} on the gateway and redeploy to enable
                    this provider.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {config && (
        <section className="mt-8 rounded border border-line bg-surface">
          <div className="border-b border-line px-4 py-3">
            <h2 className="text-[13px] font-medium">Gateway runtime</h2>
            <p className="mt-0.5 text-[12px] text-subtle">
              Read-only configuration reported by the backend.
            </p>
          </div>
          <dl className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Endpoint", value: config.runtime.endpoint },
              {
                label: "Persistence",
                value: config.runtime.persistence,
              },
              {
                label: "Rate limit store",
                value: config.runtime.rateLimitStore,
              },
              {
                label: "Default limits",
                value: `${config.limits.defaultRateLimitPerMinute}/min \u00b7 ${config.limits.defaultDailyRequestQuota}/day`,
              },
            ].map((item) => (
              <div key={item.label} className="bg-surface px-4 py-3">
                <dt className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-faint">
                  {item.label}
                </dt>
                <dd className="mt-1 truncate font-mono text-[12px]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}
