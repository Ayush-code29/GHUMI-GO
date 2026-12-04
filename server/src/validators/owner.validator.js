
import { z } from "zod";

export const ownerApplicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters")
    .max(80, "Full name is too long"),

  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{9,14}$/, "Enter a valid phone number"),

  addressLine1: z
    .string()
    .trim()
    .min(5, "Address must contain at least 5 characters")
    .max(150),

  addressLine2: z
    .string()
    .trim()
    .max(150)
    .optional()
    .or(z.literal("")),

  city: z
    .string()
    .trim()
    .min(2)
    .max(80),

  state: z
    .string()
    .trim()
    .min(2)
    .max(80),

  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code"),

  documentType: z.enum([
    "government_id",
    "driving_license",
    "masked_aadhaar"
  ])
});
