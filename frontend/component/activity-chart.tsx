"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type {
  UsageRange,
  UsageTimeseries,
  UsageTimeseriesPoint,
} from "@/lib/api";
import { METRICS, PERIODS, formatBucketLabel } from "./usage-format";
import type { MetricKey } from "./usage-format";

const METRIC_ORDER: MetricKey[] = ["requests", "latency", "errors", "tokens"];
const TICK_COUNT = 5;

function niceMax(value: number) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const factor = value / magnitude;
  const step = factor <= 1 ? 1 : factor <= 2 ? 2 : factor <= 5 ? 5 : 10;
  return step * magnitude;
}

function linePath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  return points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(" ");
}

function valueFor(metric: MetricKey, point: UsageTimeseriesPoint) {
  if (metric === "latency") return point.averageLatencyMs;
  if (metric === "errors") return point.errors;
  if (metric === "tokens") return point.totalTokens;
  return point.requests;
}

function formatTooltipDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatCount(value: number) {
  return value.toLocaleString();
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

  const config = METRICS[metric];
  const points = data.points;
  const values = useMemo(
    () => points.map((point) => valueFor(metric, point)),
    [points, metric],
  );
  const labels = useMemo(
    () => points.map((point) => formatBucketLabel(point.bucketStart, period)),
    [points, period],
  );
  const count = values.length;
  const maxValue = useMemo(
    () => niceMax(values.reduce((max, value) => Math.max(max, value), 0)),
    [values],
  );
  const chartPoints = useMemo(
    () =>
      values.map((value, index) => ({
        x: (index / Math.max(count - 1, 1)) * 100,
        y: 5 + (1 - value / maxValue) * 85,
      })),
    [values, maxValue, count],
  );
  const path = useMemo(() => linePath(chartPoints), [chartPoints]);
  const areaPath = useMemo(
    () => (path ? `${path} L 100 95 L 0 95 Z` : ""),
    [path],
  );
  const tickValues = useMemo(
    () =>
      Array.from(
        { length: TICK_COUNT },
        (_, index) => maxValue * (1 - index / (TICK_COUNT - 1)),
      ),
    [maxValue],
  );
  const tickPositions = useMemo(
    () =>
      Array.from(
        { length: TICK_COUNT },
        (_, index) => 5 + (index / (TICK_COUNT - 1)) * 85,
      ),
    [],
  );
  const xTickIndices = useMemo(() => {
    if (count <= TICK_COUNT) return Array.from({ length: count }, (_, i) => i);
    return Array.from({ length: TICK_COUNT }, (_, i) =>
      Math.round((i * (count - 1)) / (TICK_COUNT - 1)),
    );
  }, [count]);
  const hasActivity = values.some((value) => value > 0);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || count === 0) return;
    const fraction = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );
    setHover(Math.round(fraction * (count - 1)));
  }

  function onPlotKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (count === 0) return;
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    event.preventDefault();
    setHover((current) => {
      if (event.key === "Home") return 0;
      if (event.key === "End") return count - 1;
      const currentIndex = current ?? 0;
      return Math.max(
        0,
        Math.min(
          count - 1,
          currentIndex + (event.key === "ArrowRight" ? 1 : -1),
        ),
      );
    });
  }

  const activeIndex =
    hover !== null && hover >= 0 && hover < count ? hover : null;
  const activePoint =
    activeIndex === null ? null : chartPoints[activeIndex] ?? null;
  const latest = values[count - 1] ?? 0;
  const average =
    count === 0
      ? 0
      : Math.round(values.reduce((sum, value) => sum + value, 0) / count);
  const peak = values.reduce((max, value) => Math.max(max, value), 0);
  const activeBucket = activeIndex === null ? null : points[activeIndex] ?? null;

  return (
    <section className="min-w-0 border border-line bg-surface">
      <div className="flex flex-col gap-4 border-b border-line px-4 py-4 sm:px-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            API Activity
            {loading ? (
              <span className="font-mono text-[10px] font-normal text-subtle">
                Updating
              </span>
            ) : null}
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-subtle">
            Recorded gateway activity by time bucket.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div
            className="inline-flex items-center gap-0.5 border border-line bg-background p-0.5"
            role="group"
            aria-label="Chart metric"
          >
            {METRIC_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={metric === key}
                onClick={() => {
                  setMetric(key);
                  setHover(null);
                }}
                className={`px-2.5 py-1.5 font-mono text-[10px] transition-colors ${
                  metric === key
                    ? "bg-foreground text-background"
                    : "text-subtle hover:text-foreground"
                }`}
              >
                {METRICS[key].label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex items-center gap-0.5 border border-line bg-background p-0.5"
            role="group"
            aria-label="Activity time range"
          >
            {PERIODS.map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={period === option.key}
                onClick={() => onPeriodChange(option.key)}
                className={`px-2.5 py-1.5 font-mono text-[10px] transition-colors ${
                  period === option.key
                    ? "bg-foreground text-background"
                    : "text-subtle hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5 sm:py-5">
        <dl className="mb-5 grid grid-cols-3 gap-3 border-b border-line pb-4 font-mono text-[10px] sm:flex sm:flex-wrap sm:gap-x-8">
          {[
            ["Latest bucket", latest],
            ["Average / bucket", average],
            ["Peak bucket", peak],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="truncate uppercase tracking-[0.08em] text-subtle">
                {label}
              </dt>
              <dd className="mt-1 truncate text-[13px] font-medium tabular-nums text-foreground">
                {loading && count === 0 ? "—" : config.fmt(Number(value))}
              </dd>
            </div>
          ))}
        </dl>

        <div
          className="relative h-56 sm:h-60 lg:h-64"
          aria-busy={loading}
        >
          <div className="absolute inset-0">
            {tickValues.map((value, index) => (
              <span
                key={index}
                className="absolute left-0 w-11 -translate-y-1/2 text-right font-mono text-[10px] tabular-nums text-subtle"
                style={{ top: `${tickPositions[index]}%` }}
              >
                {config.fmt(value)}
              </span>
            ))}

            <div
              ref={plotRef}
              className="absolute inset-y-0 right-0 left-12 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              onPointerMove={onPointerMove}
              onPointerDown={onPointerMove}
              onPointerLeave={() => setHover(null)}
              onFocus={() => {
                if (count > 0) {
                  setHover((current) => current ?? Math.floor((count - 1) / 2));
                }
              }}
              onBlur={() => setHover(null)}
              onKeyDown={onPlotKeyDown}
              role="group"
              aria-label={`${config.label} by time bucket. Use left and right arrow keys to inspect values.`}
              aria-describedby={activePoint ? "activity-chart-tooltip" : undefined}
              tabIndex={count > 0 ? 0 : -1}
            >
              <svg
                className="absolute inset-0 h-full w-full overflow-visible"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {tickPositions.map((position, index) => (
                  <line
                    key={index}
                    x1="0"
                    x2="100"
                    y1={position}
                    y2={position}
                    stroke="var(--border)"
                    strokeWidth="0.35"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {areaPath ? (
                  <path d={areaPath} fill={config.fill} />
                ) : null}
                {path ? (
                  <path
                    d={path}
                    fill="none"
                    stroke={config.color}
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                ) : null}
              </svg>

              {activePoint ? (
                <>
                  <span
                    className="pointer-events-none absolute bottom-0 top-0 w-px bg-line-strong"
                    style={{ left: `${activePoint.x}%` }}
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface"
                    style={{
                      left: `${activePoint.x}%`,
                      top: `${activePoint.y}%`,
                      background: config.color,
                    }}
                    aria-hidden="true"
                  />
                </>
              ) : null}

              {!loading && count > 0 && !hasActivity ? (
                <p className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-line bg-surface px-3 py-2 text-center font-mono text-[10px] text-subtle">
                  No recorded activity in this period
                </p>
              ) : null}
              {loading && count === 0 ? (
                <p
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] text-subtle"
                  role="status"
                >
                  Loading activity…
                </p>
              ) : null}
              {!loading && count === 0 ? (
                <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center font-mono text-[10px] text-subtle">
                  No activity buckets are available.
                </p>
              ) : null}

              {activePoint && activeBucket && activeIndex !== null ? (
                <div
                  className="pointer-events-none absolute z-10 w-max max-w-[min(260px,85vw)] -translate-x-1/2 border border-line bg-surface px-3 py-2.5 font-mono text-[10px] shadow-[0_8px_24px_rgba(0,0,0,0.10)]"
                  style={{
                    top: `${Math.max(activePoint.y - 5, 2)}%`,
                    left: `clamp(22%, ${activePoint.x}%, 78%)`,
                  }}
                  id="activity-chart-tooltip"
                  role="tooltip"
                >
                  <p className="text-subtle">
                    {formatTooltipDate(activeBucket.bucketStart)}
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-foreground">
                    {config.label}: {config.fmt(values[activeIndex] ?? 0)}
                  </p>
                  <p className="mt-1.5 leading-[1.7] text-subtle">
                    {formatCount(activeBucket.requests)} requests ·{" "}
                    {formatCount(activeBucket.errors)} errors
                    <br />
                    {formatCount(activeBucket.averageLatencyMs)} ms avg latency
                    · {formatCount(activeBucket.totalTokens)} tokens
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="absolute right-0 -bottom-6 left-12 flex h-5 items-center font-mono text-[9px] text-subtle">
            {xTickIndices.map((index, tickIndex) => (
              <span
                key={index}
                className={`absolute whitespace-nowrap ${
                  tickIndex === 0
                    ? "translate-x-0"
                    : tickIndex === xTickIndices.length - 1
                      ? "-translate-x-full"
                      : "-translate-x-1/2"
                }`}
                style={{
                  left: `${(index / Math.max(count - 1, 1)) * 100}%`,
                }}
              >
                {labels[index] ?? ""}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-8 font-mono text-[9px] leading-relaxed text-subtle">
          {loading
            ? "Updating the selected time range."
            : `${period} range · Values are grouped into ${data.bucketMs > 0 ? `${Math.round(data.bucketMs / 60_000)} minute` : "time"} buckets.`}
        </p>
      </div>
    </section>
  );
}
