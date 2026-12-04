
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      role: user.role
    },
    env.JWT_ACCESS_SECRET,
    {
      subject: user._id.toString(),
      issuer: env.JWT_ISSUER,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      algorithm: "HS256"
    }
  );
};

export const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("base64url");
};

export const hashRefreshToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

export const getRefreshTokenExpiry = () => {
  const duration = env.JWT_REFRESH_EXPIRES_IN;

  const match = duration.match(/^(\d+)([smhd])$/);

  if (!match) {
    throw new Error("Invalid JWT_REFRESH_EXPIRES_IN format");
  }

  const amount = Number(match[1]);
  const unit = match[2];

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return new Date(Date.now() + amount * multipliers[unit]);
};
