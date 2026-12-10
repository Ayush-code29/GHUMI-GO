
import { rateLimit, ipKeyGenerator } from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
    error: {
      code: "AUTH_RATE_LIMIT"
    }
  }
});

export const studentVerificationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.user?.id || ipKeyGenerator(req.ip);
  },
  message: {
    success: false,
    message: "Too many verification attempts. Please try again later.",
    error: {
      code: "VERIFICATION_RATE_LIMIT"
    }
  }
});
