
import { z } from "zod";

const DOCUMENT_TYPES = [
  "student_id",
  "masked_aadhaar",
  "government_id"
];

const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(`${dateOfBirth}T00:00:00.000Z`);

  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();

  const monthDifference =
    today.getUTCMonth() - birthDate.getUTCMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getUTCDate() < birthDate.getUTCDate()
    )
  ) {
    age--;
  }

  return age;
};

const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

export const studentVerificationSchema = z.object({
  body: z.object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(80, "Full name cannot exceed 80 characters"),

    dateOfBirth: z
      .string()
      .refine(
        isValidDate,
        "Date of birth must be a valid YYYY-MM-DD date"
      )
      .refine(
        (value) => value <= new Date().toISOString().slice(0, 10),
        "Date of birth cannot be in the future"
      )
      .refine(
        (value) => {
          if (!isValidDate(value)) return false;
          return calculateAge(value) >= 18;
        },
        "You must be at least 18 years old"
      )
      .refine(
        (value) => {
          if (!isValidDate(value)) return false;
          return calculateAge(value) <= 100;
        },
        "Please enter a valid date of birth"
      ),

    documentType: z.enum(DOCUMENT_TYPES, {
      message: "Invalid identity document type"
    })
  })
});

export const studentVerificationStatusSchema = z.object({
  params: z.object({}),
  query: z.object({}),
  body: z.object({}).optional()
});
