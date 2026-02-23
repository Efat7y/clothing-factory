import type { H3Event } from "h3";

type RateLimitOptions = {
  windowMs: number;
  max: number;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitBucket>();

const cleanupExpired = (now: number) => {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
};

export const getClientIp = (event: H3Event) => {
  return getRequestIP(event, { xForwardedFor: true }) || "unknown";
};

export const enforceRateLimit = (
  event: H3Event,
  key: string,
  options: RateLimitOptions,
) => {
  const now = Date.now();
  cleanupExpired(now);

  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return;
  }

  if (current.count >= options.max) {
    throw createError({
      statusCode: 429,
      statusMessage: "Too many requests. Please try again shortly.",
    });
  }

  current.count += 1;
  buckets.set(key, current);
};
