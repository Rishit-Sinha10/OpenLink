export interface ApiKeyRecord {
  id: string;
  userId: string;
  name: string;
  keyHash: string;
  prefix: string;
  last4: string;
  rateLimitPerMinute: number | null;
  dailyRequestQuota: number | null;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface ApiKeyMetadata {
  id: string;
  name: string;
  prefix: string;
  last4: string;
  rateLimitPerMinute: number | null;
  dailyRequestQuota: number | null;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface CreatedApiKey {
  secret: string;
  key: ApiKeyMetadata;
}

export interface ApiKeyUpdate {
  name?: string | undefined;
  rateLimitPerMinute?: number | null | undefined;
  dailyRequestQuota?: number | null | undefined;
}
