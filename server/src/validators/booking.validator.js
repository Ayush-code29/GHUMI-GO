import { z } from "zod";

const objectId = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ID");

const date = z.coerce.date();

export const createBookingSchema = z.object({
  body: z.object({
    bikeId: objectId,
    startDate: date,
    endDate: date,
    pickupLocation: z.string().trim().min(3).max(300),
    notes: z.string().max(1000).optional()
  }),

  params: z.object({}).passthrough(),
  query: z.object({}).passthrough()
});

export const bookingIdSchema = z.object({
  params: z.object({
    bookingId: objectId
  }),

  body: z.object({}).passthrough(),
  query: z.object({}).passthrough()
});

export const rejectBookingSchema = z.object({
  params: z.object({
    bookingId: objectId
  }),

  body: z.object({
    reason: z.string().trim().min(3).max(500)
  }),

  query: z.object({}).passthrough()
});

export const cancelBookingSchema = z.object({
  params: z.object({
    bookingId: objectId
  }),

  body: z.object({
    reason: z.string().trim().min(3).max(500).optional()
  }),

  query: z.object({}).passthrough()
});

export const paymentSchema = z.object({
  params: z.object({
    bookingId: objectId
  }),

  body: z.object({
    method: z.enum(["cash", "upi", "other"]),

    rentalAmountReceived: z.coerce.number().min(0).optional(),

    depositReceived: z.coerce.number().min(0).optional(),

    depositReturned: z.coerce.number().min(0).optional(),

    reference: z.string().max(120).optional(),

    note: z.string().max(500).optional()
  }),

  query: z.object({}).passthrough()
});