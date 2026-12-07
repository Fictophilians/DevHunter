import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { prisma } from "./db.ts";

const scrypt = promisify(scryptCb);

export const SESSION_COOKIE = "dh_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const KEY_LEN = 64;
const DUMMY_SALT = "00000000000000000000000000000000";

const loginSchema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(200),
});

export type PublicUser = { id: string; username: string };
export type AuthUser = PublicUser & { passwordHash: string };
export type AuthSession = { id: string; expiresAt: Date; user: PublicUser };

export type AuthRepo = {
  findUserByUsername: (username: string) => Promise<AuthUser | null>;
  createUser: (data: { username: string; passwordHash: string }) => Promise<AuthUser>;
  createSession: (data: { tokenHash: string; userId: string; expiresAt: Date }) => Promise<unknown>;
  findSessionByTokenHash: (tokenHash: string) => Promise<AuthSession | null>;
  deleteSessionsByTokenHash: (tokenHash: string) => Promise<unknown>;
};

export const defaultAuthRepo: AuthRepo = {
  findUserByUsername: (username) => prisma.user.findUnique({ where: { username } }),
  createUser: (data) => prisma.user.create({ data }),
  createSession: (data) => prisma.session.create({ data }),
  findSessionByTokenHash: (tokenHash) =>
    prisma.session.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        expiresAt: true,
        user: { select: { id: true, username: true } },
      },
    }),
  deleteSessionsByTokenHash: (tokenHash) =>
    prisma.session.deleteMany({ where: { tokenHash } }),
};

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, KEY_LEN)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const derived = (await scrypt(password, salt, expected.length)) as Buffer;
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key !== name) continue;
    const raw = part.slice(idx + 1).trim();
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return undefined;
}

function cookieOptions(isProd: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isProd,
  };
}

export async function ensureAdminUser(
  username = process.env.ADMIN_USERNAME,
  password = process.env.ADMIN_PASSWORD,
  repo: AuthRepo = defaultAuthRepo,
): Promise<void> {
  const cleanUser = username?.trim();
  if (!cleanUser || !password) {
    console.warn("ADMIN_USERNAME or ADMIN_PASSWORD is not set; skipping admin seed.");
    return;
  }
  const existing = await repo.findUserByUsername(cleanUser);
  if (existing) return;
  const passwordHash = await hashPassword(password);
  await repo.createUser({ username: cleanUser, passwordHash });
}

const PUBLIC_PATHS = new Set(["/health", "/auth/login", "/auth/logout"]);

export function requireSession(
  repo: AuthRepo = defaultAuthRepo,
  isProd = process.env.NODE_ENV === "production",
): RequestHandler {
  return async (req, res, next) => {
    if (PUBLIC_PATHS.has(req.path)) {
      next();
      return;
    }

    const token = readCookie(req.get("cookie"), SESSION_COOKIE);
    if (!token) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const tokenHash = hashToken(token);
    const session = await repo.findSessionByTokenHash(tokenHash);
    if (!session) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await repo.deleteSessionsByTokenHash(tokenHash);
      res.clearCookie(SESSION_COOKIE, cookieOptions(isProd));
      res.status(401).json({ error: "Session expired" });
      return;
    }

    res.locals.user = session.user;
    next();
  };
}

export function createAuthRouter(
  repo: AuthRepo = defaultAuthRepo,
  isProd = process.env.NODE_ENV === "production",
) {
  const router = Router();

  router.post("/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Username dan password wajib diisi" });
      return;
    }

    const { username, password } = parsed.data;
    const user = await repo.findUserByUsername(username);
    if (!user) {
      // Constant-work dummy scrypt so invalid usernames take similar time.
      await scrypt(password, DUMMY_SALT, KEY_LEN);
      res.status(401).json({ error: "Username atau password salah" });
      return;
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Username atau password salah" });
      return;
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await repo.createSession({ tokenHash: hashToken(token), userId: user.id, expiresAt });

    res.cookie(SESSION_COOKIE, token, {
      ...cookieOptions(isProd),
      maxAge: SESSION_TTL_MS,
    });
    res.json({ user: { id: user.id, username: user.username } });
  });

  router.post("/logout", async (req, res) => {
    const token = readCookie(req.get("cookie"), SESSION_COOKIE);
    if (token) {
      await repo.deleteSessionsByTokenHash(hashToken(token));
    }
    res.clearCookie(SESSION_COOKIE, cookieOptions(isProd));
    res.status(204).end();
  });

  router.get("/me", (_req, res) => {
    res.json({ user: res.locals.user as PublicUser });
  });

  return router;
}
