import { Router } from "express";
import { z } from "zod";
import { prisma } from "./db.js";
import { applicationCreateSchema, applicationUpdateSchema } from "./schema.js";

export const applications = Router();

const idParam = z.object({ id: z.string().min(1).max(64) });

applications.get("/", async (_req, res) => {
  const rows = await prisma.application.findMany({ orderBy: { appliedAt: "desc" } });
  res.json(rows);
});

applications.post("/", async (req, res) => {
  const parsed = applicationCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: z.treeifyError(parsed.error) });
    return;
  }
  const row = await prisma.application.create({ data: parsed.data });
  res.status(201).json(row);
});

applications.patch("/:id", async (req, res) => {
  const id = idParam.safeParse(req.params);
  const parsed = applicationUpdateSchema.safeParse(req.body);
  if (!id.success || !parsed.success) {
    res.status(400).json({ error: "Invalid payload" });
    return;
  }
  const row = await prisma.application
    .update({ where: { id: id.data.id }, data: parsed.data })
    .catch(() => null);
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(row);
});

applications.delete("/:id", async (req, res) => {
  const id = idParam.safeParse(req.params);
  if (!id.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const deleted = await prisma.application
    .delete({ where: { id: id.data.id } })
    .catch(() => null);
  if (!deleted) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.status(204).end();
});
