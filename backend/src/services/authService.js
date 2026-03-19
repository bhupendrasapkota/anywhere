/**
 * Authentication Service
 * Business logic for authentication operations
 */

import bcrypt from 'bcryptjs';
import { User, ActiveSession } from '../models/index.js';
import config from '../config/config.js';
import { generateTokens, getTokenExpiry, verifyRefreshToken } from '../utils/jsonWebToken.js';
import { AppError } from '../middleware/index.js';
import { ACCOUNT_STATUS_BANNED, ACCOUNT_STATUS_SUSPENDED, ACCOUNT_STATUS_DELETED } from '../constants/index.js';

/**
 * Hash password
 */
export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

/**
 * Verify password
 */
export const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

/**
 * Generate 6-digit code (for email verification and password reset)
 */
export const generate6DigitCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Create user account
 */
export const createUser = async ({ email, username, password, displayName }) => {
  // Sanitize inputs to prevent NoSQL injection
  if (typeof email !== 'string' || typeof username !== 'string' || 
      typeof password !== 'string' || typeof displayName !== 'string') {
    throw new AppError('Invalid input types', 400);
  }

  // Trim and validate
  email = email.trim().toLowerCase();
  username = username.trim().toLowerCase();
  displayName = displayName.trim();

  if (!email || !username || !password || !displayName) {
    throw new AppError('All fields are required', 400);
  }

  // Check if user exists
  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new AppError('Email already registered', 400);
    }
    throw new AppError('Username already taken', 400);
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Generate 6-digit verification code
  const emailVerificationCode = generate6DigitCode();
  const emailVerificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  // Create user
  const user = await User.create({
    email,
    username,
    passwordHash,
    emailVerificationCode,
    emailVerificationExpires,
    profile: {
      displayName
    }
  });

  return { user, emailVerificationCode };
};

/**
 * Authenticate user
 */
export const authenticateUser = async ({ emailOrUsername, password }) => {
  // Sanitize inputs - prevent NoSQL injection
  if (typeof emailOrUsername !== 'string' || typeof password !== 'string' ||
      typeof emailOrUsername === 'object' || typeof password === 'object' ||
      emailOrUsername === null || password === null) {
    throw new AppError('Invalid input types', 401);
  }

  emailOrUsername = emailOrUsername.trim().toLowerCase();

  if (!emailOrUsername || !password) {
    throw new AppError('Invalid credentials', 401);
  }

  // Find user by email or username (include passwordHash for verification)
  const user = await User.findOne({
    $or: [
      { email: emailOrUsername },
      { username: emailOrUsername }
    ]
  }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  // Check password
  const isPasswordValid = await verifyPassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid credentials', 401);
  }

  // Check account status
  if (user.accountStatus === ACCOUNT_STATUS_DELETED) {
    throw new AppError('Account inactive.', 401);
  }

  if (user.accountStatus === ACCOUNT_STATUS_BANNED) {
    throw new AppError('Account banned. Contact support.', 403);
  }

  if (user.accountStatus === ACCOUNT_STATUS_SUSPENDED) {
    if (user.suspendedUntil && new Date() < user.suspendedUntil) {
      throw new AppError(`Account suspended until ${user.suspendedUntil.toDateString()}`, 403);
    }
  }

  // Check email verification if required
  if (config.requireEmailVerification && !user.emailVerified) {
    throw new AppError('Please verify your email before logging in. Check your email for the verification code.', 403);
  }

  return user;
};

/**
 * Create user session
 */
export const createSession = async (userId, deviceInfo = {}) => {
  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(userId);

  // Calculate expiry
  const expiresAt = getTokenExpiry(config.jwtExpiration || '7d');

  // Create active session
  const session = await ActiveSession.create({
    userId,
    accessToken,
    refreshToken,
    device: deviceInfo,
    expiresAt
  });

  return { session, accessToken, refreshToken, expiresAt };
};

/**
 * Invalidate session
 */
