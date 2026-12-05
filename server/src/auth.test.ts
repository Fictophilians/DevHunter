import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { apiKeyGate } from "./auth.ts";

async function withServer(
  key: string | undefined,
  fn: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  // Mirrors index.ts: the gate mounts at /api, health is exempt.
  app.use("/api", apiKeyGate(key));
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.get("/api/applications", (_req, res) => res.json([]));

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

const get = (url: string, key?: string) =>
  fetch(url, { headers: key === undefined ? {} : { "x-api-key": key } });

test("rejects a request with no key", async () => {
  await withServer("secret", async (base) => {
    const res = await get(`${base}/api/applications`);
    assert.equal(res.status, 401);
    assert.deepEqual(await res.json(), { error: "Unauthorized" });
  });
});

test("rejects a wrong key", async () => {
  await withServer("secret", async (base) => {
    const res = await get(`${base}/api/applications`, "guess");
    assert.equal(res.status, 401);
  });
});

test("accepts the correct key", async () => {
  await withServer("secret", async (base) => {
    const res = await get(`${base}/api/applications`, "secret");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
  });
});

test("leaves /api/health open without a key", async () => {
  await withServer("secret", async (base) => {
    const res = await get(`${base}/api/health`);
    assert.equal(res.status, 200);
  });
});

test("fails loudly when API_KEY is unset", async () => {
  await withServer(undefined, async (base) => {
    const res = await get(`${base}/api/applications`, "");
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "API_KEY is not configured" });
  });
});