import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/db.ts";

const scrypt = promisify(scryptCb);

export const PASSWORD_KEY_LEN = 64;
const DUMMY_SALT = "00000000000000000000000000000000";

export type UserSeedRepo = {
  findUserByUsername: (username: string) => Promise<{ id: string } | null>;
  createUser: (data: { username: string; passwordHash: string }) => Promise<unknown>;
};

const defaultSeedRepo: UserSeedRepo = {
  findUserByUsername: (username) =>
    prisma.user.findUnique({ where: { username }, select: { id: true } }),
  createUser: (data) => prisma.user.create({ data }),
};

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, PASSWORD_KEY_LEN)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

/**
 * Verifies a password against a stored `salt:hash` string in constant work:
 * missing or malformed hashes still run `scrypt` against a dummy salt so
 * invalid usernames do not short-circuit noticeably faster.
 */
export async function verifyPassword(
  password: string,
  stored: string | undefined,
): Promise<boolean> {
  const [salt, hashHex] = stored?.split(":") ?? [];
  const expected = hashHex ? Buffer.from(hashHex, "hex") : Buffer.alloc(0);

  if (!salt || expected.length !== PASSWORD_KEY_LEN) {
    await scrypt(password, DUMMY_SALT, PASSWORD_KEY_LEN);
    return false;
  }

  const derived = (await scrypt(password, salt, PASSWORD_KEY_LEN)) as Buffer;
  return timingSafeEqual(derived, expected);
}

export async function ensureAdminUser(
  username = process.env.ADMIN_USERNAME,
  password = process.env.ADMIN_PASSWORD,
  repo: UserSeedRepo = defaultSeedRepo,
): Promise<void> {
  const cleanUser = username?.trim();
  if (!cleanUser || !password) {
    console.warn("ADMIN_USERNAME or ADMIN_PASSWORD is not set; skipping admin seed.");
    return;
  }
  const existing = await repo.findUserByUsername(cleanUser);
  if (existing) return;
  const passwordHash = await hashPassword(password);
  try {
    await repo.createUser({ username: cleanUser, passwordHash });
  } catch (err) {
    // Concurrent cold starts may race to seed the same admin user.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return;
    }
    throw err;
  }
}
