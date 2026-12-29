"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronDown,
  Plus,
  RefreshCw,
} from "lucide-react";
import { PageHeader } from "./page-header";
import { SystemStatus } from "./system-status";
import { MetricCards } from "./metric-cards";
import { ActivityChart } from "./activity-chart";
import { ProviderHealth } from "./provider-health";
import { RequestsTable } from "./requests-table";
import { RequestDrawer } from "./request-drawer";
import { Onboarding } from "./onboarding";
import { PERIODS } from "./usage-format";
import { buttonClass } from "./dashboard/ui";
import { cn } from "@/app/docs/utils";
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

  // `/api/requests` is not range-filtered, so an empty ledger across all-time
  // requests means this account has not sent a gateway request yet.
  const showOnboarding =
    !loading &&
    !error &&
    dataPeriod !== null &&
    requests.length === 0 &&
    summary.totalRequests === 0;

  return (
    <>
      <PageHeader
        path="/dashboard"
        title="Overview"
        description="Monitor API activity, provider usage, and recent requests."
      >
        <label className="relative">
          <span className="sr-only">Time range</span>
          <CalendarDays
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.75}
            aria-hidden
          />
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as UsageRange)}
            className="h-9 appearance-none rounded-lg border border-line-strong bg-surface pr-8 pl-8 text-[13px] font-medium text-ink transition-colors outline-none hover:bg-paper-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            {PERIODS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.selectLabel}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-subtle"
            strokeWidth={1.75}
            aria-hidden
          />
        </label>

        <button
          type="button"
          onClick={() => setReloadToken((value) => value + 1)}
          className={buttonClass({ variant: "secondary" })}
        >
          <RefreshCw
            className={cn("size-3.5", loading && "motion-safe:animate-spin")}
            strokeWidth={1.75}
            aria-hidden
          />
          Refresh
        </button>

        <Link
          href="/dashboard/api-keys"
          className={buttonClass({ variant: "primary" })}
        >
          <Plus className="size-4" strokeWidth={2} aria-hidden />
          Create API key
        </Link>
      </PageHeader>

      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/25 bg-danger/5 px-4 py-3"
        >
          <p className="text-[13px] text-danger">{error}</p>
          <button
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
            className={buttonClass({ variant: "danger", size: "sm" })}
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

      {showOnboarding ? (
        <Onboarding />
      ) : (
        <>
          <MetricCards summary={visibleSummary} period={period} loading={loading} />

          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,13fr)_minmax(0,7fr)]">
            <ActivityChart data={chartData} period={period} loading={loading} />
            <ProviderHealth
              providers={visibleSummary.byProvider}
              period={period}
              loading={loading}
            />
          </div>

          <RequestsTable
            requests={visibleRequests}
            loading={loading}
            onSelect={setSelected}
          />
        </>
      )}

      <RequestDrawer row={selected} onClose={() => setSelected(null)} />
    </>
  );
}
