"use client";

import { useEffect, useState } from "react";
import { ChevronDown, RefreshCw } from "lucide-react";
import { PageHeader } from "./page-header";
import { SystemStatus } from "./system-status";
import { MetricCards } from "./metric-cards";
import { ActivityChart } from "./activity-chart";
import { ProviderHealth } from "./provider-health";
import { RequestsTable } from "./requests-table";
import { RequestDrawer } from "./request-drawer";
import { PERIODS } from "./usage-format";
import {
  fetchWithSession,
  type RequestListResponse,
  type RequestRecord,
  type UsageRange,
  type UsageSummary,
  type UsageTimeseries,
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

function emptySeries(range: UsageRange): UsageTimeseries {
  return { range, bucketMs: 0, points: [] };
}

export function Overview() {
  const [period, setPeriod] = useState<UsageRange>("24h");
  const [summary, setSummary] = useState<UsageSummary>(EMPTY_SUMMARY);
  const [series, setSeries] = useState<UsageTimeseries>(emptySeries("24h"));
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [dataPeriod, setDataPeriod] = useState<UsageRange | null>(null);
  const [selected, setSelected] = useState<RequestRecord | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [summaryResponse, seriesResponse, requestsResponse] =
          await Promise.all([
            fetchWithSession(`/api/usage/summary?range=${period}`),
            fetchWithSession(`/api/usage/timeseries?range=${period}`),
            fetchWithSession("/api/requests?limit=8"),
          ]);
        if (
          !summaryResponse.ok ||
          !seriesResponse.ok ||
          !requestsResponse.ok
        ) {
          throw new Error("Unable to load dashboard data.");
        }
        const [summaryBody, seriesBody, requestsBody] = (await Promise.all([
          summaryResponse.json(),
          seriesResponse.json(),
          requestsResponse.json(),
        ])) as [UsageSummary, UsageTimeseries, RequestListResponse];
        if (active) {
          setSummary(summaryBody);
          setSeries(seriesBody);
          setRequests(requestsBody.requests);
          setDataPeriod(period);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load dashboard data.",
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
  }, [period, reloadToken]);

  const hasCurrentPeriodData = dataPeriod === period;
  const visibleSummary = hasCurrentPeriodData ? summary : EMPTY_SUMMARY;
  const chartData = hasCurrentPeriodData ? series : emptySeries(period);
  const visibleRequests = hasCurrentPeriodData ? requests : [];

  return (
    <>
      <PageHeader
        path="/dashboard"
        title="Overview"
        description="Monitor your OpenLink API activity, providers, and system health."
      >
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Time range</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as UsageRange)}
              className="appearance-none rounded border border-line bg-surface py-1.5 pr-8 pl-2.5 font-mono text-[12px] outline-none transition-colors hover:border-line-strong"
            >
              {PERIODS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.selectLabel}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-subtle"
              aria-hidden
            />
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
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-danger/30 bg-danger/5 px-4 py-3"
        >
          <p className="text-[13px] text-danger">{error}</p>
          <button
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
            className="shrink-0 border border-danger/30 px-3 py-1.5 text-[12px] font-medium text-danger transition-colors hover:bg-danger/5"
          >
            Try again
          </button>
        </div>
      )}

      <SystemStatus
        summary={visibleSummary}
        period={period}
        error={error}
        loading={loading}
      />
      <MetricCards summary={visibleSummary} period={period} loading={loading} />
      <div className="mt-5">
        <ActivityChart
          data={chartData}
          period={period}
          onPeriodChange={setPeriod}
          loading={loading}
        />
      </div>
      <ProviderHealth
        providers={visibleSummary.byProvider}
        period={period}
        loading={loading}
      />
      <RequestsTable
        requests={visibleRequests}
        loading={loading}
        onSelect={setSelected}
      />
      <RequestDrawer row={selected} onClose={() => setSelected(null)} />
    </>
  );
}
