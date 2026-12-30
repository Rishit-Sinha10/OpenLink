"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { ProviderIcon } from "@/component/dashboard/provider-mark";
import {
  formatDateTime,
  providerLabel,
  statusLabel,
  statusTextClass,
} from "@/component/usage-format";
import {
  fetchWithSession,
  type RequestListResponse,
  type RequestRecord,
  type UsageSummary,
} from "@/lib/api";

const LIMIT = 50;

export default function ErrorsPage() {
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [response, summaryResponse] = await Promise.all([
          fetchWithSession(`/api/requests?failed=true&limit=${LIMIT}`),
          fetchWithSession("/api/usage/summary"),
        ]);
        if (!response.ok || !summaryResponse.ok) {
          throw new Error("Unable to load error events.");
        }
        const body = (await response.json()) as RequestListResponse;
        const summaryBody = (await summaryResponse.json()) as UsageSummary;
        if (active) {
          setRequests(body.requests);
          setTotal(body.total);
          setSummary(summaryBody);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load error events.",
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

  const statusCount = (predicate: (status: number) => boolean) =>
    (summary?.byStatus ?? [])
      .filter((entry) => predicate(entry.status))
      .reduce((sum, entry) => sum + entry.requests, 0);

  const rateLimited = statusCount((status) => status === 429);
  const serverErrors = statusCount((status) => status >= 500);
  const validationErrors = statusCount((status) => status === 400);

  const cards = [
    { label: "Failed requests", value: total.toLocaleString() },
    { label: "Rate limited", value: rateLimited.toLocaleString() },
    { label: "Server errors", value: serverErrors.toLocaleString() },
    { label: "Validation errors", value: validationErrors.toLocaleString() },
  ];

  return (
    <>
      <PageHeader
        path="/dashboard/errors"
        title="Errors"
        description="Failed requests recorded in the gateway ledger."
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

      <div className="mt-8 overflow-hidden rounded border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Time</th>
                <th className="px-3 py-2 font-medium">Request ID</th>
                <th className="px-3 py-2 font-medium">Provider</th>
                <th className="px-3 py-2 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Error</th>
                <th className="px-3 py-2 text-right font-medium">Latency</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12.5px]">
              {requests.map((request) => (
                <tr
                  key={request.requestId}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-3 py-2.5">
                    <span
                      className={`flex items-center gap-1.5 ${statusTextClass(
                        request.status,
                      )}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: "currentColor" }}
                        aria-hidden
                      />
                      {request.status} {statusLabel(request.status)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted tabular-nums">
                    {formatDateTime(request.createdAt)}
                  </td>
                  <td
                    className="max-w-[220px] truncate px-3 py-2.5 text-subtle"
                    title={request.requestId}
                  >
                    {request.requestId}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <ProviderIcon
                        provider={request.provider}
                        className="size-3.5 text-forest"
                      />
                      {providerLabel(request.provider)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted">
                    {request.model ?? "\u2014"}
                  </td>
                  <td className="px-3 py-2.5 text-danger">
                    {request.errorCode ?? "\u2014"}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {request.latencyMs}
                    <span className="text-faint">ms</span>
                  </td>
                </tr>
              ))}
              {!loading && requests.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-12 text-center text-[12.5px] text-subtle"
                  >
                    No failed requests recorded. Errors and limit rejections
                    will appear here.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-12 text-center text-[12.5px] text-subtle"
                  >
                    Loading error events...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-line px-3 py-2.5 font-mono text-[11px] text-subtle">
          Showing latest {requests.length} of {total} failures
        </div>
      </div>
    </>
  );
}
