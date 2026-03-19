// Libraries
import jwt from "jsonwebtoken";

// Models
import User from "../models/User.js";
import ActiveSession from "../models/ActiveSession.js";

// Config
import config from "../config/config.js";

//Constants
import {
  ACCOUNT_STATUS_ACTIVE,
  ACCOUNT_STATUS_SUSPENDED,
  ACCOUNT_STATUS_BANNED,
} from "../constants/index.js";

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,

        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token with explicit algorithm to prevent algorithm confusion attacks
    const decoded = jwt.verify(token, config.jwtSecret, {
      algorithms: ['HS256']
    });

    // Check if user exists
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,

        message: "Invalid token. User not found.",
      });
    }

    // Check account status
    if (user.accountStatus === ACCOUNT_STATUS_BANNED) {
      return res.status(403).json({
        success: false,

        message: "Account banned. Contact support.",
      });
    }

    if (user.accountStatus === ACCOUNT_STATUS_SUSPENDED) {
      return res.status(403).json({
        success: false,

        message: "Account suspended. Please check your email.",
      });
    }

    if (user.accountStatus !== ACCOUNT_STATUS_ACTIVE) {
      return res.status(403).json({
        success: false,

        message: "Account inactive.",
      });
    }

    // Verify email if required (can be disabled for testing)
    if (config.requireEmailVerification && !user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address first.",
      });
    }

    // Check if session exists and is valid
    const session = await ActiveSession.findOne({
      userId: user._id,
      accessToken: token,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,

        message: "Session expired or invalid. Please login again.",
      });
    }

    // Update last activity
    session.lastActivity = new Date();
    await session.save();

    // Attach user and session to request
    req.user = user;
    req.session = session;
    req.token = token;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token.",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired. Please refresh your token.",
      });
    }

    console.error("Authentication error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};

/**
 * Refresh Token Validator
 * Validates refresh token for token renewal
 */
export const validateRefreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token required.",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret, {
      algorithms: ['HS256'] // Only allow HS256 to prevent algorithm confusion attacks
    });

    // Check if session exists
    const session = await ActiveSession.findOne({
      userId: decoded.userId,
      refreshToken,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token.",
      });
    }

    // Check if user exists and is active
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user || user.accountStatus !== ACCOUNT_STATUS_ACTIVE) {
      return res.status(401).json({
        success: false,
        message: "User not found or inactive.",
      });
    }

    req.user = user;
    req.session = session;
    req.refreshToken = refreshToken;

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token.",
      });
    }

    console.error("Refresh token validation error:", error);
    return res.status(500).json({
      success: false,
      message: "Token validation failed.",
    });
  }
};

export default {
  authenticate,
  validateRefreshToken,
};
