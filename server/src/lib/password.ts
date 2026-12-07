import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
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

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, hashHex] = stored.split(":");
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const derived = (await scrypt(password, salt, expected.length)) as Buffer;
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

/** Constant-work dummy scrypt so invalid usernames take similar time to real ones. */
export async function burnPasswordWork(password: string): Promise<void> {
  await scrypt(password, DUMMY_SALT, PASSWORD_KEY_LEN);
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
  await repo.createUser({ username: cleanUser, passwordHash });
}
