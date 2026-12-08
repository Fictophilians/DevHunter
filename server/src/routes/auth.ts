import { randomBytes } from "node:crypto";
import { Router, type RequestHandler, type Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../config/db.ts";
import { hashPassword, verifyPassword } from "../lib/password.ts";
import {
  cookieOptions,
  defaultSessionRepo,
  hashToken,
  IS_PRODUCTION,
  readCookie,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  type PublicUser,
} from "../middleware/auth.ts";
import { createRateLimiter } from "../middleware/rateLimit.ts";

const loginSchema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(200),
});

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(32, "Username maksimal 32 karakter")
    .regex(/^[a-zA-Z0-9._-]+$/, "Username hanya boleh huruf, angka, titik, _, atau -"),
  password: z.string().min(6, "Password minimal 6 karakter").max(200),
});

export type AuthUser = PublicUser & { passwordHash: string };

export type AuthRouterRepo = {
  findUserByUsername: (username: string) => Promise<AuthUser | null>;
  createUser: (data: { username: string; passwordHash: string }) => Promise<PublicUser>;
  createSession: (data: { tokenHash: string; userId: string; expiresAt: Date }) => Promise<unknown>;
  deleteSessionsByTokenHash: (tokenHash: string) => Promise<unknown>;
};

export const defaultAuthRepo: AuthRouterRepo = {
  findUserByUsername: (username) => prisma.user.findUnique({ where: { username } }),
  createUser: (data) =>
    prisma.user.create({
      data,
      select: { id: true, username: true },
    }),
  createSession: (data) => prisma.session.create({ data }),
  deleteSessionsByTokenHash: defaultSessionRepo.deleteSessionsByTokenHash,
};

async function issueSessionCookie(
  repo: Pick<AuthRouterRepo, "createSession">,
  res: Response,
  user: PublicUser,
  isProd: boolean,
) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await repo.createSession({ tokenHash: hashToken(token), userId: user.id, expiresAt });

  res.cookie(SESSION_COOKIE, token, {
    ...cookieOptions(isProd),
    maxAge: SESSION_TTL_MS,
  });
}

export function createAuthRouter(
  repo: AuthRouterRepo = defaultAuthRepo,
  isProd = IS_PRODUCTION,
  loginRateLimiter: RequestHandler = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
  }),
  registerRateLimiter: RequestHandler = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: "Terlalu banyak percobaan pendaftaran. Coba lagi beberapa menit lagi.",
  }),
) {
  const router = Router();

  router.post("/login", loginRateLimiter, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Username dan password wajib diisi" });
      return;
    }

    const { username, password } = parsed.data;
    const user = await repo.findUserByUsername(username);
    const valid = await verifyPassword(password, user?.passwordHash);
    if (!user || !valid) {
      res.status(401).json({ error: "Username atau password salah" });
      return;
    }

    const publicUser = { id: user.id, username: user.username };
    await issueSessionCookie(repo, res, publicUser, isProd);
    res.json({ user: publicUser });
  });

  router.post("/register", registerRateLimiter, async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid" });
      return;
    }

    const { username, password } = parsed.data;
    const existing = await repo.findUserByUsername(username);
    if (existing) {
      res.status(409).json({ error: "Username sudah dipakai" });
      return;
    }

    const passwordHash = await hashPassword(password);
    let user: PublicUser;
    try {
      user = await repo.createUser({ username, passwordHash });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        res.status(409).json({ error: "Username sudah dipakai" });
        return;
      }
      throw err;
    }

    await issueSessionCookie(repo, res, user, isProd);
    res.status(201).json({ user });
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
