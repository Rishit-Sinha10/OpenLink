import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { UsageRecord } from "../types/usage.js";
import { ErrorCode } from "../errors/error-codes.js";

export interface UsageRepository {
  append(record: UsageRecord): Promise<void>;
  listByUser(userId: string): Promise<UsageRecord[]>;
  countByApiKeySince(apiKeyId: string, sinceIso: string): Promise<number>;
}

const clone = (record: UsageRecord): UsageRecord => ({ ...record });

const sortNewestFirst = (records: UsageRecord[]): UsageRecord[] =>
  records.sort(
    (a, b) =>
      b.createdAt.localeCompare(a.createdAt) ||
      b.requestId.localeCompare(a.requestId),
  );

export class InMemoryUsageRepository implements UsageRepository {
  private readonly records: UsageRecord[] = [];

  async append(record: UsageRecord): Promise<void> {
    this.records.push(clone(record));
  }

  async listByUser(userId: string): Promise<UsageRecord[]> {
    return sortNewestFirst(
      this.records
        .filter((record) => record.userId === userId)
        .map(clone),
    );
  }

  async countByApiKeySince(
    apiKeyId: string,
    sinceIso: string,
  ): Promise<number> {
    return this.records.filter(
      (record) =>
        record.apiKeyId === apiKeyId &&
        record.createdAt >= sinceIso &&
        record.errorCode !== ErrorCode.RATE_LIMITED &&
        record.errorCode !== ErrorCode.QUOTA_EXCEEDED,
    ).length;
  }
}

export class FileUsageRepository implements UsageRepository {
  private readonly records: UsageRecord[] = [];
  private readonly maxRecords: number;

  constructor(
    private readonly filePath: string,
    maxRecords = Number(process.env.USAGE_MAX_RECORDS) || 10_000,
  ) {
    this.maxRecords = maxRecords;
    this.load();
  }

  private load(): void {
    if (!existsSync(this.filePath)) {
      return;
    }
    try {
      const parsed = JSON.parse(readFileSync(this.filePath, "utf8")) as unknown;
      if (!Array.isArray(parsed)) {
        return;
      }
      for (const record of parsed as UsageRecord[]) {
        if (record && typeof record.requestId === "string") {
          this.records.push(clone(record));
        }
      }
    } catch {
      throw new Error(`Unable to read usage ledger at ${this.filePath}`);
    }
  }

  private persist(): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(
      this.filePath,
      JSON.stringify(this.records, null, 2),
      "utf8",
    );
  }

  async append(record: UsageRecord): Promise<void> {
    this.records.push(clone(record));
    if (this.records.length > this.maxRecords) {
      this.records.splice(0, this.records.length - this.maxRecords);
    }
    this.persist();
  }

  async listByUser(userId: string): Promise<UsageRecord[]> {
    return sortNewestFirst(
      this.records
        .filter((record) => record.userId === userId)
        .map(clone),
    );
  }

  async countByApiKeySince(
    apiKeyId: string,
    sinceIso: string,
  ): Promise<number> {
    return this.records.filter(
      (record) =>
        record.apiKeyId === apiKeyId &&
        record.createdAt >= sinceIso &&
        record.errorCode !== ErrorCode.RATE_LIMITED &&
        record.errorCode !== ErrorCode.QUOTA_EXCEEDED,
    ).length;
  }
}
