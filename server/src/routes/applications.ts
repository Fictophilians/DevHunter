import { Router } from "express";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/db.ts";
import type { PublicUser } from "../middleware/auth.ts";
import { applicationCreateSchema, applicationUpdateSchema } from "../schemas/application.ts";

export type ApplicationRepo = {
  findMany: (args: {
    where: { userId: string };
    orderBy: { appliedAt: "desc" };
  }) => Promise<unknown[]>;
  create: (args: {
    data: z.infer<typeof applicationCreateSchema> & { userId: string };
  }) => Promise<unknown>;
  update: (args: {
    where: { id: string; userId: string };
    data: z.infer<typeof applicationUpdateSchema>;
  }) => Promise<unknown>;
  delete: (args: { where: { id: string; userId: string } }) => Promise<unknown>;
};

const idParam = z.object({ id: z.string().min(1).max(64) });

const isNotFound = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025";

export function createApplicationsRouter(repo: ApplicationRepo = prisma.application) {
  const router = Router();

  router.use((_req, res, next) => {
    const userId = (res.locals.user as PublicUser | undefined)?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    next();
  });

  const currentUserId = (res: { locals: Record<string, unknown> }) =>
    (res.locals.user as PublicUser).id;

  router.get("/", async (_req, res) => {
    const rows = await repo.findMany({
      where: { userId: currentUserId(res) },
      orderBy: { appliedAt: "desc" },
    });
    res.json(rows);
  });

  router.post("/", async (req, res) => {
    const parsed = applicationCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: z.treeifyError(parsed.error) });
      return;
    }
    const row = await repo.create({ data: { ...parsed.data, userId: currentUserId(res) } });
    res.status(201).json(row);
  });

  router.patch("/:id", async (req, res) => {
    const id = idParam.safeParse(req.params);
    const parsed = applicationUpdateSchema.safeParse(req.body);
    if (!id.success || !parsed.success) {
      res.status(400).json({ error: "Invalid payload" });
      return;
    }
    try {
      const row = await repo.update({
        where: { id: id.data.id, userId: currentUserId(res) },
        data: parsed.data,
      });
      res.json(row);
    } catch (err) {
      if (!isNotFound(err)) throw err;
      res.status(404).json({ error: "Not found" });
    }
  });

  router.delete("/:id", async (req, res) => {
    const id = idParam.safeParse(req.params);
    if (!id.success) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    try {
      await repo.delete({ where: { id: id.data.id, userId: currentUserId(res) } });
      res.status(204).end();
    } catch (err) {
      if (!isNotFound(err)) throw err;
      res.status(404).json({ error: "Not found" });
    }
  });

  return router;
}

export const applications = createApplicationsRouter();
