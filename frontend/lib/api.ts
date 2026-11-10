import { createClient } from "@/utils/supabase/client";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface RequestRecord {
  requestId: string;
  userId: string;
  apiKeyId: string;
  endpoint: string;
  provider: string;
  model: string | null;
  status: number;
  errorCode: string | null;
  latencyMs: number;
  totalTokens: number | null;
  createdAt: string;
}

export interface RequestListResponse {
  requests: RequestRecord[];
  total: number;
  limit: number;
  offset: number;
}

export interface UsageByProvider {
  provider: string;
  requests: number;
  errors: number;
  totalTokens: number;
  averageLatencyMs: number;
}

export interface UsageByStatus {
  status: number;
  requests: number;
}

export interface UsageSummary {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageLatencyMs: number;
  totalTokens: number;
  byProvider: UsageByProvider[];
  byStatus: UsageByStatus[];
}

export type UsageRange = "1h" | "24h" | "7d" | "30d";

export interface UsageTimeseriesPoint {
  bucketStart: string;
  requests: number;
  errors: number;
  averageLatencyMs: number;
  totalTokens: number;
}

export interface UsageTimeseries {
  range: UsageRange;
  bucketMs: number;
  points: UsageTimeseriesPoint[];
}

export interface UsageByApiKey {
  apiKeyId: string;
  requests: number;
  errors: number;
  totalTokens: number;
  averageLatencyMs: number;
  lastUsedAt: string | null;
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

export interface ApiKeyListResponse {
  keys: ApiKeyMetadata[];
}

export interface CreatedApiKey {
  secret: string;
  key: ApiKeyMetadata;
}

export interface ApiKeyResponse {
  key: ApiKeyMetadata;
}

export interface GatewayProvider {
  id: string;
  name: string;
  model: string;
  configured: boolean;
  envKey: string;
}

export interface GatewayModel {
  id: string;
  label: string;
  provider: string;
  isDefault: boolean;
}

export interface GatewayConfig {
  providers: GatewayProvider[];
  models: GatewayModel[];
  limits: {
    defaultRateLimitPerMinute: number;
    defaultDailyRequestQuota: number;
  };
  runtime: {
    persistence: "postgres" | "file";
    rateLimitStore: "redis" | "memory";
    endpoint: string;
  };
}

export async function fetchWithSession(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error("Please sign in again.");
  }
  const headers: Record<string, string> = {
    authorization: `Bearer ${token}`,
  };
  if (init.body) {
    headers["content-type"] = "application/json";
  }
  if (init.headers) {
    for (const [name, value] of Object.entries(
      init.headers as Record<string, string>,
    )) {
      headers[name] = value;
    }
  }
  return fetch(`${API_URL}${path}`, { ...init, headers });
}
