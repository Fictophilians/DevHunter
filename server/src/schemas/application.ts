import { z } from "zod";

export const STATUSES = ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"] as const;

const httpUrl = z
  .string()
  .max(500)
  .refine((value) => {
    try {
      const { protocol } = new URL(value);
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "Must be an http(s) URL");

const applicationBaseSchema = z.object({
  company: z.string().trim().min(1).max(120),
  role: z.string().trim().min(1).max(120),
  status: z.enum(STATUSES),
  link: httpUrl.nullish(),
  notes: z.string().trim().max(2000).nullish(),
  appliedAt: z.coerce.date().optional(),
});

export const applicationCreateSchema = applicationBaseSchema.extend({
  status: z.enum(STATUSES).default("APPLIED"),
});

export const applicationUpdateSchema = applicationBaseSchema.partial();
