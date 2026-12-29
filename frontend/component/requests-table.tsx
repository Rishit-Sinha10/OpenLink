import type { RequestRecord } from "@/lib/api";
import {
  formatDateTime,
  formatRequestTime,
  providerLabel,
  statusLabel,
  statusTextClass,
} from "./usage-format";
import { SectionTitle } from "./section-title";
import { ProviderIcon } from "./dashboard/provider-mark";
import { cn } from "@/app/docs/utils";

const HEAD_CLASS =
  "px-4 py-2.5 font-medium whitespace-nowrap first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";

export function RequestsTable({
  requests,
  loading,
  onSelect,
}: {
  requests: RequestRecord[];
  loading: boolean;
  onSelect: (row: RequestRecord) => void;
}) {
  return (
    <section className="mt-5 sm:mt-6" aria-busy={loading}>
      <SectionTitle
        title="Recent Requests"
        subtitle="Latest requests proxied through the gateway."
        href="/dashboard/requests"
        linkLabel="View all"
      />
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table
            className="w-full min-w-[880px] border-collapse text-left"
            aria-label="Recent requests"
          >
            <thead>
              <tr className="border-b border-line bg-background/60 font-mono text-[10px] tracking-[0.12em] text-ink-subtle uppercase">
                <th scope="col" className={HEAD_CLASS}>
                  Status
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  Time
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  Provider
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  Model
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  Endpoint
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "text-right")}>
                  Latency
                </th>
                <th scope="col" className={cn(HEAD_CLASS, "text-right")}>
                  Tokens
                </th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12px]">
              {requests.map((row) => (
                <tr
                  key={row.requestId}
                  className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-paper-soft/50 focus-visible:bg-paper-soft/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
                  onClick={() => onSelect(row)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(row);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`Request ${row.requestId}, status ${row.status}, ${row.provider} ${row.model ?? ""}`}
                >
                  <td className="px-4 py-3 whitespace-nowrap sm:pl-5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 font-medium",
                        statusTextClass(row.status),
                      )}
                    >
                      <span
                        className="size-1.5 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">{row.status}</span>
                      <span className="font-normal">
                        {statusLabel(row.status)}
                      </span>
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 whitespace-nowrap text-ink-muted tabular-nums"
                    title={formatDateTime(row.createdAt)}
                  >
                    {formatRequestTime(row.createdAt)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <ProviderIcon
                        provider={row.provider}
                        className="size-3.5 text-[#28594d]"
                      />
                      {providerLabel(row.provider)}
                    </span>
                  </td>
                  <td
                    className="max-w-[190px] truncate px-4 py-3 text-ink-muted"
                    title={row.model ?? undefined}
                  >
                    {row.model ?? "—"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-subtle">
                    {row.endpoint}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap text-ink tabular-nums">
                    {row.latencyMs.toLocaleString()}
                    <span className="ml-0.5 text-ink-subtle">ms</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap text-ink-muted tabular-nums sm:pr-5">
                    {row.totalTokens === null
                      ? "—"
                      : row.totalTokens.toLocaleString()}
                  </td>
                </tr>
              ))}

              {!loading && requests.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center sm:py-12">
                    <p className="font-sans text-[13px] font-medium text-ink">
                      No requests recorded yet
                    </p>
                    <p className="mt-1 font-sans text-[12px] text-ink-muted">
                      Send a request through the gateway to populate the ledger.
                    </p>
                  </td>
                </tr>
              )}

              {loading && requests.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-[12px] text-ink-muted sm:py-12"
                    role="status"
                  >
                    Loading requests…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
