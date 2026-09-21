import { TrendingDown, TrendingUp } from "lucide-react";
import { CARD_METRICS } from "./data";

export function MetricCards() {
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {CARD_METRICS.map((metric) => (
        <div key={metric.label} className="rounded border border-line bg-surface p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-faint">
            {metric.label}
          </p>
          <p className="mt-2.5 font-mono text-2xl font-medium leading-none tabular-nums md:text-[28px]">
            {metric.value}
            {metric.unit && (
              <span className="ml-0.5 text-sm text-subtle">{metric.unit}</span>
            )}
          </p>
          <p
            className={`mt-2.5 flex items-center gap-1 font-mono text-[11px] ${
              metric.good ? "text-ok" : "text-danger"
            }`}
          >
            {metric.good ? (
              <TrendingUp className="h-3 w-3" strokeWidth={2} />
            ) : (
              <TrendingDown className="h-3 w-3" strokeWidth={2} />
            )}
            {metric.delta}
            <span className="text-faint">vs prev period</span>
          </p>
        </div>
      ))}
    </div>
  );
}