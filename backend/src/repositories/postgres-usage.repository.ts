import type { QueryResultRow } from "pg";
import type { UsageRecord } from "../types/usage.js";
import { ErrorCode } from "../errors/error-codes.js";
import type { UsageRepository } from "./usage.repository.js";
import type { SqlExecutor } from "./postgres-api-key.repository.js";

interface UsageRow extends QueryResultRow {
  request_id: string;
  user_id: string;
  api_key_id: string;
  endpoint: string;
  provider: string;
  model: string | null;
  status: number;
  error_code: string | null;
  latency_ms: number;
  total_tokens: number | null;
  created_at: Date | string;
}

interface CountRow extends QueryResultRow {
  count: number;
}

const toIso = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const toRecord = (row: UsageRow): UsageRecord => ({
  requestId: row.request_id,
  userId: row.user_id,
  apiKeyId: row.api_key_id,
  endpoint: row.endpoint,
  provider: row.provider,
  model: row.model,
  status: row.status,
  errorCode: row.error_code,
  latencyMs: row.latency_ms,
  totalTokens: row.total_tokens,
  createdAt: toIso(row.created_at),
});

const COLUMNS = `
  request_id, user_id, api_key_id, endpoint, provider, model,
  status, error_code, latency_ms, total_tokens, created_at
`;

export class PostgresUsageRepository implements UsageRepository {
  constructor(private readonly db: SqlExecutor) {}

  async append(record: UsageRecord): Promise<void> {
    await this.db.query(
      `insert into usage_records (
        request_id, user_id, api_key_id, endpoint, provider, model,
        status, error_code, latency_ms, total_tokens, created_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (request_id) do nothing`,
      [
        record.requestId,
        record.userId,
        record.apiKeyId,
        record.endpoint,
        record.provider,
        record.model,
        record.status,
        record.errorCode,
        record.latencyMs,
        record.totalTokens,
        record.createdAt,
      ],
    );
  }

  async listByUser(userId: string): Promise<UsageRecord[]> {
    const result = await this.db.query<UsageRow>(
      `select ${COLUMNS} from usage_records
       where user_id = $1
       order by created_at desc, request_id desc`,
      [userId],
    );
    return result.rows.map(toRecord);
  }

  async countByApiKeySince(
    apiKeyId: string,
    sinceIso: string,
  ): Promise<number> {
    const result = await this.db.query<CountRow>(
      `select count(*)::int as count from usage_records
       where api_key_id = $1
         and created_at >= $2
         and (error_code is null or error_code not in ($3, $4))`,
      [
        apiKeyId,
        sinceIso,
        ErrorCode.RATE_LIMITED,
        ErrorCode.QUOTA_EXCEEDED,
      ],
    );
    return Number(result.rows[0]?.count ?? 0);
  }
}
