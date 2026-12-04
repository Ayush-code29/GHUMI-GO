
import { z } from "zod";

export const googleLoginSchema = z.object({
  body: z.object({
    credential: z.string().min(20, "Google credential is required")
  })
});

export const refreshTokenSchema = z.object({
  body: z.object({}).optional()
});

export const logoutSchema = z.object({
  body: z.object({}).optional()
});
