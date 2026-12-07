import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const httpErr = err as { status?: number; statusCode?: number } | null;
  const status = httpErr?.status ?? httpErr?.statusCode;
  if (status && status >= 400 && status < 500) {
    res.status(status).json({ error: status === 400 ? "Invalid request body" : "Request error" });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
};
