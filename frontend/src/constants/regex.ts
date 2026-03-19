// Validation regex patterns (matching backend/src/constants/regex.js exactly)

// Email validation
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Note: This regex requires 8+ chars even though MIN_PASSWORD_LENGTH in defaults.js is 6
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

// Username validation (3-30 chars, alphanumeric + underscore)
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,30}$/;

// 6-digit verification code
export const CODE_6_DIGIT_REGEX = /^\d{6}$/;
