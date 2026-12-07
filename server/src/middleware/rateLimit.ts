import type { Request, RequestHandler } from "express";

export type RateLimitOptions = {
  windowMs: number;
  max: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
  now?: () => number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const MAX_BUCKETS = 1000;

/**
 * Lightweight in-memory fixed-window rate limiter to protect CPU-heavy endpoints
 * (such as scrypt login verification) on serverless instances.
 */
export function createRateLimiter({
  windowMs,
  max,
  message = "Terlalu banyak percobaan login. Coba lagi beberapa menit lagi.",
  keyGenerator = (req) => req.ip || req.socket.remoteAddress || "unknown",
  now = Date.now,
}: RateLimitOptions): RequestHandler {
  const buckets = new Map<string, Bucket>();

  function pruneExpired(currentTime: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= currentTime) {
        buckets.delete(key);
      }
    }
  }

  return (req, res, next) => {
    const currentTime = now();
    const key = keyGenerator(req);
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= currentTime) {
      if (buckets.size >= MAX_BUCKETS) {
        pruneExpired(currentTime);
      }
      if (buckets.size >= MAX_BUCKETS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
      buckets.set(key, { count: 1, resetAt: currentTime + windowMs });
      next();
      return;
    }

    if (existing.count >= max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - currentTime) / 1000));
      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({ error: message });
      return;
    }

    existing.count += 1;
    next();
  };
}
