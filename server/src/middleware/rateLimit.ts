import type { Request, RequestHandler } from "express";

export type RateLimitOptions = {
  windowMs: number;
  max: number;
  maxBuckets?: number;
  message?: string;
  keyGenerator?: (req: Request) => string;
  now?: () => number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const DEFAULT_MAX_BUCKETS = 1000;

/**
 * Lightweight per-instance fixed-window rate limiter for CPU-heavy endpoints
 * (such as scrypt login verification). Bounds memory and fails closed if full
 * after pruning expired buckets so rotating keys cannot flush active blocks.
 */
export function createRateLimiter({
  windowMs,
  max,
  maxBuckets = DEFAULT_MAX_BUCKETS,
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
      if (existing) buckets.delete(key);

      if (buckets.size >= maxBuckets) {
        pruneExpired(currentTime);
      }
      if (buckets.size >= maxBuckets) {
        res.setHeader("Retry-After", String(Math.max(1, Math.ceil(windowMs / 1000))));
        res.status(429).json({ error: message });
        return;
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
