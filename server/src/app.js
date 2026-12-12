import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import { env } from "./config/env.js";
import logger from "./config/logger.js";

// Existing routes
import authRoutes from "./routes/auth.routes.js";
import verificationRoutes from "./routes/verification.routes.js";
import ownerRoutes from "./routes/owner.routes.js";
import bikeRoutes from "./routes/bike.routes.js";
import bikePublicRoutes from "./routes/bike.public.routes.js";
import adminGateRoutes from "./routes/adminGate.routes.js";
// Module 5 routes
import bookingRoutes from "./routes/booking.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import reviewRoutes, {
  publicReviewRoutes
} from "./routes/review.routes.js";
import disputeRoutes from "./routes/dispute.routes.js";
import reportRoutes from "./routes/report.routes.js";
import messageRoutes from "./routes/message.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import contactRoutes from "./routes/contact.routes.js";

// Middlewares
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

if (env.NODE_ENV === "production") {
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

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false
  })
);

app.use(
  express.json({
    limit: "1mb"
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb"
  })
);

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

// Health routes
app.get("/", (req, res) =>
  res.status(200).json({
    success: true,
    message: "Welcome to Ghumi-Go API",
    data: {
      name: "Ghumi-Go",
      version: "1.0.0",
      environment: env.NODE_ENV
    }
  })
);

app.get("/health", (req, res) =>
  res.status(200).json({
    success: true,
    message: "Ghumi-Go API is healthy",
    data: {
      status: "UP",
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }
  })
);

// Existing Module 1–4 routes
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/verification", verificationRoutes);

app.use("/api/v1/owner", ownerRoutes);

// Contact route before other bike routes
app.use("/api/v1/bikes", contactRoutes);

app.use("/api/v1/bikes", bikeRoutes);

app.use("/api/v1/bikes", bikePublicRoutes);

// Module 5 routes
app.use("/api/v1/bookings", bookingRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);

app.use("/api/v1/notifications", notificationRoutes);

app.use("/api/v1/reviews", reviewRoutes);

app.use("/api/v1", publicReviewRoutes);

app.use("/api/v1/disputes", disputeRoutes);

app.use("/api/v1/reports", reportRoutes);

app.use("/api/v1/messages", messageRoutes);
app.use("/api/v1/admin-gate", adminGateRoutes);

app.use("/api/v1/admin", adminRoutes);

// Error handling
app.use(notFoundMiddleware);

app.use(errorMiddleware);

export default app;