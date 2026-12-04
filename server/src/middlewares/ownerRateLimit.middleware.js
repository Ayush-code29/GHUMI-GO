
import { rateLimit } from "express-rate-limit";

export const ownerApplicationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  keyGenerator: (req) => req.user?.id || req.ip,

  message: {
    success: false,
    message: "Too many owner application attempts. Try again later.",
    error: {
      code: "OWNER_APPLICATION_RATE_LIMIT"
    }
  }
});
