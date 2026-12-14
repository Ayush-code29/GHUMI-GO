import http from "node:http";

import app from "./app.js";
import connectDB from "./config/db.js";
import { env } from "./config/env.js";
import logger from "./config/logger.js";

let server;

const startServer = async () => {
  try {
    // Database connection must succeed before accepting requests.
    await connectDB();

    server = http.createServer(app);

    server.listen(env.PORT,"0.0.0.0", () => {
      logger.info(
        {
          port: env.PORT,
          environment: env.NODE_ENV
        },
        "Ghumi-Go server started"
      );
    });
  } catch (error) {
    logger.fatal({ err: error }, "Failed to start server");
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info({ signal }, "Graceful shutdown initiated");

  if (server) {
    server.close(async (error) => {
      if (error) {
        logger.error({ err: error }, "HTTP server shutdown failed");
        process.exit(1);
      }

      try {
        const mongoose = await import("mongoose");
        await mongoose.default.connection.close();

        logger.info("Database connection closed");
        process.exit(0);
      } catch (shutdownError) {
        logger.error(
          { err: shutdownError },
          "Error during database shutdown"
        );
        process.exit(1);
      }
    });
  } else {
    process.exit(0);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled promise rejection");

  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "Uncaught exception");
  process.exit(1);
});

startServer();