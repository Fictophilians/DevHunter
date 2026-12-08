import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { Prisma } from "@prisma/client";
import { ensureAdminUser, hashPassword, verifyPassword, type UserSeedRepo } from "../lib/password.ts";
import { hashToken, readCookie, requireSession, type AuthSession, type SessionRepo } from "../middleware/auth.ts";
import { createRateLimiter } from "../middleware/rateLimit.ts";
import { createAuthRouter, type AuthRouterRepo, type AuthUser } from "./auth.ts";

function makeMemoryRepo(initialUsers: AuthUser[] = []) {
  const users = [...initialUsers];
  const sessions = new Map<string, AuthSession>();

  const repo: AuthRouterRepo & SessionRepo & UserSeedRepo = {
    findUserByUsername: async (username) =>
      users.find((u) => u.username === username) ?? null,
    createUser: async ({ username, passwordHash }) => {
      const user: AuthUser = { id: `user-${users.length + 1}`, username, passwordHash };
      users.push(user);
      return { id: user.id, username: user.username };
    },
    createSession: async ({ tokenHash, userId, expiresAt }) => {
      const user = users.find((u) => u.id === userId);
      if (!user) throw new Error("Missing user");
      sessions.set(tokenHash, {
        id: `sess-${sessions.size + 1}`,
        expiresAt,
        user: { id: user.id, username: user.username },
      });
    },
    findSessionByTokenHash: async (tokenHash) => sessions.get(tokenHash) ?? null,
    deleteSessionsByTokenHash: async (tokenHash) => {
      sessions.delete(tokenHash);
    },
  };

  return { repo, users, sessions };
}

async function withServer(
  repo: AuthRouterRepo & SessionRepo,
  isProd: boolean,
  fn: (baseUrl: string) => Promise<void>,
  loginLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }),
  registerLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5 }),
) {
  const app = express();
  app.use(express.json());
  app.use("/api", requireSession(repo, isProd));
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/auth", createAuthRouter(repo, isProd, loginLimiter, registerLimiter));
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

test("hashPassword and verifyPassword use salted scrypt and reject malformed hashes", async () => {
  const hash = await hashPassword("super-secret");
  assert.ok(hash.includes(":"));
  assert.notEqual(hash, "super-secret");
  assert.equal(await verifyPassword("super-secret", hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
  assert.equal(await verifyPassword("super-secret", undefined), false);
  assert.equal(await verifyPassword("super-secret", "salt:not-hex"), false);
  assert.equal(await verifyPassword("super-secret", "salt:abcd"), false);
});

test("POST /api/auth/login rejects empty credentials with 400", async () => {
  const { repo } = makeMemoryRepo();
  await withServer(repo, false, async (base) => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "   ", password: "" }),
    });
    assert.equal(res.status, 400);
  });
});

test("readCookie extracts exact cookie name", () => {
  assert.equal(readCookie("foo=1; dh_session=abc123; bar=2", "dh_session"), "abc123");
  assert.equal(readCookie("other_dh_session=nope", "dh_session"), undefined);
});

test("ensureAdminUser seeds once and skips duplicates", async () => {
  const { repo, users } = makeMemoryRepo();
  await ensureAdminUser("admin", "pw123", repo);
  await ensureAdminUser("admin", "pw123", repo);
  assert.equal(users.length, 1);
  assert.equal(await verifyPassword("pw123", users[0]!.passwordHash), true);
});

test("ensureAdminUser ignores P2002 unique violation from concurrent cold starts", async () => {
  const racingRepo: UserSeedRepo = {
    findUserByUsername: async () => null,
    createUser: async () => {
      throw new Prisma.PrismaClientKnownRequestError("Unique constraint", {
        code: "P2002",
        clientVersion: "6.19.3",
      });
    },
  };
  await ensureAdminUser("admin", "pw123", racingRepo);
});

test("POST /api/auth/login sets HttpOnly cookie and grants access to protected routes", async () => {
  const passwordHash = await hashPassword("correct-pw");
  const { repo, sessions } = makeMemoryRepo([{ id: "u1", username: "admin", passwordHash }]);

  await withServer(repo, false, async (base) => {
    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "correct-pw" }),
    });
    assert.equal(loginRes.status, 200);
    assert.deepEqual(await loginRes.json(), { user: { id: "u1", username: "admin" } });

    const setCookie = loginRes.headers.get("set-cookie") ?? "";
    assert.match(setCookie, /dh_session=[a-f0-9]{64}/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.doesNotMatch(setCookie, /; Secure/i);

    const cookiePair = setCookie.split(";")[0]!;
    assert.equal(sessions.size, 1);

    const meRes = await fetch(`${base}/api/auth/me`, { headers: { cookie: cookiePair } });
    assert.equal(meRes.status, 200);
    assert.deepEqual(await meRes.json(), { user: { id: "u1", username: "admin" } });

    const appsRes = await fetch(`${base}/api/applications`, { headers: { cookie: cookiePair } });
    assert.equal(appsRes.status, 200);

    const logoutRes = await fetch(`${base}/api/auth/logout`, {
      method: "POST",
      headers: { cookie: cookiePair },
    });
    assert.equal(logoutRes.status, 204);
    assert.equal(sessions.size, 0);

    const afterLogout = await fetch(`${base}/api/applications`, { headers: { cookie: cookiePair } });
    assert.equal(afterLogout.status, 401);
  });
});

