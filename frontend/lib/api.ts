import { createClient } from "@/utils/supabase/client";
import { API_BASE_URL } from "@/lib/api-url";

// Backend origin without a trailing "/api", so request paths below
// ("/api/usage/summary", ...) never become "/api/api/...".
export const API_URL = API_BASE_URL;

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

let refreshInFlight: Promise<string | null> | null = null;

/**
 * Refresh the Supabase session at most once at a time. The dashboard fires
 * several requests in parallel, and each 401 would otherwise trigger its own
 * refresh (rotating the refresh token multiple times).
 */
function refreshAccessToken(
  supabase: ReturnType<typeof createClient>,
): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = supabase.auth
      .refreshSession()
      .then(({ data }) => data.session?.access_token ?? null)
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function fetchWithSession(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token ?? (await refreshAccessToken(supabase));
  if (!token) {
    throw new Error("Please sign in again.");
  }
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${token}`);
  if (init.body) {
    headers.set("content-type", "application/json");
  }
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status !== 401) {
    return response;
  }

  const refreshedToken = await refreshAccessToken(supabase);
  if (!refreshedToken || refreshedToken === token) {
    return response;
  }

  headers.set("authorization", `Bearer ${refreshedToken}`);
  return fetch(`${API_URL}${path}`, { ...init, headers });
}
