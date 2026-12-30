"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { ProviderIcon } from "@/component/dashboard/provider-mark";
import { providerLabel } from "@/component/usage-format";
import {
  fetchWithSession,
  type RequestListResponse,
  type RequestRecord,
} from "@/lib/api";

const LIMIT = 25;

function statusClass(status: number) {
  if (status < 400) {
    return "text-ok";
  }
  if (status === 429) {
    return "text-warn";
  }
  return "text-danger";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const response = await fetchWithSession(
          `/api/requests?limit=${LIMIT}&offset=${offset}`,
        );
        if (!response.ok) {
          throw new Error("Unable to load requests.");
        }
        const body = (await response.json()) as RequestListResponse;
        if (active) {
          setRequests(body.requests);
          setTotal(body.total);
          setError(null);
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load requests.",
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
  }, [offset, reloadToken]);

  const hasPrevious = offset > 0;
  const hasNext = offset + LIMIT < total;
  const rangeStart = total === 0 ? 0 : offset + 1;
  const rangeEnd = Math.min(offset + LIMIT, total);

  return (
    <>
      <PageHeader
        path="/dashboard/requests"
        title="Requests"
        description="Every request proxied through the OpenLink gateway."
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

      <div className="overflow-hidden rounded border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Time</th>
                <th className="px-3 py-2 font-medium">Request ID</th>
                <th className="px-3 py-2 font-medium">Provider</th>
                <th className="px-3 py-2 font-medium">Model</th>
                <th className="px-3 py-2 text-right font-medium">Latency</th>
                <th className="px-3 py-2 font-medium">Error</th>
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
                      className={`flex items-center gap-1.5 ${statusClass(
                        request.status,
                      )}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: "currentColor" }}
                        aria-hidden
                      />
                      {request.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted tabular-nums">
                    {formatDate(request.createdAt)}
                  </td>
                  <td
                    className="max-w-[200px] truncate px-3 py-2.5 text-subtle"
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
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {request.latencyMs}
                    <span className="text-faint">ms</span>
                  </td>
                  <td className="px-3 py-2.5 text-danger">
                    {request.errorCode ?? "\u2014"}
                  </td>
                </tr>
              ))}
              {!loading && requests.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-12 text-center text-[12.5px] text-subtle"
                  >
                    No requests recorded yet. Send an authenticated request to
                    `/api/v1/generate` to populate the ledger.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-12 text-center text-[12.5px] text-subtle"
                  >
                    Loading requests...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 py-2.5 font-mono text-[11px] text-subtle">
          <span>
            Showing {rangeStart}-{rangeEnd} of {total}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!hasPrevious || loading}
              onClick={() => setOffset((value) => Math.max(0, value - LIMIT))}
              className="inline-flex h-7 items-center gap-1 rounded border border-line px-2 transition-colors hover:border-line-strong disabled:opacity-40"
            >
              <ChevronLeft className="h-3 w-3" strokeWidth={1.75} />
              Prev
            </button>
            <button
              type="button"
              disabled={!hasNext || loading}
              onClick={() => setOffset((value) => value + LIMIT)}
              className="inline-flex h-7 items-center gap-1 rounded border border-line px-2 transition-colors hover:border-line-strong disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
