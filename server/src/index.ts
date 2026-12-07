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

// Comma-separated allowlist. Dev default covers the Vite server.
const origins = (process.env.CLIENT_ORIGIN ?? "http://localhost:5173")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

app.use(cors({ origin: origins, credentials: true }));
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

app.use("/api/auth", createAuthRouter());
app.use("/api/applications", applications);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

async function start() {
  await ensureAdminUser();
  app.listen(port, () => console.log(`API on http://localhost:${port}`));
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
