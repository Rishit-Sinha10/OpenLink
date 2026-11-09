import type { RequestRecord } from "@/lib/api";
import {
  formatDateTime,
  providerLabel,
  statusLabel,
  statusTextClass,
} from "./usage-format";
import { SectionTitle } from "./section-title";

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
    <section className="mt-8">
      <SectionTitle
        title="Recent Requests"
        subtitle="Latest requests proxied through the gateway."
        href="/dashboard/requests"
        linkLabel="View all"
      />
      <div className="overflow-hidden rounded border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Time</th>
                <th className="px-3 py-2 font-medium">Provider</th>
                <th className="px-3 py-2 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Endpoint</th>
                <th className="px-3 py-2 text-right font-medium">Latency</th>
                <th className="px-3 py-2 text-right font-medium">Tokens</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12.5px]">
              {requests.map((row) => (
                <tr
                  key={row.requestId}
                  className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-background focus-visible:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
                  onClick={() => onSelect(row)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(row);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`Request ${row.requestId}, status ${row.status}, ${row.provider} ${row.model ?? ""}`}
                >
                  <td className="px-3 py-2.5">
                    <span
                      className={`flex items-center gap-1.5 ${statusTextClass(
                        row.status,
                      )}`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: "currentColor" }}
                        aria-hidden
                      />
                      {row.status} {statusLabel(row.status)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-muted tabular-nums">
                    {formatDateTime(row.createdAt)}
                  </td>
                  <td className="px-3 py-2.5">
                    {providerLabel(row.provider)}
                  </td>
                  <td className="px-3 py-2.5 text-muted">
                    {row.model ?? "\u2014"}
                  </td>
                  <td className="px-3 py-2.5 text-subtle">{row.endpoint}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">
                    {row.latencyMs}
                    <span className="text-faint">ms</span>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-muted">
                    {row.totalTokens === null
                      ? "\u2014"
                      : row.totalTokens.toLocaleString()}
                  </td>
                </tr>
              ))}
              {!loading && requests.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-10 text-center text-[12.5px] text-subtle"
                  >
                    No requests recorded yet. Send a request to populate the
                    ledger.
                  </td>
                </tr>
              )}
              {loading && requests.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-3 py-10 text-center text-[12.5px] text-subtle"
                  >
                    Loading requests...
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
