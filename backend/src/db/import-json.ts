import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getDatabasePool } from "./pool.js";
import { PostgresApiKeyRepository } from "../repositories/postgres-api-key.repository.js";
import { PostgresUsageRepository } from "../repositories/postgres-usage.repository.js";
import type { ApiKeyRecord } from "../types/api-key.js";
import type { UsageRecord } from "../types/usage.js";

function readRecords<T>(path: string): T[] {
  if (!existsSync(path)) {
    return [];
  }
  const parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
  return Array.isArray(parsed) ? (parsed as T[]) : [];
}

const apiKeyPath =
  process.env.API_KEY_STORE_FILE?.trim() ||
  resolve(process.cwd(), ".data", "api-keys.json");
const usagePath =
  process.env.API_USAGE_STORE_FILE?.trim() ||
  resolve(process.cwd(), ".data", "usage.json");

const pool = getDatabasePool();
const apiKeys = new PostgresApiKeyRepository(pool);
const usage = new PostgresUsageRepository(pool);

try {
  const keyRecords = readRecords<ApiKeyRecord>(apiKeyPath);
  for (const record of keyRecords) {
    await apiKeys.insert(record);
  }

  const usageRecords = readRecords<UsageRecord>(usagePath);
  for (const record of usageRecords) {
    await usage.append(record);
  }

  console.log(
    `Imported ${keyRecords.length} API keys and ${usageRecords.length} usage records.`,
  );
} finally {
  await pool.end();
}
