
import googleClient from "../config/google.js";
import { env } from "../config/env.js";

import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";

import ApiError from "../utils/ApiError.js";

import {
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiry
} from "../utils/token.js";

const verifyGoogleCredential = async (credential) => {
  let ticket;

  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID
    });
  } catch {
    throw new ApiError(
      401,
      "Invalid Google credential",
      "INVALID_GOOGLE_CREDENTIAL"
    );
  }

  const payload = ticket.getPayload();

  if (!payload || !payload.sub || !payload.email) {
    throw new ApiError(
      401,
      "Google account information is incomplete",
      "INVALID_GOOGLE_ACCOUNT"
    );
  }

  if (payload.email_verified !== true) {
    throw new ApiError(
      403,
      "Google email must be verified",
      "GOOGLE_EMAIL_NOT_VERIFIED"
    );
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || payload.email.split("@")[0],
    picture: payload.picture || null
  };
};

const findOrCreateGoogleUser = async (googleProfile) => {
  let user = await User.findOne({
    googleId: googleProfile.googleId
  });

  if (!user) {
    user = await User.findOne({
  email: googleProfile.email
}).select("+passwordHash");

    if (user) {
      // Existing accounts must be explicitly linked to Google.
      // Do not silently link an account with an existing password.
      if (user.passwordHash || (user.googleId && user.googleId !== googleProfile.googleId)) {
        throw new ApiError(
          409,
          "An account already exists with this email. Use the account-linking process.",
          "ACCOUNT_LINK_REQUIRED"
        );
      }

      user.googleId = googleProfile.googleId;
      user.authProvider = "google";
      await user.save();
    } else {
      try {
        user = await User.create({
          name: googleProfile.name,
          email: googleProfile.email,
          googleId: googleProfile.googleId,
          authProvider: "google",
          role: "renter",
          profileImage: googleProfile.picture
            ? { url: googleProfile.picture }
            : undefined,
          lastLoginAt: new Date()
        });
      } catch (error) {
        // Handles simultaneous first-time signups for the same identity.
        if (error.code !== 11000) throw error;

        user = await User.findOne({
          googleId: googleProfile.googleId
        });
      }
    }
  }

  if (!user) {
    throw new ApiError(
      500,
      "Unable to create or retrieve user account",
      "USER_CREATION_FAILED"
    );
  }

  if (user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Your account is not active",
      "ACCOUNT_NOT_ACTIVE"
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  return user;
};

const createSession = async (user, metadata = {}) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken();

  const refreshTokenRecord = await RefreshToken.create({
    user: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: getRefreshTokenExpiry(),
    userAgent: metadata.userAgent,
    ipAddress: metadata.ipAddress
  });

  return {
    user,
    accessToken,
    refreshToken,
    refreshTokenId: refreshTokenRecord._id
  };
};

const googleLogin = async (credential, metadata) => {
  const googleProfile = await verifyGoogleCredential(credential);

  const user = await findOrCreateGoogleUser(googleProfile);

  return createSession(user, metadata);
};

const refreshSession = async (rawRefreshToken, metadata = {}) => {
  if (!rawRefreshToken) {
    throw new ApiError(
      401,
      "Refresh token is missing",
      "REFRESH_TOKEN_MISSING"
    );
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);

  const existingToken = await RefreshToken.findOne({
    tokenHash,
    revokedAt: null,
    expiresAt: { $gt: new Date() }
  }).select("+tokenHash");

  if (!existingToken) {
    throw new ApiError(
      401,
      "Refresh token is invalid or expired",
      "INVALID_REFRESH_TOKEN"
    );
  }

  const user = await User.findById(existingToken.user);

  if (!user || user.accountStatus !== "active") {
    throw new ApiError(
      401,
      "User session is no longer valid",
      "INVALID_SESSION"
    );
  }

  // Atomic revocation prevents the same token being rotated twice.
  const revokedToken = await RefreshToken.findOneAndUpdate(
    {
      _id: existingToken._id,
      revokedAt: null
    },
    {
      $set: {
        revokedAt: new Date()
      }
    },
    { new: true }
  );

  if (!revokedToken) {
    throw new ApiError(
      401,
      "Refresh token has already been used",
      "REFRESH_TOKEN_REUSED"
    );
  }

  const session = await createSession(user, metadata);

  revokedToken.replacedBy = session.refreshTokenId;
  await revokedToken.save();

  return session;
};

const logout = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;

  await RefreshToken.updateOne(
    {
      tokenHash: hashRefreshToken(rawRefreshToken),
      revokedAt: null
    },
    {
      $set: {
        revokedAt: new Date()
      }
    }
  );
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select(
    "name email role accountStatus profileImage studentVerificationStatus ownerVerificationStatus createdAt"
  );

  if (!user || user.accountStatus !== "active") {
    throw new ApiError(
      404,
      "User account not found",
      "USER_NOT_FOUND"
    );
  }

  return user;
};

const authService = {
  googleLogin,
  refreshSession,
  logout,
  getCurrentUser
};

export default authService;
