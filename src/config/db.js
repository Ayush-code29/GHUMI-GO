import mongoose from "mongoose";
import { env } from "./env.js";
import logger from "./logger.js";

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    const connection = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== "production",
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000
    });

    logger.info(
      {
        host: connection.connection.host,
        database: connection.connection.name
      },
      "MongoDB connected successfully"
    );

    return connection;
  } catch (error) {
    logger.fatal({ err: error }, "MongoDB connection failed");
    throw error;
  }
};

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB reconnected");
});

export default connectDB;