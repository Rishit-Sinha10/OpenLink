import type { QueryResultRow } from "pg";
import type { ApiKeyRecord } from "../types/api-key.js";
import type { ApiKeyRepository } from "./api-key.repository.js";

export interface SqlExecutor {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<{ rows: T[] }>;
}

interface ApiKeyRow extends QueryResultRow {
  id: string;
  user_id: string;
  name: string;
  key_hash: string;
  prefix: string;
  last4: string;
  rate_limit_per_minute: number | null;
  daily_request_quota: number | null;
  created_at: Date | string;
  last_used_at: Date | string | null;
  revoked_at: Date | string | null;
}

const toIso = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const toNullableIso = (value: Date | string | null): string | null =>
  value === null ? null : toIso(value);

const toRecord = (row: ApiKeyRow): ApiKeyRecord => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  keyHash: row.key_hash,
  prefix: row.prefix,
  last4: row.last4,
  rateLimitPerMinute: row.rate_limit_per_minute,
  dailyRequestQuota: row.daily_request_quota,
  createdAt: toIso(row.created_at),
  lastUsedAt: toNullableIso(row.last_used_at),
  revokedAt: toNullableIso(row.revoked_at),
});

const COLUMNS = `
  id, user_id, name, key_hash, prefix, last4,
  rate_limit_per_minute, daily_request_quota,
  created_at, last_used_at, revoked_at
`;

export class PostgresApiKeyRepository implements ApiKeyRepository {
  constructor(private readonly db: SqlExecutor) {}

  async insert(record: ApiKeyRecord): Promise<void> {
    await this.db.query(
      `insert into api_keys (
        id, user_id, name, key_hash, prefix, last4,
        rate_limit_per_minute, daily_request_quota,
        created_at, last_used_at, revoked_at
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (id) do nothing`,
      [
        record.id,
        record.userId,
        record.name,
        record.keyHash,
        record.prefix,
        record.last4,
        record.rateLimitPerMinute,
        record.dailyRequestQuota,
        record.createdAt,
        record.lastUsedAt,
        record.revokedAt,
      ],
    );
  }

  async findById(id: string): Promise<ApiKeyRecord | null> {
    const result = await this.db.query<ApiKeyRow>(
      `select ${COLUMNS} from api_keys where id = $1 limit 1`,
      [id],
    );
    const row = result.rows[0];
    return row ? toRecord(row) : null;
  }

  async findByHash(keyHash: string): Promise<ApiKeyRecord | null> {
    const result = await this.db.query<ApiKeyRow>(
      `select ${COLUMNS} from api_keys where key_hash = $1 limit 1`,
      [keyHash],
    );
    const row = result.rows[0];
    return row ? toRecord(row) : null;
  }

  async listByUser(userId: string): Promise<ApiKeyRecord[]> {
    const result = await this.db.query<ApiKeyRow>(
      `select ${COLUMNS} from api_keys
       where user_id = $1
       order by created_at desc, id desc`,
      [userId],
    );
    return result.rows.map(toRecord);
  }

  async update(record: ApiKeyRecord): Promise<void> {
    await this.db.query(
      `update api_keys set
        name = $2,
        prefix = $3,
        last4 = $4,
        rate_limit_per_minute = $5,
        daily_request_quota = $6,
        created_at = $7,
        last_used_at = $8,
        revoked_at = $9
       where id = $1`,
      [
        record.id,
        record.name,
        record.prefix,
        record.last4,
        record.rateLimitPerMinute,
        record.dailyRequestQuota,
        record.createdAt,
        record.lastUsedAt,
        record.revokedAt,
      ],
    );
  }
}
