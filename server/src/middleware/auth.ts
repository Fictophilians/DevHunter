import { createHash } from "node:crypto";
import type { RequestHandler } from "express";
import { prisma } from "../config/db.ts";

export const SESSION_COOKIE = "dh_session";
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type PublicUser = { id: string; username: string };
export type AuthSession = { id: string; expiresAt: Date; user: PublicUser };

export type SessionRepo = {
  findSessionByTokenHash: (tokenHash: string) => Promise<AuthSession | null>;
  deleteSessionsByTokenHash: (tokenHash: string) => Promise<unknown>;
};

export const defaultSessionRepo: SessionRepo = {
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

export const IS_PRODUCTION = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

export function cookieOptions(isProd: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: isProd,
  };
}

const PUBLIC_PATHS = new Set(["/health", "/auth/login", "/auth/register", "/auth/logout"]);

export function requireSession(
  repo: SessionRepo = defaultSessionRepo,
  isProd = IS_PRODUCTION,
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
