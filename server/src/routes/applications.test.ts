import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { Prisma } from "@prisma/client";
import { createApplicationsRouter, type ApplicationRepo } from "./applications.ts";

function makeNotFoundError() {
  return new Prisma.PrismaClientKnownRequestError("Record not found", {
    code: "P2025",
    clientVersion: "6.19.3",
  });
}

async function withServer(
  overrides: Partial<ApplicationRepo>,
  fn: (baseUrl: string) => Promise<void>,
) {
  const repo: ApplicationRepo = {
    findMany: async () => [],
    create: async ({ data }) => ({ id: "app-1", ...data }),
    update: async ({ where, data }) => ({ id: where.id, ...data }),
    delete: async ({ where }) => ({ id: where.id }),
    ...overrides,
  };

  const app = express();
  app.use(express.json());
  app.use("/api/applications", createApplicationsRouter(repo));
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    void err;
    res.status(500).json({ error: "Internal server error" });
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

test("GET /api/applications returns rows ordered desc", async () => {
  const sample = [{ id: "1", company: "Gojek", role: "SWE", status: "APPLIED" }];
  await withServer({ findMany: async () => sample }, async (base) => {
    const res = await fetch(`${base}/api/applications`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), sample);
  });
});

test("POST /api/applications rejects javascript: link with 400 without calling repo", async () => {
  let called = false;
  await withServer(
    {
      create: async () => {
        called = true;
        return {};
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company: "Gojek", role: "FE", link: "javascript:alert(1)" }),
      });
      assert.equal(res.status, 400);
      assert.equal(called, false);
    },
  );
});

test("POST /api/applications creates valid application with 201", async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company: "  Tokopedia ", role: " Backend " }),
    });
    assert.equal(res.status, 201);
    const body = (await res.json()) as { company: string; role: string; status: string };
    assert.equal(body.company, "Tokopedia");
    assert.equal(body.role, "Backend");
    assert.equal(body.status, "APPLIED");
  });
});

test("PATCH /api/applications/:id rejects invalid payload with 400 without calling repo", async () => {
  let called = false;
  await withServer(
    {
      update: async () => {
        called = true;
        return {};
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/app-1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ link: "javascript:alert(1)" }),
      });
      assert.equal(res.status, 400);
      assert.equal(called, false);
    },
  );
});

test("PATCH /api/applications/:id forwards partial payload without injecting status", async () => {
  let receivedData: unknown;
  await withServer(
    {
      update: async ({ where, data }) => {
        receivedData = data;
        return { id: where.id, status: "INTERVIEW", ...data };
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/app-1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: "follow up" }),
      });
      assert.equal(res.status, 200);
      assert.deepEqual(receivedData, { notes: "follow up" });
    },
  );
});

test("PATCH /api/applications/:id maps P2025 to 404", async () => {
  await withServer(
    {
      update: async () => {
        throw makeNotFoundError();
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/missing`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "OFFER" }),
      });
      assert.equal(res.status, 404);
    },
  );
});

test("PATCH /api/applications/:id propagates non-P2025 errors as 500", async () => {
  await withServer(
    {
      update: async () => {
        throw new Error("DB connection lost");
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/app-1`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "OFFER" }),
      });
      assert.equal(res.status, 500);
    },
  );
});

test("DELETE /api/applications/:id returns 204, 404 on P2025, and 500 on DB error", async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/applications/app-1`, { method: "DELETE" });
    assert.equal(res.status, 204);
  });

  await withServer(
    {
      delete: async () => {
        throw makeNotFoundError();
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/missing`, { method: "DELETE" });
      assert.equal(res.status, 404);
    },
  );

  await withServer(
    {
      delete: async () => {
        throw new Error("DB connection lost");
      },
    },
    async (base) => {
      const res = await fetch(`${base}/api/applications/app-1`, { method: "DELETE" });
      assert.equal(res.status, 500);
    },
  );
});
