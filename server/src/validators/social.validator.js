import { z } from "zod";

const oid = z.string().regex(/^[a-f\d]{24}$/i);

export const reportSchema = z.object({
  body: z.object({
    targetType: z.enum(["user", "bike", "booking"]),
    targetId: oid,
    reason: z.string().trim().min(10).max(1000)
  }),

  params: z.object({}).passthrough(),
  query: z.object({}).passthrough()
});

export const messageSchema = z.object({
  body: z.object({
    content: z.string().trim().min(1).max(3000)
  }),

  params: z.object({
    bookingId: oid
  }),

  query: z.object({}).passthrough()
});