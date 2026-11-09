"use client";

import { useMemo, useRef, useState } from "react";
import type { UsageRange, UsageTimeseries } from "@/lib/api";
import { METRICS, PERIODS, formatBucketLabel } from "./usage-format";
import type { MetricKey } from "./usage-format";

const METRIC_ORDER: MetricKey[] = ["requests", "latency", "errors", "tokens"];

function niceMax(v: number) {
  if (v <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  const factor = v / mag;
  const step = factor <= 1 ? 1 : factor <= 2 ? 2 : factor <= 5 ? 5 : 10;
  return step * mag;
}

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function valueFor(metric: MetricKey, point: UsageTimeseries["points"][number]) {
  if (metric === "latency") return point.averageLatencyMs;
  if (metric === "errors") return point.errors;
  if (metric === "tokens") return point.totalTokens;
  return point.requests;
}

export function ActivityChart({
  data,
  period,
  onPeriodChange,
  loading,
}: {
  data: UsageTimeseries;
  period: UsageRange;
  onPeriodChange: (period: UsageRange) => void;
  loading: boolean;
}) {
  const [metric, setMetric] = useState<MetricKey>("requests");
  const [hover, setHover] = useState<number | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);

  const cfg = METRICS[metric];
  const series = useMemo(
    () => data.points.map((point) => valueFor(metric, point)),
    [data, metric],
  );
  const labels = useMemo(
    () =>
      data.points.map((point) =>
        formatBucketLabel(point.bucketStart, data.range),
      ),
    [data],
  );
  const n = series.length;

  const maxVal = useMemo(
    () => niceMax(series.reduce((max, value) => Math.max(max, value), 0)),
    [series],
  );

  const pts = useMemo(() => {
    return series.map((v, i) => ({
      x: (i / Math.max(n - 1, 1)) * 100,
      y: 4 + (1 - v / maxVal) * 88,
    }));
  }, [series, maxVal, n]);

  const line = useMemo(() => smoothPath(pts), [pts]);
  const area = useMemo(
    () => (line ? `${line} L 100 100 L 0 100 Z` : ""),
    [line],
  );

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => maxVal * f);
  const gridY = (f: number) => 4 + f * 88;

  function onMove(e: React.PointerEvent) {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || n === 0) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    const idx = Math.round((pct / 100) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, idx)));
  }

  const hoverPt = hover !== null ? pts[hover] : null;
  const last = series[n - 1] ?? 0;
  const avg =
    n === 0 ? 0 : Math.round(series.reduce((a, b) => a + b, 0) / n);
  const peak = series.reduce((max, value) => Math.max(max, value), 0);

  return (
    <section className="rounded border border-line bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-3.5 md:px-5">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-medium tracking-tight">
            API Activity
            {loading && (
              <span className="font-mono text-[10px] font-normal text-faint">
                refreshing
              </span>
            )}
          </h2>
          <p className="mt-0.5 font-mono text-[11px] text-subtle">
            Requests and latency over the selected period.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-0.5 rounded border border-line bg-background p-0.5"
            role="tablist"
            aria-label="Chart metric"
          >
            {METRIC_ORDER.map((key) => (
              <button
                key={key}
                role="tab"
                aria-selected={metric === key}
                onClick={() => setMetric(key)}
                className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                  metric === key
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {METRICS[key].label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center gap-0.5 rounded border border-line bg-background p-0.5"
            role="tablist"
            aria-label="Time range"
          >
            {PERIODS.map((p) => (
              <button
                key={p.key}
                role="tab"
                aria-selected={period === p.key}
                onClick={() => onPeriodChange(p.key)}
                className={`rounded px-2 py-1 font-mono text-[11px] transition-colors ${
                  period === p.key
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 md:px-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-[11px]">
          <span className="flex items-center gap-2">
            <span className="uppercase tracking-[0.1em] text-faint">Latest</span>
            <span className="font-medium text-foreground tabular-nums">
              {cfg.fmt(last)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="uppercase tracking-[0.1em] text-faint">Avg</span>
            <span className="font-medium text-foreground tabular-nums">
              {cfg.fmt(avg)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="uppercase tracking-[0.1em] text-faint">Peak</span>
            <span
              className={`font-medium tabular-nums ${
                metric === "errors" ? "text-warn" : "text-foreground"
              }`}
            >
              {cfg.fmt(peak)}
            </span>
          </span>
        </div>

        <div className="relative h-56 md:h-64">
          <div className="relative h-full pl-12 pr-1">
            {gridValues.map((val, i) => (
              <div
                key={val}
                className="absolute left-0 w-11 -translate-y-1/2 text-right font-mono text-[10px] text-faint"
                style={{ top: `${gridY(i * 0.25)}%` }}
              >
                {cfg.fmt(val)}
              </div>
            ))}

            <div
              ref={plotRef}
              className="absolute inset-0 cursor-crosshair pl-12"
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={() => setHover(null)}
              role="img"
              aria-label={`${cfg.label} over the selected period, peak ${cfg.fmt(maxVal)}`}
            >
              <div className="absolute inset-0 pl-12" aria-hidden>
                {[0, 0.25, 0.5, 0.75].map((f) => (
                  <div
                    key={f}
                    className="absolute right-0 left-0 border-t border-line"
                    style={{ top: `${gridY(f)}%` }}
                  />
                ))}

                <svg
                  className="absolute inset-0 h-full w-full overflow-visible"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path d={area} fill={cfg.fill} />
                  <path
                    d={line}
                    fill="none"
                    stroke={cfg.color}
                    strokeWidth="0.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {hover !== null && hoverPt && (
                  <>
                    <div
                      className="absolute bottom-0 top-0 w-px bg-line-strong"
                      style={{ left: `${hoverPt.x}%` }}
                    />
                    <div
                      className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow-sm"
                      style={{
                        left: `${hoverPt.x}%`,
                        top: `${hoverPt.y}%`,
                        background: cfg.color,
                      }}
                    />
                    <div
                      className="pointer-events-none absolute z-10 -translate-x-1/2 rounded border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
                      style={{
                        top: `${Math.max(hoverPt.y - 7, 2)}%`,
                        left: `clamp(12%, ${hoverPt.x}%, 88%)`,
                      }}
                    >
                      <span className="text-faint">{labels[hover]}</span>
                      <span className="ml-2 text-foreground">
                        {cfg.fmt(series[hover])}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-1.5 pl-12 pr-1 font-mono text-[10px] text-faint">
            <span>{labels[0] ?? ""}</span>
            <span>{labels[labels.length - 1] ?? ""}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
