import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { ApiKeyRecord } from "../types/api-key.js";

export interface ApiKeyRepository {
  insert(record: ApiKeyRecord): Promise<void>;
  findById(id: string): Promise<ApiKeyRecord | null>;
  findByHash(keyHash: string): Promise<ApiKeyRecord | null>;
  listByUser(userId: string): Promise<ApiKeyRecord[]>;
  update(record: ApiKeyRecord): Promise<void>;
}

const clone = (record: ApiKeyRecord): ApiKeyRecord => ({ ...record });

export class InMemoryApiKeyRepository implements ApiKeyRepository {
  private readonly records = new Map<string, ApiKeyRecord>();

  async insert(record: ApiKeyRecord): Promise<void> {
    this.records.set(record.id, clone(record));
  }

  async findById(id: string): Promise<ApiKeyRecord | null> {
    const record = this.records.get(id);
    return record ? clone(record) : null;
  }

  async findByHash(keyHash: string): Promise<ApiKeyRecord | null> {
    for (const record of this.records.values()) {
      if (record.keyHash === keyHash) {
        return clone(record);
      }
    }
    return null;
  }

  async listByUser(userId: string): Promise<ApiKeyRecord[]> {
    return [...this.records.values()]
      .filter((record) => record.userId === userId)
      .map(clone);
  }

  async update(record: ApiKeyRecord): Promise<void> {
    if (this.records.has(record.id)) {
      this.records.set(record.id, clone(record));
    }
  }
}

export class FileApiKeyRepository implements ApiKeyRepository {
  private readonly records = new Map<string, ApiKeyRecord>();

  constructor(private readonly filePath: string) {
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
      for (const record of parsed as ApiKeyRecord[]) {
        if (record && typeof record.id === "string") {
          this.records.set(
            record.id,
            clone({
              ...record,
              rateLimitPerMinute: record.rateLimitPerMinute ?? null,
              dailyRequestQuota: record.dailyRequestQuota ?? null,
            }),
          );
        }
      }
    } catch {
      throw new Error(`Unable to read API key store at ${this.filePath}`);
    }
  }

  private persist(): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(
      this.filePath,
      JSON.stringify([...this.records.values()], null, 2),
      "utf8",
    );
  }

  async insert(record: ApiKeyRecord): Promise<void> {
    this.records.set(record.id, clone(record));
    this.persist();
  }

  async findById(id: string): Promise<ApiKeyRecord | null> {
    const record = this.records.get(id);
    return record ? clone(record) : null;
  }

  async findByHash(keyHash: string): Promise<ApiKeyRecord | null> {
    for (const record of this.records.values()) {
      if (record.keyHash === keyHash) {
        return clone(record);
      }
    }
    return null;
  }

  async listByUser(userId: string): Promise<ApiKeyRecord[]> {
    return [...this.records.values()]
      .filter((record) => record.userId === userId)
      .map(clone);
  }

  async update(record: ApiKeyRecord): Promise<void> {
    if (this.records.has(record.id)) {
      this.records.set(record.id, clone(record));
      this.persist();
    }
  }
}
