import { resolve } from "node:path";
import type {
  UsageByApiKey,
  UsageListQuery,
  UsageListResult,
  UsageRange,
  UsageRecord,
  UsageRecordInput,
  UsageSummary,
  UsageSummaryQuery,
  UsageTimeseries,
  UsageTimeseriesPoint,
} from "../types/usage.js";
import {
  FileUsageRepository,
  type UsageRepository,
} from "../repositories/usage.repository.js";
import { PostgresUsageRepository } from "../repositories/postgres-usage.repository.js";
import { getDatabasePool } from "../db/pool.js";

const average = (values: number[]): number => {
  if (values.length === 0) {
    return 0;
  }
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
};

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const RANGE_CONFIG: Record<
  UsageRange,
  { durationMs: number; bucketMs: number; points: number }
> = {
  "1h": { durationMs: HOUR_MS, bucketMs: 5 * MINUTE_MS, points: 12 },
  "24h": { durationMs: DAY_MS, bucketMs: HOUR_MS, points: 24 },
  "7d": { durationMs: 7 * DAY_MS, bucketMs: 6 * HOUR_MS, points: 28 },
  "30d": { durationMs: 30 * DAY_MS, bucketMs: DAY_MS, points: 30 },
};

const withinRange = (
  record: UsageRecord,
  range: UsageRange,
  now: number,
): boolean => {
  const created = Date.parse(record.createdAt);
  if (!Number.isFinite(created)) {
    return false;
  }
  return created >= now - RANGE_CONFIG[range].durationMs && created <= now;
};

export class UsageService {
  constructor(private readonly repository: UsageRepository) {}

  async record(input: UsageRecordInput): Promise<UsageRecord> {
    const record: UsageRecord = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    await this.repository.append(record);
    return record;
  }

  async list(userId: string, query: UsageListQuery): Promise<UsageListResult> {
    let records = await this.repository.listByUser(userId);
    if (query.status !== undefined) {
      records = records.filter((record) => record.status === query.status);
    }
    if (query.provider !== undefined) {
      records = records.filter(
        (record) => record.provider === query.provider,
      );
    }
    if (query.failed === true) {
      records = records.filter((record) => record.status >= 400);
    }
    const total = records.length;
    const requests = records.slice(
      query.offset,
      query.offset + query.limit,
    );
    return {
      requests,
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async countForApiKeySince(
    apiKeyId: string,
    sinceIso: string,
  ): Promise<number> {
    return this.repository.countByApiKeySince(apiKeyId, sinceIso);
  }

  async byApiKey(userId: string): Promise<UsageByApiKey[]> {
    const map = new Map<
      string,
      {
        requests: number;
        errors: number;
        totalTokens: number;
        latencies: number[];
        lastUsedAt: string | null;
      }
    >();

    for (const record of await this.repository.listByUser(userId)) {
      const entry = map.get(record.apiKeyId) ?? {
        requests: 0,
        errors: 0,
        totalTokens: 0,
        latencies: [],
        lastUsedAt: null,
      };
      entry.requests += 1;
      entry.errors += record.status >= 400 ? 1 : 0;
      entry.totalTokens += record.totalTokens ?? 0;
      entry.latencies.push(record.latencyMs);
      if (!entry.lastUsedAt || record.createdAt > entry.lastUsedAt) {
        entry.lastUsedAt = record.createdAt;
      }
      map.set(record.apiKeyId, entry);
    }

    return [...map.entries()]
      .map(([apiKeyId, value]) => ({
        apiKeyId,
        requests: value.requests,
        errors: value.errors,
        totalTokens: value.totalTokens,
        averageLatencyMs: average(value.latencies),
        lastUsedAt: value.lastUsedAt,
      }))
      .sort((a, b) => b.requests - a.requests);
  }

  async timeseries(userId: string, range: UsageRange): Promise<UsageTimeseries> {
    const config = RANGE_CONFIG[range];
    const now = Date.now();
    const start = now - config.durationMs;
    const buckets: Array<UsageTimeseriesPoint & { latencySum: number }> =
      Array.from({ length: config.points }, (_, index) => ({
        bucketStart: new Date(start + index * config.bucketMs).toISOString(),
        requests: 0,
        errors: 0,
        averageLatencyMs: 0,
        totalTokens: 0,
        latencySum: 0,
      }));

    for (const record of await this.repository.listByUser(userId)) {
      const created = Date.parse(record.createdAt);
      if (!Number.isFinite(created) || created < start || created > now) {
        continue;
      }
      const index = Math.min(
        config.points - 1,
        Math.max(0, Math.floor((created - start) / config.bucketMs)),
      );
      const bucket = buckets[index];
      if (!bucket) {
        continue;
      }
      bucket.requests += 1;
      bucket.errors += record.status >= 400 ? 1 : 0;
      bucket.latencySum += record.latencyMs;
      bucket.totalTokens += record.totalTokens ?? 0;
    }

    return {
      range,
      bucketMs: config.bucketMs,
      points: buckets.map(({ latencySum, ...point }) => ({
        ...point,
        averageLatencyMs:
          point.requests === 0 ? 0 : Math.round(latencySum / point.requests),
      })),
    };
  }

  async summary(
    userId: string,
    query: UsageSummaryQuery = {},
  ): Promise<UsageSummary> {
    const allRecords = await this.repository.listByUser(userId);
    const records = query.range
      ? allRecords.filter((record) =>
          withinRange(record, query.range as UsageRange, Date.now()),
        )
      : allRecords;
    const successfulRequests = records.filter(
      (record) => record.status < 400,
    ).length;
    const failedRequests = records.length - successfulRequests;

    const providerMap = new Map<
      string,
      {
        requests: number;
        errors: number;
        totalTokens: number;
        latencies: number[];
      }
    >();
    const statusMap = new Map<number, number>();

    for (const record of records) {
      const provider = providerMap.get(record.provider) ?? {
        requests: 0,
        errors: 0,
        totalTokens: 0,
        latencies: [],
      };
      provider.requests += 1;
      provider.errors += record.status >= 400 ? 1 : 0;
      provider.totalTokens += record.totalTokens ?? 0;
      provider.latencies.push(record.latencyMs);
      providerMap.set(record.provider, provider);
      statusMap.set(record.status, (statusMap.get(record.status) ?? 0) + 1);
    }

    return {
      totalRequests: records.length,
      successfulRequests,
      failedRequests,
      averageLatencyMs: average(records.map((record) => record.latencyMs)),
      totalTokens: records.reduce(
        (sum, record) => sum + (record.totalTokens ?? 0),
        0,
      ),
      byProvider: [...providerMap.entries()]
        .map(([provider, value]) => ({
          provider,
          requests: value.requests,
          errors: value.errors,
          totalTokens: value.totalTokens,
          averageLatencyMs: average(value.latencies),
        }))
        .sort((a, b) => b.requests - a.requests),
      byStatus: [...statusMap.entries()]
        .map(([status, requests]) => ({ status, requests }))
        .sort((a, b) => a.status - b.status),
    };
  }
}

export const createDefaultUsageService = (): UsageService => {
  if (process.env.DATABASE_URL?.trim()) {
    return new UsageService(
      new PostgresUsageRepository(getDatabasePool()),
    );
  }
  const storeFile =
    process.env.API_USAGE_STORE_FILE?.trim() ||
    resolve(process.cwd(), ".data", "usage.json");
  return new UsageService(new FileUsageRepository(storeFile));
};
