
import { z } from "zod";
import {
  BIKE_TYPES,
  FUEL_TYPES,
  TRANSMISSION_TYPES
} from "../utils/constants.js";

const numberField = (min, max, message) =>
  z.preprocess(
    (value) => value === "" || value === undefined ? undefined : Number(value),
    z.number({
      error: message
    }).min(min, message).max(max, message)
  );

const optionalText = (max) =>
  z.string().trim().max(max).optional().or(z.literal(""));

const featuresField = z.preprocess((value) => {
  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}, z.array(z.string().trim().min(1).max(40)).max(20));

export const createBikeSchema = z.object({
  brand: z.string().trim().min(2).max(60),

  model: z.string().trim().min(1).max(80),

  registrationNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/,
      "Enter a valid Indian vehicle registration number"
    ),

  modelYear: numberField(
    1990,
    new Date().getFullYear() + 1,
    "Invalid model year"
  ),

  bikeType: z.enum(Object.values(BIKE_TYPES)),

  fuelType: z.enum(Object.values(FUEL_TYPES)),

  transmission: z.enum(Object.values(TRANSMISSION_TYPES)),

  pricePerDay: numberField(
    1,
    50000,
    "Daily rental price must be between 1 and 50000"
  ),

  securityDeposit: z.preprocess(
    (value) => value === "" || value === undefined ? 0 : Number(value),
    z.number().min(0).max(500000)
  ),

  description: z.string().trim().min(20).max(2000),

  campus: z.string().trim().min(2).max(120),

  area: optionalText(120),

  pickupInstructions: optionalText(500),

  features: featuresField
});

export const updateBikeSchema = createBikeSchema
  .omit({
    registrationNumber: true
  })
  .partial();

export const bikeAvailabilitySchema = z.object({
  isAvailable: z.preprocess(
    (value) => value === "true" ? true : value === "false" ? false : value,
    z.boolean()
  )
});

export const bikeListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),

  search: z.string().trim().max(80).optional(),

  campus: z.string().trim().max(120).optional(),

  bikeType: z.enum(Object.values(BIKE_TYPES)).optional(),

  fuelType: z.enum(Object.values(FUEL_TYPES)).optional(),

  transmission: z.enum(Object.values(TRANSMISSION_TYPES)).optional(),

  minPrice: z.coerce.number().min(0).optional(),

  maxPrice: z.coerce.number().min(0).optional(),

  sort: z.enum([
    "newest",
    "price_asc",
    "price_desc",
    "rating"
  ]).default("newest")
}).refine(
  (data) =>
    data.minPrice === undefined ||
    data.maxPrice === undefined ||
    data.minPrice <= data.maxPrice,
  {
    message: "minPrice cannot exceed maxPrice",
    path: ["minPrice"]
  }
);
