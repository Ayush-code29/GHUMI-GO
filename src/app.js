import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import { env } from "./config/env.js";
import logger from "./config/logger.js";

import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

// Trust proxy only when the deployment platform requires it.
// Configure the exact trusted proxy count/IP in production.
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-ID"
    ]
  })
);

// Global rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
    error: {
      code: "RATE_LIMIT_EXCEEDED"
    }
  }
});

app.use(globalLimiter);

// Request parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(cookieParser(env.COOKIE_SECRET));

// HTTP request logging
app.use((req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    logger.info(
      {
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Date.now() - start
      },
      "HTTP request"
    );
  });

  next();
});

// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Ghumi-Go API",
    data: {
      name: "Ghumi-Go",
      version: "1.0.0",
      environment: env.NODE_ENV
    }
  });
});

// Health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Ghumi-Go API is healthy",
    data: {
      status: "UP",
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }
  });
});

// API routes will be mounted here in upcoming modules.
// Example: app.use("/api/v1/auth", authRoutes);

// 404 handler
app.use(notFoundMiddleware);

// Centralized error handler (must be last)
app.use(errorMiddleware);

export default app;