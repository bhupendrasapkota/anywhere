/**
 * Auth Controller
 * Handles authentication, registration, password management
 */

import { asyncHandler, AppError } from '../middleware/index.js';
import * as authService from '../services/index.js';
import * as emailService from '../services/index.js';
import {
  validateEmail,
  validatePassword,
  validateUsername,
  validateDisplayName,
  validate6DigitCode
} from '../helpers/validationHelper.js';

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { email: rawEmail, username: rawUsername, password, displayName: rawDisplayName } = req.body;

  // Centralized validation
  const email = validateEmail(rawEmail);
  const username = validateUsername(rawUsername);
  validatePassword(password);
  const displayName = validateDisplayName(rawDisplayName);

  // Create user
  const { user, emailVerificationCode } = await authService.createUser({
    email,
    username,
    password,
    displayName
  });

  // Send verification email with 6-digit code
  await emailService.sendVerificationEmail(user.email, emailVerificationCode);

  res.status(201).json({
    success: true,
    message: 'Registration successful. Please check your email to verify your account.',
    data: {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.profile.displayName,
        emailVerified: user.emailVerified
      }
    }
  });
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { emailOrUsername, password, deviceInfo } = req.body;

  // Input validation
  if (!emailOrUsername || !password) {
    throw new AppError('Email/username and password are required', 400);
  }

  if (emailOrUsername.length > 255 || password.length > 255) {
    throw new AppError('Input too long', 400);
  }

  // Authenticate user
  const user = await authService.authenticateUser({ emailOrUsername, password });

  // Create session
  const { accessToken, refreshToken, expiresAt } = await authService.createSession(
    user._id,
    deviceInfo
  );

  // Update last login
  user.lastLoginAt = new Date();
  user.lastActiveAt = new Date();
  await user.save();

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        role: user.role,
        profile: {
          displayName: user.profile.displayName,
          avatar: user.profile.avatar,
          bio: user.profile.bio,
          phone: user.profile.phone
        },
        stats: user.stats,
        settings: user.settings,
        accountStatus: user.accountStatus,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt
      },
      tokens: {
        accessToken,
        refreshToken,
        expiresAt
      }
    }
  });
});

/**
 * @desc    Logout user
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  const token = req.headers.authorization?.substring(7); // Remove 'Bearer '

  if (!token) {
    throw new AppError('No token provided', 400);
  }

  // Invalidate session
  await authService.invalidateSession(token);

  res.json({
    success: true,
    message: 'Logout successful'
  });
});

/**
 * @desc    Refresh access token
 * @route   POST /api/auth/refresh
 * @access  Public
 */
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: oldRefreshToken } = req.body;

  if (!oldRefreshToken) {
    throw new AppError('Refresh token required', 400);
  }

  // Refresh session
  const { accessToken, refreshToken: newRefreshToken, expiresAt } = 
    await authService.refreshUserSession(oldRefreshToken);

  res.json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      tokens: {
        accessToken,
        refreshToken: newRefreshToken,
        expiresAt
      }
    }
  });
});

/**
 * @desc    Request password reset
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email: rawEmail } = req.body;

  // Validate email (but don't reveal if it exists)
  const email = validateEmail(rawEmail);

  // Initiate password reset
  const result = await authService.initiatePasswordReset(email);

  if (result) {
    // Send password reset email with 6-digit code
    await emailService.sendPasswordResetEmail(result.user.email, result.passwordResetCode);
  }

  // Always return success to prevent email enumeration
  res.json({
    success: true,
    message: 'If the email exists, a password reset link has been sent.'
  });
});

/**
 * @desc    Reset password with token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { code, newPassword } = req.body;

  // Validate inputs
  validate6DigitCode(code, 'Reset code');
  validatePassword(newPassword, 'New password');

  // Reset password with 6-digit code
  await authService.resetPasswordWithCode(code, newPassword);

  res.json({
    success: true,
    message: 'Password reset successful. Please login with your new password.'
  });
});

/**
 * @desc    Verify email with token
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
export const verifyEmail = asyncHandler(async (req, res) => {
  const { code } = req.body;

  // Validate code
  validate6DigitCode(code, 'Verification code');

  // Verify email with 6-digit code
  const user = await authService.verifyUserEmail(code);

  res.json({
    success: true,
    message: 'Email verified successfully. You can now login.',
    data: {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified
      }
    }
  });
});

/**
 * @desc    Change password
 * @route   POST /api/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Validate passwords
  if (!currentPassword || typeof currentPassword !== 'string') {
    throw new AppError('Current password is required', 400);
  }
  validatePassword(newPassword, 'New password');

  // Change password
  await authService.changeUserPassword(req.user._id, currentPassword, newPassword);

  // Invalidate all other sessions except current
  const currentToken = req.headers.authorization?.substring(7);
  await authService.invalidateOtherSessions(req.user._id, currentToken);

  // Send notification email
  await emailService.sendPasswordChangedEmail(req.user.email, req.user.profile.displayName);

  res.json({
    success: true,
    message: 'Password changed successfully. All other sessions have been logged out.'
  });
});

/**
 * @desc    Resend verification email
 * @route   POST /api/auth/resend-verification
 * @access  Public
 */
export const resendVerification = asyncHandler(async (req, res) => {
  const { email: rawEmail } = req.body;

  // Validate email (but don't reveal if it exists)
  const email = validateEmail(rawEmail);

  // Resend verification code
  const result = await authService.resendEmailVerification(email);

  if (result && !result.alreadyVerified) {
    // Send verification email with new 6-digit code
    await emailService.sendVerificationEmail(result.user.email, result.emailVerificationCode);
  }

  // Always return success to prevent email enumeration
  res.json({
    success: true,
    message: result?.alreadyVerified 
      ? 'Email is already verified.'
      : 'If the email is registered and not verified, a verification code has been sent.'
  });
});

/**
 * @desc    Get current authenticated user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  // User is already attached to request by authenticate middleware
  const user = req.user;

  res.json({
    success: true,
    data: {
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        role: user.role,
        profile: {
          displayName: user.profile.displayName,
          avatar: user.profile.avatar,
          bio: user.profile.bio,
          phone: user.profile.phone
        },
        location: user.location,
        stats: user.stats,
        settings: user.settings,
        accountStatus: user.accountStatus,
        lastLoginAt: user.lastLoginAt,
        lastActiveAt: user.lastActiveAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    }
  });
});