export const invalidateSession = async (accessToken) => {
  await ActiveSession.deleteOne({ accessToken });
};

/**
 * Refresh user session
 */
export const refreshUserSession = async (oldRefreshToken) => {
  // Verify refresh token using centralized utility
  const { decoded } = verifyRefreshToken(oldRefreshToken);

  // Find session
  const session = await ActiveSession.findOne({ 
    refreshToken: oldRefreshToken,
    userId: decoded.userId 
  });

  if (!session) {
    throw new AppError('Session not found or expired', 401);
  }

  // Find user
  const user = await User.findById(decoded.userId).select('-passwordHash');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Generate new tokens
  const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
  const expiresAt = getTokenExpiry(config.jwtExpiration || '7d');

  // Update session
  session.accessToken = accessToken;
  session.refreshToken = newRefreshToken;
  session.expiresAt = expiresAt;
  session.lastActivity = new Date();
  await session.save();

  return { accessToken, refreshToken: newRefreshToken, expiresAt };
};

/**
 * Initiate password reset with 6-digit code
 */
export const initiatePasswordReset = async (email) => {
  const user = await User.findOne({ email }).select('-passwordHash');

  if (!user) {
    // Don't reveal if email exists
    return null;
  }

  // Generate 6-digit reset code
  const passwordResetCode = generate6DigitCode();
  const passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  user.passwordResetCode = passwordResetCode;
  user.passwordResetExpires = passwordResetExpires;
  await user.save();

  return { user, passwordResetCode };
};

/**
 * Reset password with 6-digit code
 */
export const resetPasswordWithCode = async (code, newPassword) => {
  // Validate inputs
  if (typeof code !== 'string' || typeof newPassword !== 'string') {
    throw new AppError('Invalid input types', 400);
  }

  if (!/^\d{6}$/.test(code)) {
    throw new AppError('Invalid reset code format', 400);
  }

  // Find user with valid reset code (include passwordHash to update it)
  const user = await User.findOne({
    passwordResetCode: code,
    passwordResetExpires: { $gt: new Date() }
  }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid or expired reset code', 400);
  }

  // Hash new password
  user.passwordHash = await hashPassword(newPassword);

  // Clear reset code
  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Invalidate all sessions for security
  await ActiveSession.deleteMany({ userId: user._id });

  return user;
};

/**
 * Verify email with 6-digit code
 */
export const verifyUserEmail = async (code) => {
  // Validate code format
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
    throw new AppError('Invalid verification code format', 400);
  }

  // Find user with valid verification code
  const user = await User.findOne({
    emailVerificationCode: code,
    emailVerificationExpires: { $gt: new Date() }
  }).select('-passwordHash');

  if (!user) {
    throw new AppError('Invalid or expired verification code', 400);
  }

  // Mark email as verified
  user.emailVerified = true;
  user.emailVerificationCode = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  return user;
};

/**
 * Change user password
 */
export const changeUserPassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  // Check if new password is same as current
  const isSamePassword = await verifyPassword(newPassword, user.passwordHash);
  if (isSamePassword) {
    throw new AppError('New password must be different from current password', 400);
  }

  // Hash new password
  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  return user;
};

/**
 * Invalidate other sessions except current
 */
export const invalidateOtherSessions = async (userId, currentAccessToken) => {
  await ActiveSession.deleteMany({ 
    userId,
    accessToken: { $ne: currentAccessToken }
  });
};

/**
 * Resend email verification code
 */
export const resendEmailVerification = async (email) => {
  const user = await User.findOne({ email }).select('-passwordHash');

  if (!user) {
    // Don't reveal if email exists
    return null;
  }

  if (user.emailVerified) {
    return { user, alreadyVerified: true };
  }

  // Generate new 6-digit verification code
  const emailVerificationCode = generate6DigitCode();
  const emailVerificationExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  user.emailVerificationCode = emailVerificationCode;
  user.emailVerificationExpires = emailVerificationExpires;
  await user.save();

  return { user, emailVerificationCode, alreadyVerified: false };
};
