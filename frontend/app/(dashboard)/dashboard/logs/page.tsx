"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "@/component/page-header";
import { ProviderIcon } from "@/component/dashboard/provider-mark";
import {
  formatDateTime,
  providerLabel,
  statusTextClass,
} from "@/component/usage-format";
import {
  fetchWithSession,
  type RequestListResponse,
  type RequestRecord,
} from "@/lib/api";

const LIMIT = 100;

function eventFor(request: RequestRecord): string {
  if (request.errorCode === "RATE_LIMITED") return "rate_limit_rejected";
  if (request.errorCode === "QUOTA_EXCEEDED") return "quota_exceeded";
  if (request.status === 400) return "validation_failed";
  if (request.status >= 500) return "provider_failure";
  return "request_failed";
}

export default function LogsPage() {
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const response = await fetchWithSession(
          `/api/requests?failed=true&limit=${LIMIT}`,
        );
        if (!response.ok) {
          throw new Error("Unable to load gateway logs.");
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
              : "Unable to load gateway logs.",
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

  return (
    <>
      <PageHeader
        path="/dashboard/logs"
        title="Logs"
        description="Gateway failure events recorded in the ledger."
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

      <p className="mb-4 font-mono text-[11px] text-subtle">
        Streaming failed gateway events. Successful requests are available on
        the Requests page.
      </p>

      <div className="overflow-hidden rounded border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line bg-background px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
          <span>Event stream</span>
          <span>
            {loading ? "loading" : `${requests.length} of ${total} events`}
          </span>
        </div>
        <ul className="divide-y divide-line">
          {requests.map((request) => {
            const event = eventFor(request);
            return (
              <li
                key={request.requestId}
                className="grid gap-1 px-3 py-2.5 font-mono text-[12px] md:grid-cols-[180px_190px_1fr_110px] md:items-center md:gap-3"
              >
                <span className="text-faint tabular-nums">
                  {formatDateTime(request.createdAt)}
                </span>
                <span
                  className={`font-medium ${statusTextClass(request.status)}`}
                >
                  {event}
                </span>
                <span className="min-w-0 text-muted">
                  <span className="inline-flex items-center gap-1.5 align-bottom text-foreground">
                    <ProviderIcon
                      provider={request.provider}
                      className="size-3.5 text-forest"
                    />
                    {providerLabel(request.provider)}
                  </span>
                  <span className="text-faint"> / </span>
                  {request.model ?? "unknown model"}
                  <span className="text-faint"> / </span>
                  <span
                    className="inline-block max-w-[220px] truncate align-bottom text-subtle"
                    title={request.requestId}
                  >
                    {request.requestId}
                  </span>
                </span>
                <span className="text-right tabular-nums text-subtle">
                  {request.status} / {request.latencyMs}ms
                </span>
              </li>
            );
          })}
          {!loading && requests.length === 0 && (
            <li className="px-3 py-12 text-center font-mono text-[12px] text-subtle">
              No failure events recorded. Rate limits, quota rejections, and
              provider errors will stream here.
            </li>
          )}
          {loading && (
            <li className="px-3 py-12 text-center font-mono text-[12px] text-subtle">
              Loading gateway events...
            </li>
          )}
        </ul>
      </div>
    </>
  );
}
