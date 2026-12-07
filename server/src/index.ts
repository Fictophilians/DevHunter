import express from "express";
import cors from "cors";
import { prisma } from "./config/db.ts";
import { ensureAdminUser } from "./lib/password.ts";
import { requireSession } from "./middleware/auth.ts";
import { errorHandler } from "./middleware/errorHandler.ts";
import { applications } from "./routes/applications.ts";
import { createAuthRouter } from "./routes/auth.ts";

const app = express();
const port = Number(process.env.PORT ?? 4000);

// Trust Vercel / reverse-proxy headers so req.ip works for login rate limiting.
app.set("trust proxy", 1);

function resolveAllowedOrigins(): string[] {
  const configured = (process.env.CLIENT_ORIGIN ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter((value): value is string => Boolean(value))
    .map((host) => `https://${host}`);

  if (configured.length > 0) {
    return [...configured, ...vercelHosts];
  }
  return process.env.VERCEL ? vercelHosts : ["http://localhost:5173", ...vercelHosts];
}

const origins = resolveAllowedOrigins();
if (origins.length > 0) {
  app.use(cors({ origin: origins, credentials: true }));
}

let seedPromise: Promise<void> | null = null;
function ensureAdminOnce(): Promise<void> {
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    return Promise.resolve();
  }
  if (!seedPromise) {
    seedPromise = ensureAdminUser().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

app.use(express.json());
app.use("/api", requireSession());

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true, db: "up" });
  } catch {
    res.status(503).json({ ok: false, db: "down" });
  }
});

app.use(
  "/api/auth",
  async (_req, _res, next) => {
    await ensureAdminOnce();
    next();
  },
  createAuthRouter(),
);
app.use("/api/applications", applications);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

async function start() {
  await ensureAdminUser();
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

export default app;
