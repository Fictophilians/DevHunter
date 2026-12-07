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

// Only trust reverse-proxy headers when explicitly configured or deployed on Vercel.
if (process.env.VERCEL || process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY || 1));
}

function resolveAllowedOrigins(): string[] {
  const configured = (process.env.CLIENT_ORIGIN ?? "")
    .split(",")
    .map((value) => value.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const vercelHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]
    .filter((value): value is string => Boolean(value))
    .map((host) => `https://${host.replace(/\/$/, "")}`);

  const base = configured.length > 0 ? configured : process.env.VERCEL ? [] : ["http://localhost:5173"];
  return [...new Set([...base, ...vercelHosts])];
}

const origins = resolveAllowedOrigins();
app.use(
  cors({
    origin: origins.length > 0 ? origins : false,
    credentials: true,
    exposedHeaders: ["Retry-After"],
  }),
);

let seedPromise: Promise<void> | null = null;
function ensureAdminOnce(): Promise<void> {
  seedPromise ??= ensureAdminUser().catch((err) => {
    seedPromise = null;
    throw err;
  });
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

app.post("/api/auth/login", async (_req, _res, next) => {
  await ensureAdminOnce();
  next();
});
app.use("/api/auth", createAuthRouter());
app.use("/api/applications", applications);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

async function start() {
  await ensureAdminOnce();
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
}

if (!process.env.VERCEL) {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

export default app;
