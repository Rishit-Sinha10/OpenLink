"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { SectionTitle } from "@/component/section-title";
import { ProviderIcon } from "@/component/dashboard/provider-mark";
import { providerLabel } from "@/component/usage-format";
import { fetchWithSession, type UsageSummary } from "@/lib/api";

const EMPTY_SUMMARY: UsageSummary = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  averageLatencyMs: 0,
  totalTokens: 0,
  byProvider: [],
  byStatus: [],
};

function statusClass(status: number) {
  if (status < 400) {
    return "text-ok";
  }
  if (status === 429) {
    return "text-warn";
  }
  return "text-danger";
}

export default function UsagePage() {
  const [summary, setSummary] = useState<UsageSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const response = await fetchWithSession("/api/usage/summary");
        if (!response.ok) {
          throw new Error("Unable to load usage.");
        }
        const body = (await response.json()) as UsageSummary;
        if (active) {
          setSummary(body);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load usage.",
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
  }, [reloadToken]);

  const successRate =
    summary.totalRequests === 0
      ? 0
      : (summary.successfulRequests / summary.totalRequests) * 100;

  const cards = [
    { label: "Total requests", value: summary.totalRequests.toLocaleString() },
    { label: "Success rate", value: `${successRate.toFixed(1)}%` },
    {
      label: "Avg latency",
      value: `${summary.averageLatencyMs.toLocaleString()}ms`,
    },
    { label: "Total tokens", value: summary.totalTokens.toLocaleString() },
  ];

  return (
    <>
      <PageHeader
        path="/dashboard/usage"
        title="Usage"
        description="Volume, latency, and failures recorded across providers."
      >
        <button
          type="button"
          onClick={() => setReloadToken((value) => value + 1)}
          className="inline-flex h-8 items-center gap-1.5 rounded border border-line bg-surface px-2.5 text-[12px] transition-colors hover:border-line-strong"
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
          Refresh
        </button>
      </PageHeader>

      {error && (
        <p className="mb-4 rounded border border-danger/30 bg-danger/10 px-3 py-2 text-[12.5px] text-danger">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded border border-line bg-surface p-4"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
              {card.label}
            </p>
            <p className="mt-2.5 font-mono text-2xl font-medium leading-none tabular-nums md:text-[28px]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <SectionTitle
          title="By provider"
          subtitle="Requests, errors, latency, and tokens grouped by provider."
        />
        <div className="overflow-hidden rounded border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                  <th className="px-3 py-2 font-medium">Provider</th>
                  <th className="px-3 py-2 text-right font-medium">Requests</th>
                  <th className="px-3 py-2 text-right font-medium">Errors</th>
                  <th className="px-3 py-2 text-right font-medium">
                    Avg latency
                  </th>
                  <th className="px-3 py-2 text-right font-medium">Tokens</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[12.5px]">
                {summary.byProvider.map((provider) => (
                  <tr
                    key={provider.provider}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <ProviderIcon
                          provider={provider.provider}
                          className="size-3.5 text-forest"
                        />
                        {providerLabel(provider.provider)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {provider.requests}
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right tabular-nums ${
                        provider.errors > 0 ? "text-danger" : "text-muted"
                      }`}
                    >
                      {provider.errors}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">
                      {provider.averageLatencyMs}ms
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">
                      {provider.totalTokens.toLocaleString()}
                    </td>
                  </tr>
                ))}
                {!loading && summary.byProvider.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-10 text-center text-[12.5px] text-subtle"
                    >
                      No usage yet. Authenticated gateway requests will appear
                      here.
                    </td>
                  </tr>
                )}
                {loading && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-3 py-10 text-center text-[12.5px] text-subtle"
                    >
                      Loading usage...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <SectionTitle
          title="By status"
          subtitle="HTTP status distribution across recorded gateway requests."
        />
        <div className="rounded border border-line bg-surface p-4">
          {summary.byStatus.length === 0 ? (
            <p className="font-mono text-[12px] text-subtle">
              No status data yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {summary.byStatus.map((entry) => (
                <span
                  key={entry.status}
                  className={`inline-flex items-center gap-2 rounded border border-line bg-background px-2.5 py-1.5 font-mono text-[12px] ${statusClass(
                    entry.status,
                  )}`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: "currentColor" }}
                    aria-hidden
                  />
                  {entry.status}
                  <span className="text-muted">{entry.requests}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
