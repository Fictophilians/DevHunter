import type { RequestHandler } from "express";

/**
 * Requires `x-api-key` to match `expected`. `/api/health` stays public so
 * uptime checks and Render's health probe keep working.
 *
 * The key is also bundled into the client, so this filters scanners and bots,
 * not a determined attacker. Real auth would need sessions — out of scope.
 */
export function apiKeyGate(expected: string | undefined): RequestHandler {
  return (req, res, next) => {
    if (req.path === "/health") {
      next();
      return;
    }
    if (!expected) {
      res.status(500).json({ error: "API_KEY is not configured" });
      return;
    }
    if (req.get("x-api-key") !== expected) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  };
}