import { REQUESTS, statusLabel } from "./data";
import type { RequestRow } from "./data";
import { SectionTitle } from "./section-title";

const STATUS_STYLE: Record<number, string> = {
  200: "bg-ok text-ok",
  429: "bg-warn text-warn",
  500: "bg-danger text-danger",
};

export function RequestsTable({
  onSelect,
}: {
  onSelect: (row: RequestRow) => void;
}) {
  return (
    <section className="mt-8">
      <SectionTitle
        title="Recent Requests"
        subtitle="Latest requests proxied through the gateway."
        href="/requests"
        linkLabel="View all"
      />
      <div className="overflow-hidden rounded border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-line bg-background font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Timestamp</th>
                <th className="px-3 py-2 font-medium">Provider</th>
                <th className="px-3 py-2 font-medium">Model</th>
                <th className="px-3 py-2 font-medium">Endpoint</th>
                <th className="px-3 py-2 text-right font-medium">Latency</th>
                <th className="px-3 py-2 text-right font-medium">Tokens</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12.5px]">
              {REQUESTS.map((row) => {
                const statusClass =
                  STATUS_STYLE[row.status] ?? "bg-subtle text-subtle";
                return (
                  <tr
                    key={row.id}
                    className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-background focus-visible:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
                    onClick={() => onSelect(row)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect(row);
                      }
                    }}
                    tabIndex={0}
                    aria-label={`Request ${row.id}, status ${row.status}, ${row.provider} ${row.model}`}
                  >
                    <td className="px-3 py-2.5">
                      <span className={`flex items-center gap-1.5 ${statusClass}`}>
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: "currentColor" }}
                          aria-hidden
                        />
                        {row.status} {statusLabel(row.status)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-muted tabular-nums">
                      {row.timestamp}
                    </td>
                    <td className="px-3 py-2.5">{row.provider}</td>
                    <td className="px-3 py-2.5 text-muted">{row.model}</td>
                    <td className="px-3 py-2.5 text-subtle">{row.endpoint}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {row.latency}
                      <span className="text-faint">ms</span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-muted">
                      {row.tokens}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}