import { createHash, randomBytes, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import type {
  ApiKeyMetadata,
  ApiKeyRecord,
  ApiKeyUpdate,
  CreatedApiKey,
} from "../types/api-key.js";
import {
  FileApiKeyRepository,
  type ApiKeyRepository,
} from "../repositories/api-key.repository.js";
import { PostgresApiKeyRepository } from "../repositories/postgres-api-key.repository.js";
import { getDatabasePool } from "../db/pool.js";

export const API_KEY_PREFIX = "ol_live_";

export const hashApiKey = (secret: string): string =>
  createHash("sha256").update(secret).digest("hex");

const toMetadata = (record: ApiKeyRecord): ApiKeyMetadata => ({
  id: record.id,
  name: record.name,
  prefix: record.prefix,
  last4: record.last4,
  rateLimitPerMinute: record.rateLimitPerMinute,
  dailyRequestQuota: record.dailyRequestQuota,
  createdAt: record.createdAt,
  lastUsedAt: record.lastUsedAt,
  revokedAt: record.revokedAt,
});

export interface ApiKeyLimits {
  rateLimitPerMinute: number | null;
  dailyRequestQuota: number | null;
}

export class ApiKeyService {
  constructor(private readonly repository: ApiKeyRepository) {}

  async create(
    userId: string,
    name: string,
    limits: ApiKeyLimits = {
      rateLimitPerMinute: null,
      dailyRequestQuota: null,
    },
  ): Promise<CreatedApiKey> {
    const secret = `${API_KEY_PREFIX}${randomBytes(32).toString("base64url")}`;
    const record: ApiKeyRecord = {
      id: randomUUID(),
      userId,
      name,
      keyHash: hashApiKey(secret),
      prefix: secret.slice(0, API_KEY_PREFIX.length + 4),
      last4: secret.slice(-4),
      rateLimitPerMinute: limits.rateLimitPerMinute,
      dailyRequestQuota: limits.dailyRequestQuota,
      createdAt: new Date().toISOString(),
      lastUsedAt: null,
      revokedAt: null,
    };
    await this.repository.insert(record);
    return { secret, key: toMetadata(record) };
  }

  async list(userId: string): Promise<ApiKeyMetadata[]> {
    const records = await this.repository.listByUser(userId);
    return records
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toMetadata);
  }

  async update(
    userId: string,
    id: string,
    changes: ApiKeyUpdate,
  ): Promise<ApiKeyMetadata | null> {
    const record = await this.repository.findById(id);
    if (!record || record.userId !== userId) {
      return null;
    }
    if (changes.name !== undefined) {
      record.name = changes.name;
    }
    if (changes.rateLimitPerMinute !== undefined) {
      record.rateLimitPerMinute = changes.rateLimitPerMinute;
    }
    if (changes.dailyRequestQuota !== undefined) {
      record.dailyRequestQuota = changes.dailyRequestQuota;
    }
    await this.repository.update(record);
    return toMetadata(record);
  }

  async revoke(userId: string, id: string): Promise<ApiKeyMetadata | null> {
    const record = await this.repository.findById(id);
    if (!record || record.userId !== userId) {
      return null;
    }
    if (!record.revokedAt) {
      record.revokedAt = new Date().toISOString();
      await this.repository.update(record);
    }
    return toMetadata(record);
  }

  async verify(secret: string): Promise<ApiKeyRecord | null> {
    if (!secret.startsWith(API_KEY_PREFIX)) {
      return null;
    }
    const record = await this.repository.findByHash(hashApiKey(secret));
    if (!record || record.revokedAt) {
      return null;
    }
    record.lastUsedAt = new Date().toISOString();
    await this.repository.update(record);
    return record;
  }
}

export const createDefaultApiKeyService = (): ApiKeyService => {
  if (process.env.DATABASE_URL?.trim()) {
    return new ApiKeyService(new PostgresApiKeyRepository(getDatabasePool()));
  }
  const storeFile =
    process.env.API_KEY_STORE_FILE?.trim() ||
    resolve(process.cwd(), ".data", "api-keys.json");
  return new ApiKeyService(new FileApiKeyRepository(storeFile));
};
