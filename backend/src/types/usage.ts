export interface UsageRecord {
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

export type UsageRecordInput = Omit<UsageRecord, "createdAt">;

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

export const USAGE_RANGES = ["1h", "24h", "7d", "30d"] as const;
export type UsageRange = (typeof USAGE_RANGES)[number];

export interface UsageListQuery {
  limit: number;
  offset: number;
  status?: number | undefined;
  provider?: string | undefined;
  failed?: boolean | undefined;
}

export interface UsageListResult {
  requests: UsageRecord[];
  total: number;
  limit: number;
  offset: number;
}

export interface UsageSummaryQuery {
  range?: UsageRange | undefined;
}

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
