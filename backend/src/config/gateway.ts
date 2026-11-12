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

const positiveInteger = (
  value: string | undefined,
  fallback: number,
): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.floor(parsed)
    : fallback;
};

export const getGatewayConfig = (): GatewayConfig => {
  const geminiModel = process.env.GEMINI_MODEL ?? "gemini-3.6-flash";
  const sarvamModel =
    process.env.SARVAM_MODEL?.trim() || "sarvam-105b";

  const providers: GatewayProvider[] = [
    {
      id: "gemini",
      name: "Google Gemini",
      model: geminiModel,
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      envKey: "GEMINI_API_KEY",
    },
    {
      id: "sarvam",
      name: "Sarvam AI",
      model: sarvamModel,
      configured: Boolean(process.env.SARVAM_API_KEY?.trim()),
      envKey: "SARVAM_API_KEY",
    },
  ];

  return {
    providers,
    models: providers.map((provider) => ({
      id: provider.model,
      label: provider.model,
      provider: provider.id,
      isDefault: true,
    })),
    limits: {
      defaultRateLimitPerMinute: positiveInteger(
        process.env.DEFAULT_RATE_LIMIT_PER_MINUTE,
        60,
      ),
      defaultDailyRequestQuota: positiveInteger(
        process.env.DEFAULT_DAILY_REQUEST_QUOTA,
        1000,
      ),
    },
    runtime: {
      persistence: process.env.DATABASE_URL?.trim() ? "postgres" : "file",
      rateLimitStore: process.env.REDIS_URL?.trim() ? "redis" : "memory",
      endpoint: "/api/v1/generate",
    },
  };
};

export { positiveInteger };
