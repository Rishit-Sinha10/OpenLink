"use client";

import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type {
  UsageRange,
  UsageTimeseries,
  UsageTimeseriesPoint,
} from "@/lib/api";
import { METRICS, formatBucketLabel, periodLabel } from "./usage-format";
import type { MetricKey } from "./usage-format";
import { cn } from "@/app/docs/utils";

const METRIC_ORDER: MetricKey[] = ["requests", "latency", "errors", "tokens"];
const TICK_COUNT = 5;

function niceStep(value: number, integerOnly: boolean) {
  if (value <= 0) return integerOnly ? 1 : 0.5;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const factor = value / magnitude;
  const normalized = factor <= 1 ? 1 : factor <= 2 ? 2 : factor <= 5 ? 5 : 10;
  const step = normalized * magnitude;
  return integerOnly ? Math.max(1, Math.round(step)) : step;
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
  loading,
}: {
  data: UsageTimeseries;
  period: UsageRange;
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
  const peak = useMemo(
    () => values.reduce((max, value) => Math.max(max, value), 0),
    [values],
  );
  const scale = useMemo(() => {
    if (peak <= 0) return { step: 1, intervals: 2, max: 2 };
    const integerOnly = metric === "requests" || metric === "errors";
    const step = niceStep(peak / 5, integerOnly);
    const intervals = Math.max(1, Math.ceil(peak / step));
    return { step, intervals, max: step * intervals };
  }, [peak, metric]);
  const chartPoints = useMemo(
    () =>
      values.map((value, index) => ({
        x: (index / Math.max(count - 1, 1)) * 100,
        y: 5 + (1 - value / scale.max) * 85,
      })),
    [values, scale.max, count],
  );
  const path = useMemo(() => linePath(chartPoints), [chartPoints]);
  const areaPath = useMemo(
    () => (path ? `${path} L 100 90 L 0 90 Z` : ""),
    [path],
  );
  const tickValues = useMemo(
    () =>
      Array.from(
        { length: scale.intervals + 1 },
        (_, index) => scale.max - index * scale.step,
      ),
    [scale],
  );
  const tickPositions = useMemo(
    () =>
      Array.from(
        { length: scale.intervals + 1 },
        (_, index) => 5 + (index / scale.intervals) * 85,
      ),
    [scale.intervals],
  );
  const xTickIndices = useMemo(() => {
    if (count <= TICK_COUNT) return Array.from({ length: count }, (_, i) => i);
    return Array.from({ length: TICK_COUNT }, (_, i) =>
      Math.round((i * (count - 1)) / (TICK_COUNT - 1)),
    );
  }, [count]);
  const hasActivity = values.some((value) => value > 0);
  const xPosition = (index: number) =>
    (index / Math.max(count - 1, 1)) * 100;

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
    activeIndex === null ? null : (chartPoints[activeIndex] ?? null);
  const latest = values[count - 1] ?? 0;
  const average =
    count === 0
      ? 0
      : Math.round(values.reduce((sum, value) => sum + value, 0) / count);
  const activeBucket = activeIndex === null ? null : (points[activeIndex] ?? null);

  return (
    <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-col gap-3 border-b border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[14px] font-semibold tracking-[-0.015em] text-ink">
            Request Activity
            {loading ? (
              <span className="font-mono text-[10px] font-normal tracking-normal text-ink-subtle">
                Updating…
              </span>
            ) : null}
          </h2>
          <p className="mt-0.5 text-[12px] leading-relaxed text-ink-muted">
            Gateway requests recorded over time.
          </p>
        </div>

        <div
          className="inline-flex w-fit shrink-0 items-center gap-0.5 rounded-lg border border-line bg-paper-soft/70 p-0.5"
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
              className={cn(
                "rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                metric === key
                  ? "bg-surface text-ink shadow-[0_1px_2px_rgba(10,10,10,0.08)]"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {METRICS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pt-4 pb-5 sm:px-5">
        <dl className="mb-5 flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-line pb-4">
          {(
            [
              ["Latest bucket", latest],
              ["Average / bucket", average],
              ["Peak bucket", peak],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="flex min-w-0 items-baseline gap-2">
              <dt className="font-mono text-[10px] tracking-[0.08em] text-ink-subtle uppercase">
                {label}
              </dt>
              <dd className="font-mono text-[12px] font-medium text-ink tabular-nums">
                {loading && count === 0 ? "—" : config.fmt(value)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="relative h-56 sm:h-64" aria-busy={loading}>
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-16"
            aria-hidden="true"
          >
            {tickValues.map((value, index) => (
              <span
                key={index}
                className="absolute right-2 -translate-y-1/2 font-mono text-[10px] whitespace-nowrap text-ink-subtle tabular-nums"
                style={{ top: `${tickPositions[index]}%` }}
              >
                {config.fmt(value)}
              </span>
            ))}
          </div>

          <div
            ref={plotRef}
            className="absolute inset-y-0 right-0 left-16 rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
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
              {xTickIndices.map((index) => (
                <line
                  key={`vertical-${index}`}
                  x1={xPosition(index)}
                  x2={xPosition(index)}
                  y1="5"
                  y2="90"
                  stroke="var(--border)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {tickPositions.map((position, index) => (
                <line
                  key={`horizontal-${index}`}
                  x1="0"
                  x2="100"
                  y1={position}
                  y2={position}
                  stroke="var(--border)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {areaPath ? <path d={areaPath} fill={config.fill} /> : null}
              {path ? (
                <path
                  d={path}
                  fill="none"
                  stroke={config.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
            </svg>

            {count === 1 && hasActivity && chartPoints[0] ? (
              <span
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface"
                style={{
                  left: `${chartPoints[0].x}%`,
                  top: `${chartPoints[0].y}%`,
                  background: config.color,
                }}
                aria-hidden="true"
              />
            ) : null}

            {activePoint ? (
              <>
                <span
                  className="pointer-events-none absolute w-px bg-line-strong"
                  style={{
                    left: `${activePoint.x}%`,
                    top: "5%",
                    height: "85%",
                  }}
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
              <p className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line bg-surface px-3 py-2 text-center text-[12px] whitespace-nowrap text-ink-muted">
                No recorded activity in this period
              </p>
            ) : null}
            {loading && count === 0 ? (
              <p
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[12px] text-ink-muted"
                role="status"
              >
                Loading activity…
              </p>
            ) : null}
            {!loading && count === 0 ? (
              <p className="absolute top-1/2 left-1/2 w-max max-w-full -translate-x-1/2 -translate-y-1/2 text-center text-[12px] text-ink-muted">
                No activity buckets are available.
              </p>
            ) : null}

            {activePoint && activeBucket && activeIndex !== null ? (
              <div
                className="pointer-events-none absolute z-10 w-max max-w-[min(260px,70vw)] -translate-x-1/2 rounded-lg border border-line bg-surface px-3 py-2.5 shadow-[0_8px_24px_rgba(10,10,10,0.10)]"
                style={{
                  top: `${Math.max(activePoint.y - 5, 2)}%`,
                  left: `clamp(24%, ${activePoint.x}%, 76%)`,
                }}
                id="activity-chart-tooltip"
                role="tooltip"
              >
                <p className="text-[11px] text-ink-subtle">
                  {formatTooltipDate(activeBucket.bucketStart)}
                </p>
                <p className="mt-0.5 text-[12.5px] font-medium text-ink">
                  {config.label}: {config.fmt(values[activeIndex] ?? 0)}
                </p>
                <p className="mt-1.5 font-mono text-[10.5px] leading-[1.7] text-ink-muted">
                  {formatCount(activeBucket.requests)}{" "}
                  {activeBucket.requests === 1 ? "request" : "requests"} ·{" "}
                  {formatCount(activeBucket.errors)}{" "}
                  {activeBucket.errors === 1 ? "error" : "errors"}
                  <br />
                  {formatCount(activeBucket.averageLatencyMs)} ms avg latency ·{" "}
                  {formatCount(activeBucket.totalTokens)} tokens
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-2 pl-16">
          <div className="relative h-4 font-mono text-[10px] text-ink-subtle">
            {xTickIndices.map((index, tickIndex) => (
              <span
                key={index}
                className={cn(
                  "absolute top-0 whitespace-nowrap",
                  tickIndex === 0
                    ? "translate-x-0"
                    : tickIndex === xTickIndices.length - 1
                      ? "-translate-x-full"
                      : "-translate-x-1/2",
                )}
                style={{ left: `${xPosition(index)}%` }}
              >
                {labels[index] ?? ""}
              </span>
            ))}
          </div>
        </div>

        <p className="mt-4 font-mono text-[10.5px] leading-relaxed text-ink-subtle">
          {loading
            ? "Updating the selected time range."
            : `${periodLabel(period)} · Values are grouped into ${
                data.bucketMs > 0
                  ? `${Math.round(data.bucketMs / 60_000)} minute`
                  : "time"
              } buckets.`}
        </p>
      </div>
    </section>
  );
}