test("POST /api/auth/login sets Secure attribute in production", async () => {
  const passwordHash = await hashPassword("correct-pw");
  const { repo } = makeMemoryRepo([{ id: "u1", username: "admin", passwordHash }]);

  await withServer(repo, true, async (base) => {
    const res = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "correct-pw" }),
    });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("set-cookie") ?? "", /; Secure/i);
  });
});

test("POST /api/auth/login returns identical 401 for unknown user and wrong password", async () => {
  const passwordHash = await hashPassword("correct-pw");
  const { repo } = makeMemoryRepo([{ id: "u1", username: "admin", passwordHash }]);

  await withServer(repo, false, async (base) => {
    const wrongUser = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "nobody", password: "correct-pw" }),
    });
    const wrongPw = await fetch(`${base}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "nope" }),
    });
    assert.equal(wrongUser.status, 401);
    assert.equal(wrongPw.status, 401);
    assert.deepEqual(await wrongUser.json(), await wrongPw.json());
  });
});

test("requireSession leaves /api/health open and rejects missing or expired sessions", async () => {
  const { repo, sessions } = makeMemoryRepo([{ id: "u1", username: "admin", passwordHash: "x:y" }]);
  const rawToken = "expired-token";
  sessions.set(hashToken(rawToken), {
    id: "s-expired",
    expiresAt: new Date(Date.now() - 1000),
    user: { id: "u1", username: "admin" },
  });

  await withServer(repo, false, async (base) => {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);

    const noCookie = await fetch(`${base}/api/applications`);
    assert.equal(noCookie.status, 401);

    const expired = await fetch(`${base}/api/applications`, {
      headers: { cookie: `dh_session=${rawToken}` },
    });
    assert.equal(expired.status, 401);
    assert.equal(sessions.size, 0);
  });
});

test("POST /api/auth/login rate limits repeated attempts before password verification", async () => {
  const passwordHash = await hashPassword("correct-pw");
  let userLookups = 0;
  const { repo } = makeMemoryRepo([{ id: "u1", username: "admin", passwordHash }]);
  const countedRepo: AuthRouterRepo & SessionRepo = {
    ...repo,
    findUserByUsername: async (username) => {
      userLookups += 1;
      return repo.findUserByUsername(username);
    },
  };
  const strictLimiter = createRateLimiter({ windowMs: 60_000, max: 2 });

  await withServer(
    countedRepo,
    false,
    async (base) => {
      for (let i = 0; i < 2; i += 1) {
        const res = await fetch(`${base}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: "admin", password: "wrong" }),
        });
        assert.equal(res.status, 401);
      }

      const limited = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "correct-pw" }),
      });
      assert.equal(limited.status, 429);
      assert.equal(userLookups, 2);
    },
    strictLimiter,
  );
});

test("POST /api/auth/register validates input, creates user + session cookie, and rejects duplicates with 409", async () => {
  const { repo, users, sessions } = makeMemoryRepo();

  await withServer(repo, false, async (base) => {
    const badUser = await fetch(`${base}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "ab", password: "password123" }),
    });
    assert.equal(badUser.status, 400);

    const badPass = await fetch(`${base}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "adi.dev", password: "123" }),
    });
    assert.equal(badPass.status, 400);

    const created = await fetch(`${base}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "adi.dev", password: "secret-password" }),
    });
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), { user: { id: "user-1", username: "adi.dev" } });
    assert.equal(users.length, 1);
    assert.equal(await verifyPassword("secret-password", users[0]!.passwordHash), true);

    const setCookie = created.headers.get("set-cookie") ?? "";
    assert.match(setCookie, /dh_session=[a-f0-9]{64}/);
    assert.equal(sessions.size, 1);

    const cookiePair = setCookie.split(";")[0]!;
    const meRes = await fetch(`${base}/api/auth/me`, { headers: { cookie: cookiePair } });
    assert.equal(meRes.status, 200);

    const duplicate = await fetch(`${base}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "adi.dev", password: "other-password" }),
    });
    assert.equal(duplicate.status, 409);
  });
});

test("POST /api/auth/register maps P2002 unique race to 409 and enforces rate limit", async () => {
  const { repo } = makeMemoryRepo();
  const racingRepo: AuthRouterRepo & SessionRepo = {
    ...repo,
    createUser: async () => {
      throw new Prisma.PrismaClientKnownRequestError("Unique constraint", {
        code: "P2002",
        clientVersion: "6.19.3",
      });
    },
  };
  const strictRegisterLimiter = createRateLimiter({ windowMs: 60_000, max: 1 });

  await withServer(
    racingRepo,
    false,
    async (base) => {
      const first = await fetch(`${base}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "racer", password: "password123" }),
      });
      assert.equal(first.status, 409);

      const second = await fetch(`${base}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "racer2", password: "password123" }),
      });
      assert.equal(second.status, 429);
    },
    undefined,
    strictRegisterLimiter,
  );
});
