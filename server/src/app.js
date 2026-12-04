
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import { env } from "./config/env.js";
import logger from "./config/logger.js";

import authRoutes from "./routes/auth.routes.js";

import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import verificationRoutes from "./routes/verification.routes.js";
import ownerRoutes from "./routes/owner.routes.js";
import bikeRoutes from "./routes/bike.routes.js";
import bikePublicRoutes from "./routes/bike.public.routes.js";
const app = express();

if (env.NODE_ENV === "production") {
  // Configure this for your actual hosting proxy.
  app.set("trust proxy", 1);
}

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Request-ID"
    ]
  })
);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false
});

app.use(globalLimiter);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(cookieParser(env.COOKIE_SECRET));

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

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/verification", verificationRoutes);
app.use("/api/v1/owner", ownerRoutes);
app.use("/api/v1/bikes", bikeRoutes);
app.use("/api/v1/bikes", bikePublicRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
