/**
 * Validation Helpers
 */

import {
  EMAIL_REGEX,
  PASSWORD_REGEX,
  USERNAME_REGEX,
  CODE_6_DIGIT_REGEX,
  DISPLAY_NAME_MIN_LENGTH,
  DISPLAY_NAME_MAX_LENGTH
} from '../constants/regex.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Validate email format
 */
export const validateEmail = (email, fieldName = 'Email') => {
  if (!email || typeof email !== 'string') {
    throw new AppError(`${fieldName} is required`, 400);
  }
  
  // RFC 5321 max length is 320 characters
  if (email.length > 320) {
    throw new AppError(`${fieldName} too long (max 320 characters)`, 400);
  }
  
  // Block HTML/script tags for XSS protection
  if (/<[^>]*>/.test(email)) {
    throw new AppError(`Invalid ${fieldName.toLowerCase()} format`, 400);
  }
  
  if (!EMAIL_REGEX.test(email)) {
    throw new AppError(`Invalid ${fieldName.toLowerCase()} format`, 400);
  }
  
  return email.trim().toLowerCase();
};

/**
 * Validate password strength
 */
export const validatePassword = (password, fieldName = 'Password') => {
  if (!password || typeof password !== 'string') {
    throw new AppError(`${fieldName} is required`, 400);
  }
  
  if (!PASSWORD_REGEX.test(password)) {
    throw new AppError(
      `${fieldName} must be at least 8 characters with uppercase, lowercase, number, and special character (@$!%*?&#)`,
      400
    );
  }
  
  return password;
};

/**
 * Validate username format
 */
export const validateUsername = (username) => {
  if (!username || typeof username !== 'string') {
    throw new AppError('Username is required', 400);
  }
  
  // Check for whitespace-only username
  if (username.trim().length === 0) {
    throw new AppError('Username cannot be empty or whitespace only', 400);
  }
  
  if (!USERNAME_REGEX.test(username)) {
    throw new AppError('Username must be 3-30 characters (letters, numbers, underscore only)', 400);
  }
  
  return username.trim().toLowerCase();
};

/**
 * Validate display name
 */
export const validateDisplayName = (displayName) => {
  if (!displayName || typeof displayName !== 'string') {
    throw new AppError('Display name is required', 400);
  }
  
  const trimmed = displayName.trim();
  
  if (trimmed.length < DISPLAY_NAME_MIN_LENGTH || trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
    throw new AppError(
      `Display name must be ${DISPLAY_NAME_MIN_LENGTH}-${DISPLAY_NAME_MAX_LENGTH} characters`,
      400
    );
  }
  
  // Block null bytes
  if (trimmed.includes('\0') || /\u0000/.test(trimmed)) {
    throw new AppError('Display name contains invalid characters', 400);
  }
  
  // Block HTML/script tags for XSS protection
  if (/<script|<iframe|javascript:|on\w+=/i.test(displayName)) {
    throw new AppError('Display name contains invalid characters', 400);
  }
  
  // Max length check (already checked by DISPLAY_NAME_MAX_LENGTH above, but double-check for buffer overflow)
  if (trimmed.length > 1000) {
    throw new AppError('Display name is too long', 400);
  }
  
  return trimmed;
};

/**
 * Validate 6-digit code
 */
export const validate6DigitCode = (code, fieldName = 'Code') => {
  if (!code || typeof code !== 'string') {
    throw new AppError(`${fieldName} is required`, 400);
  }
  
  if (!CODE_6_DIGIT_REGEX.test(code)) {
    throw new AppError(`${fieldName} must be a 6-digit number`, 400);
  }
  
  return code;
};

/**
 * Validate required string field
 */
export const validateRequiredString = (value, fieldName, minLength = 1, maxLength = 255) => {
  if (!value || typeof value !== 'string') {
    throw new AppError(`${fieldName} is required`, 400);
  }
  
  const trimmed = value.trim();
  
  if (trimmed.length < minLength || trimmed.length > maxLength) {
    throw new AppError(`${fieldName} must be ${minLength}-${maxLength} characters`, 400);
  }
  
  return trimmed;
};

export default {
  validateEmail,
  validatePassword,
  validateUsername,
  validateDisplayName,
  validate6DigitCode,
  validateRequiredString
};
