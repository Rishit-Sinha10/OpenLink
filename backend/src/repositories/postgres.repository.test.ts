import { describe, expect, it } from "vitest";
import type { QueryResultRow } from "pg";
import { PostgresApiKeyRepository } from "./postgres-api-key.repository.js";
import { PostgresUsageRepository } from "./postgres-usage.repository.js";
import type { SqlExecutor } from "./postgres-api-key.repository.js";
import type { ApiKeyRecord } from "../types/api-key.js";
import type { UsageRecord } from "../types/usage.js";

interface Call {
  text: string;
  values: unknown[] | undefined;
}

function fakeDb(rows: QueryResultRow[] = []) {
  const calls: Call[] = [];
  const db: SqlExecutor = {
    async query<T extends QueryResultRow>(
      text: string,
      values?: unknown[],
    ): Promise<{ rows: T[] }> {
      calls.push({ text, values });
      return { rows: rows as T[] };
    },
  };
  return { db, calls };
}

const apiKey: ApiKeyRecord = {
  id: "11111111-1111-1111-1111-111111111111",
  userId: "user-1",
  name: "Production",
  keyHash: "hash",
  prefix: "ol_live_abcd",
  last4: "wxyz",
  rateLimitPerMinute: 10,
  dailyRequestQuota: 100,
  createdAt: "2026-01-01T00:00:00.000Z",
  lastUsedAt: null,
  revokedAt: null,
};

describe("PostgresApiKeyRepository", () => {
  it("inserts every key field", async () => {
    const { db, calls } = fakeDb();
    await new PostgresApiKeyRepository(db).insert(apiKey);
    expect(calls[0]?.text).toContain("insert into api_keys");
    expect(calls[0]?.values).toEqual([
      apiKey.id,
      "user-1",
      "Production",
      "hash",
      "ol_live_abcd",
      "wxyz",
      10,
      100,
      "2026-01-01T00:00:00.000Z",
      null,
      null,
    ]);
  });

  it("maps database rows back to key records", async () => {
    const { db } = fakeDb([
      {
        id: apiKey.id,
        user_id: "user-1",
        name: "Production",
        key_hash: "hash",
        prefix: "ol_live_abcd",
        last4: "wxyz",
        rate_limit_per_minute: 10,
        daily_request_quota: 100,
        created_at: new Date("2026-01-01T00:00:00.000Z"),
        last_used_at: new Date("2026-01-02T00:00:00.000Z"),
        revoked_at: null,
      },
    ]);
    const record = await new PostgresApiKeyRepository(db).findById(apiKey.id);
    expect(record).toEqual({
      ...apiKey,
      createdAt: "2026-01-01T00:00:00.000Z",
      lastUsedAt: "2026-01-02T00:00:00.000Z",
    });
  });
});

const usageRecord: UsageRecord = {
  requestId: "req-1",
  userId: "user-1",
  apiKeyId: apiKey.id,
  endpoint: "/api/v1/generate",
  provider: "sarvam",
  model: "sarvam-105b",
  status: 200,
  errorCode: null,
  latencyMs: 120,
  totalTokens: 42,
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("PostgresUsageRepository", () => {
  it("appends ledger rows idempotently by request ID", async () => {
    const { db, calls } = fakeDb();
    await new PostgresUsageRepository(db).append(usageRecord);
    expect(calls[0]?.text).toContain("on conflict (request_id) do nothing");
    expect(calls[0]?.values).toEqual([
      "req-1",
      "user-1",
      apiKey.id,
      "/api/v1/generate",
      "sarvam",
      "sarvam-105b",
      200,
      null,
      120,
      42,
      "2026-01-01T00:00:00.000Z",
    ]);
  });

  it("counts quota usage while excluding limit rejections", async () => {
    const { db, calls } = fakeDb([{ count: 7 }]);
    const count = await new PostgresUsageRepository(db).countByApiKeySince(
      apiKey.id,
      "2026-01-01T00:00:00.000Z",
    );
    expect(count).toBe(7);
    expect(calls[0]?.text).toContain("error_code not in ($3, $4)");
    expect(calls[0]?.values).toEqual([
      apiKey.id,
      "2026-01-01T00:00:00.000Z",
      "RATE_LIMITED",
      "QUOTA_EXCEEDED",
    ]);
  });

  it("maps ledger rows back to usage records", async () => {
    const { db } = fakeDb([
      {
        request_id: "req-1",
        user_id: "user-1",
        api_key_id: apiKey.id,
        endpoint: "/api/v1/generate",
        provider: "sarvam",
        model: "sarvam-105b",
        status: 200,
        error_code: null,
        latency_ms: 120,
        total_tokens: 42,
        created_at: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);
    const records = await new PostgresUsageRepository(db).listByUser("user-1");
    expect(records).toEqual([usageRecord]);
  });
});
