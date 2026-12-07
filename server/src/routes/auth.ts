import { randomBytes } from "node:crypto";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { prisma } from "../config/db.ts";
import { verifyPassword } from "../lib/password.ts";
import {
  cookieOptions,
  defaultSessionRepo,
  hashToken,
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

export type AuthUser = PublicUser & { passwordHash: string };

export type AuthRouterRepo = {
  findUserByUsername: (username: string) => Promise<AuthUser | null>;
  createSession: (data: { tokenHash: string; userId: string; expiresAt: Date }) => Promise<unknown>;
  deleteSessionsByTokenHash: (tokenHash: string) => Promise<unknown>;
};

export const defaultAuthRepo: AuthRouterRepo = {
  findUserByUsername: (username) => prisma.user.findUnique({ where: { username } }),
  createSession: (data) => prisma.session.create({ data }),
  deleteSessionsByTokenHash: defaultSessionRepo.deleteSessionsByTokenHash,
};

export function createAuthRouter(
  repo: AuthRouterRepo = defaultAuthRepo,
  isProd = process.env.NODE_ENV === "production",
  loginRateLimiter: RequestHandler = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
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
