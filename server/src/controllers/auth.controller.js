
import authService from "../services/auth.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";

const refreshCookieName = "ghumi_refresh_token";

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.COOKIE_SAME_SITE,
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000
});

const sessionMetadata = (req) => ({
  userAgent: req.get("user-agent"),
  ipAddress: req.ip
});

const sendSessionResponse = (res, session, statusCode, message) => {
  res.cookie(
    refreshCookieName,
    session.refreshToken,
    cookieOptions()
  );

  return res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      message,
      {
        user: {
          id: session.user._id,
          name: session.user.name,
          email: session.user.email,
          role: session.user.role,
          profileImage: session.user.profileImage,
          studentVerificationStatus:
            session.user.studentVerificationStatus,
          ownerVerificationStatus:
            session.user.ownerVerificationStatus
        },
        accessToken: session.accessToken
      }
    )
  );
};

const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.validated.body;

  const session = await authService.googleLogin(
    credential,
    sessionMetadata(req)
  );

  return sendSessionResponse(
    res,
    session,
    200,
    "Google authentication successful"
  );
});

const refreshSession = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies[refreshCookieName];

  const session = await authService.refreshSession(
    refreshToken,
    sessionMetadata(req)
  );

  return sendSessionResponse(
    res,
    session,
    200,
    "Session refreshed successfully"
  );
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies[refreshCookieName];

  await authService.logout(refreshToken);

  res.clearCookie(refreshCookieName, {
    ...cookieOptions(),
    maxAge: undefined
  });

  return res.status(200).json(
    new ApiResponse(200, "Logged out successfully")
  );
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  return res.status(200).json(
    new ApiResponse(200, "User profile fetched successfully", {
      user
    })
  );
});

const authController = {
  googleLogin,
  refreshSession,
  logout,
  getMe
};

export default authController;
