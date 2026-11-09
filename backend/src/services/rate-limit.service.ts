import { Redis } from "ioredis";
import { logger } from "../utils/logger.js";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

export interface RateLimitStore {
  check(keyId: string, limitPerMinute: number): Promise<RateLimitResult>;
}

interface WindowState {
  windowStart: number;
  count: number;
}

const WINDOW_MS = 60_000;

export class InMemoryRateLimitStore implements RateLimitStore {
  private readonly windows = new Map<string, WindowState>();

  constructor(private readonly now: () => number = Date.now) {}

  async check(
    keyId: string,
    limitPerMinute: number,
  ): Promise<RateLimitResult> {
    const now = this.now();
    const windowStart = Math.floor(now / WINDOW_MS) * WINDOW_MS;
    const state = this.windows.get(keyId);

    if (!state || state.windowStart !== windowStart) {
      this.windows.set(keyId, { windowStart, count: 1 });
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, limitPerMinute - 1),
      };
    }

    if (state.count >= limitPerMinute) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((windowStart + WINDOW_MS - now) / 1000),
      );
      return { allowed: false, retryAfterSeconds, remaining: 0 };
    }

    state.count += 1;
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, limitPerMinute - state.count),
    };
  }
}

export interface RedisEvalClient {
  eval(
    script: string,
    numKeys: number,
    ...args: (string | number)[]
  ): Promise<unknown>;
}

const REDIS_RATE_LIMIT_SCRIPT = `
local current = tonumber(redis.call("GET", KEYS[1]) or "0")
local limit = tonumber(ARGV[1])
if current >= limit then
  local ttl = redis.call("PTTL", KEYS[1])
  if ttl < 0 then ttl = tonumber(ARGV[2]) end
  return {0, ttl, current}
end
current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("PEXPIRE", KEYS[1], ARGV[2])
end
return {1, redis.call("PTTL", KEYS[1]), current}
`;

export class RedisRateLimitStore implements RateLimitStore {
  constructor(private readonly client: RedisEvalClient) {}

  async check(
    keyId: string,
    limitPerMinute: number,
  ): Promise<RateLimitResult> {
    try {
      const raw = await this.client.eval(
        REDIS_RATE_LIMIT_SCRIPT,
        1,
        `openlink:ratelimit:${keyId}`,
        String(limitPerMinute),
        String(WINDOW_MS),
      );
      const values = Array.isArray(raw) ? raw : [];
      const allowed = Number(values[0] ?? 0) === 1;
      const ttlMs = Number(values[1] ?? WINDOW_MS);
      const count = Number(values[2] ?? 0);
      return {
        allowed,
        retryAfterSeconds: allowed
          ? 0
          : Math.max(1, Math.ceil(ttlMs / 1000)),
        remaining: Math.max(0, limitPerMinute - count),
      };
    } catch (error) {
      logger.error("rate_limit_redis_failed", {
        detail: error instanceof Error ? error.message : String(error),
      });
      return { allowed: true, retryAfterSeconds: 0, remaining: 0 };
    }
  }
}

export class RateLimitService {
  private readonly store: RateLimitStore;

  constructor(storeOrNow: RateLimitStore | (() => number) = new InMemoryRateLimitStore()) {
    this.store =
      typeof storeOrNow === "function"
        ? new InMemoryRateLimitStore(storeOrNow)
        : storeOrNow;
  }

  check(keyId: string, limitPerMinute: number): Promise<RateLimitResult> {
    return this.store.check(keyId, limitPerMinute);
  }
}

export const createDefaultRateLimitService = (): RateLimitService => {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    return new RateLimitService();
  }
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: true,
    connectTimeout: 3_000,
    commandTimeout: 1_000,
  });
  client.on("error", (error) => {
    logger.error("redis_connection_failed", {
      detail: error instanceof Error ? error.message : String(error),
    });
  });
  return new RateLimitService(new RedisRateLimitStore(client));
};
