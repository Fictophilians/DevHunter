import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { createRateLimiter } from "./rateLimit.ts";

async function withLimiter(
  limiter: ReturnType<typeof createRateLimiter>,
  fn: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  app.set("trust proxy", 1);
  app.post("/login", limiter, (_req, res) => {
    res.json({ ok: true });
  });

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const srv = app.listen(0, () => resolve(srv));
  });
  const { port } = server.address() as AddressInfo;

  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test("createRateLimiter allows up to max requests, returns 429 after limit, and resets after window", async () => {
  let time = 1_000_000;
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    now: () => time,
  });

  await withLimiter(limiter, async (base) => {
    const first = await fetch(`${base}/login`, { method: "POST" });
    const second = await fetch(`${base}/login`, { method: "POST" });
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);

    time += 10_000;
    const blocked = await fetch(`${base}/login`, { method: "POST" });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get("retry-after"), "50");
    assert.deepEqual(await blocked.json(), {
      error: "Terlalu banyak percobaan login. Coba lagi beberapa menit lagi.",
    });

    // Different client IP (via X-Forwarded-For with trust proxy) gets its own bucket
    const otherIp = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "203.0.113.9" },
    });
    assert.equal(otherIp.status, 200);

    // Advance past original window expiry -> original IP can log in again
    time += 50_001;
    const reset = await fetch(`${base}/login`, { method: "POST" });
    assert.equal(reset.status, 200);
  });
});

test("createRateLimiter fails closed when maxBuckets is saturated and recovers after expiry", async () => {
  let time = 1_000_000;
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 1,
    maxBuckets: 2,
    now: () => time,
  });

  await withLimiter(limiter, async (base) => {
    const ip1 = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "198.51.100.1" },
    });
    const ip2 = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "198.51.100.2" },
    });
    assert.equal(ip1.status, 200);
    assert.equal(ip2.status, 200);

    // A 3rd distinct IP cannot evict active blocked buckets; fails closed with 429.
    const ip3 = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "198.51.100.3" },
    });
    assert.equal(ip3.status, 429);
    assert.equal(ip3.headers.get("retry-after"), "60");

    // Existing blocked IP remains blocked (not evicted).
    const ip1Again = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "198.51.100.1" },
    });
    assert.equal(ip1Again.status, 429);

    // Once window expires, pruning frees capacity for new keys.
    time += 60_001;
    const ip3AfterExpiry = await fetch(`${base}/login`, {
      method: "POST",
      headers: { "X-Forwarded-For": "198.51.100.3" },
    });
    assert.equal(ip3AfterExpiry.status, 200);
  });
});
