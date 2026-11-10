"use client";

import { useState } from "react";
import type { UsageRange, UsageSummary, UsageTimeseries } from "@/lib/api";
import { ActivityChart } from "./activity-chart";
import { MetricCards } from "./metric-cards";
import { PageHeader } from "./page-header";
import { ProviderHealth } from "./provider-health";

const DEMO_SUMMARIES: Record<UsageRange, UsageSummary> = {
  "1h": {
    totalRequests: 62,
    successfulRequests: 58,
    failedRequests: 4,
    averageLatencyMs: 391,
    totalTokens: 18_200,
    byProvider: [
      {
        provider: "gemini",
        requests: 38,
        errors: 3,
        totalTokens: 11_100,
        averageLatencyMs: 370,
      },
      {
        provider: "sarvam",
        requests: 24,
        errors: 1,
        totalTokens: 7_100,
        averageLatencyMs: 424,
      },
    ],
    byStatus: [
      { status: 200, requests: 58 },
      { status: 429, requests: 2 },
      { status: 502, requests: 2 },
    ],
  },
  "24h": {
    totalRequests: 1284,
    successfulRequests: 1249,
    failedRequests: 35,
    averageLatencyMs: 428,
    totalTokens: 386_214,
    byProvider: [
      {
        provider: "gemini",
        requests: 812,
        errors: 22,
        totalTokens: 244_990,
        averageLatencyMs: 397,
      },
      {
        provider: "sarvam",
        requests: 472,
        errors: 13,
        totalTokens: 141_224,
        averageLatencyMs: 481,
      },
    ],
    byStatus: [
      { status: 200, requests: 1249 },
      { status: 429, requests: 19 },
      { status: 502, requests: 16 },
    ],
  },
  "7d": {
    totalRequests: 8052,
    successfulRequests: 7814,
    failedRequests: 238,
    averageLatencyMs: 440,
    totalTokens: 2_461_400,
    byProvider: [
      {
        provider: "gemini",
        requests: 5050,
        errors: 141,
        totalTokens: 1_502_000,
        averageLatencyMs: 420,
      },
      {
        provider: "sarvam",
        requests: 3002,
        errors: 97,
        totalTokens: 959_400,
        averageLatencyMs: 474,
      },
    ],
    byStatus: [
      { status: 200, requests: 7814 },
      { status: 429, requests: 139 },
      { status: 502, requests: 99 },
    ],
  },
  "30d": {
    totalRequests: 32_480,
    successfulRequests: 31_516,
    failedRequests: 964,
    averageLatencyMs: 446,
    totalTokens: 9_992_800,
    byProvider: [
      {
        provider: "gemini",
        requests: 20_040,
        errors: 581,
        totalTokens: 6_038_900,
        averageLatencyMs: 426,
      },
      {
        provider: "sarvam",
        requests: 12_440,
        errors: 383,
        totalTokens: 3_953_900,
        averageLatencyMs: 478,
      },
    ],
    byStatus: [
      { status: 200, requests: 31_516 },
      { status: 429, requests: 530 },
      { status: 502, requests: 434 },
    ],
  },
};

const DEMO_RANGES: Record<
  UsageRange,
  { count: number; bucketMs: number; end: string }
> = {
  "1h": {
    count: 12,
    bucketMs: 5 * 60_000,
    end: "2026-11-10T22:00:00.000Z",
  },
  "24h": {
    count: 24,
    bucketMs: 60 * 60_000,
    end: "2026-11-10T22:00:00.000Z",
  },
  "7d": {
    count: 28,
    bucketMs: 6 * 60 * 60_000,
    end: "2026-11-10T22:00:00.000Z",
  },
  "30d": {
    count: 30,
    bucketMs: 24 * 60 * 60_000,
    end: "2026-11-10T22:00:00.000Z",
  },
};

const SAMPLE_REQUESTS = [
  0, 2, 1, 0, 3, 5, 0, 6, 9, 4, 0, 8, 2, 5, 3, 0, 7, 6, 10, 4, 1, 0, 8, 5, 3, 6,
  2, 9, 0, 4,
];

function createDemoSeries(range: UsageRange): UsageTimeseries {
  const { count, bucketMs, end } = DEMO_RANGES[range];
  const endTime = Date.parse(end);

  return {
    range,
    bucketMs,
    points: Array.from({ length: count }, (_, index) => {
      const requests = SAMPLE_REQUESTS[index % SAMPLE_REQUESTS.length] ?? 0;
      const errors =
        requests > 5 && index % 7 === 0
          ? 1
          : requests > 8 && index % 11 === 0
            ? 1
            : 0;

      return {
        bucketStart: new Date(
          endTime - (count - index - 1) * bucketMs,
        ).toISOString(),
        requests,
        errors,
        averageLatencyMs: requests === 0 ? 0 : 280 + ((index * 59) % 310),
        totalTokens: requests * (110 + ((index * 17) % 95)),
      };
    }),
  };
}

export function DemoDashboard() {
  const [period, setPeriod] = useState<UsageRange>("24h");
  const summary = DEMO_SUMMARIES[period];
  const series = createDemoSeries(period);

  return (
    <>
      <ActivityChart
        data={series}
        period={period}
        onPeriodChange={setPeriod}
        loading={false}
      />
    </>
  );
}
