import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { errorHandler } from "./errorHandler.ts";

async function withTestApp(
  configure: (app: express.Express) => void,
  fn: (baseUrl: string) => Promise<void>,
) {
  const app = express();
  configure(app);
  app.use(errorHandler);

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

test("errorHandler returns 400 for malformed JSON, 4xx for statusCode errors, and 500 for unexpected errors", async () => {
  await withTestApp(
    (app) => {
      app.use(express.json());
      app.post("/json", (_req, res) => res.json({ ok: true }));
      app.get("/too-large", () => {
        throw Object.assign(new Error("too large"), { statusCode: 413 });
      });
      app.get("/boom", () => {
        throw new Error("unexpected");
      });
    },
    async (base) => {
      const badJson = await fetch(`${base}/json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not-json",
      });
      assert.equal(badJson.status, 400);
      assert.deepEqual(await badJson.json(), { error: "Invalid request body" });

      const tooLarge = await fetch(`${base}/too-large`);
      assert.equal(tooLarge.status, 413);
      assert.deepEqual(await tooLarge.json(), { error: "Request error" });

      const boom = await fetch(`${base}/boom`);
      assert.equal(boom.status, 500);
      assert.deepEqual(await boom.json(), { error: "Internal server error" });
    },
  );
});
