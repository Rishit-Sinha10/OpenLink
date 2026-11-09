import { describe, expect, it } from "vitest";
import {
  InMemoryRateLimitStore,
  RateLimitService,
  RedisRateLimitStore,
  type RedisEvalClient,
} from "./rate-limit.service.js";

describe("InMemoryRateLimitStore", () => {
  it("allows up to the limit and rejects the next request", async () => {
    const now = Date.parse("2026-01-01T00:00:00.000Z");
    const service = new RateLimitService(new InMemoryRateLimitStore(() => now));

    expect(await service.check("key-1", 2)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(await service.check("key-1", 2)).toMatchObject({
      allowed: true,
      remaining: 0,
    });
    const rejected = await service.check("key-1", 2);
    expect(rejected.allowed).toBe(false);
    expect(rejected.retryAfterSeconds).toBe(60);
  });
});

describe("RedisRateLimitStore", () => {
  it("uses the atomic counter result", async () => {
    const calls: unknown[][] = [];
    const client: RedisEvalClient = {
      async eval(_script, numKeys, ...args) {
        calls.push([numKeys, ...args]);
        return [1, 59_000, 2];
      },
    };
    const result = await new RedisRateLimitStore(client).check("key-1", 5);
    expect(result).toEqual({
      allowed: true,
      retryAfterSeconds: 0,
      remaining: 3,
    });
    expect(calls[0]).toEqual([
      1,
      "openlink:ratelimit:key-1",
      "5",
      "60000",
    ]);
  });

  it("reports retry-after when the window is exhausted", async () => {
    const client: RedisEvalClient = {
      async eval() {
        return [0, 1_500, 5];
      },
    };
    const result = await new RedisRateLimitStore(client).check("key-1", 5);
    expect(result).toEqual({
      allowed: false,
      retryAfterSeconds: 2,
      remaining: 0,
    });
  });

  it("fails open when Redis is unavailable", async () => {
    const client: RedisEvalClient = {
      async eval() {
        throw new Error("connection refused");
      },
    };
    const result = await new RedisRateLimitStore(client).check("key-1", 5);
    expect(result.allowed).toBe(true);
  });
});
