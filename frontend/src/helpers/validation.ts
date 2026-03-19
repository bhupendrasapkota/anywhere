// ============================================================================
// VALIDATION HELPERS
// Uses centralized regex patterns from constants
// ============================================================================

import { EMAIL_REGEX, PASSWORD_REGEX, USERNAME_REGEX, CODE_6_DIGIT_REGEX } from '../constants/regex';

/**
 * Email validation
 */
export const isValidEmail = (email: string): boolean => {
    if (!email) return false;
    return EMAIL_REGEX.test(email);
};

/**
 * Password validation (8+ chars, uppercase, lowercase, number, special char)
 */
export const isValidPassword = (password: string): boolean => {
    return PASSWORD_REGEX.test(password);
};

/**
 * Username validation (3-30 alphanumeric with underscores)
 */
export const isValidUsername = (username: string): boolean => {
    if (!username) return false;
    return USERNAME_REGEX.test(username);
};

/**
 * 6-digit code validation (OTP, verification codes)
 */
export const isValid6DigitCode = (code: string): boolean => {
    return CODE_6_DIGIT_REGEX.test(code);
};

/**
 * Required field validation
 */
export const isRequired = (value: string): boolean => {
    return value.trim().length > 0;
};

/**
 * Min length validation
 */
export const minLength = (value: string, min: number): boolean => {
    return value.length >= min;
};

/**
 * Max length validation
 */
export const maxLength = (value: string, max: number): boolean => {
    return value.length <= max;
};

/**
 * Phone number validation (basic)
 */
export const isValidPhone = (phone: string): boolean => {
    if (!phone) return true; // Optional field
    return /^[+]?[\d\s-]{10,15}$/.test(phone);
};

// ============================================================================
// VALIDATION ERROR MESSAGES
// ============================================================================

export const ValidationMessages = {
    required: (field: string) => `${field} is required`,
    email: 'Please enter a valid email address',
    password: 'Password must be 8+ chars with uppercase, lowercase, number, and special character (@$!%*?&#)',
    passwordMatch: 'Passwords do not match',
    username: 'Username must be 3-30 characters (letters, numbers, underscores)',
    phone: 'Please enter a valid phone number',
    code: 'Please enter a valid 6-digit code',
    terms: 'Please accept the Terms and Privacy Policy',
    minLength: (field: string, min: number) => `${field} must be at least ${min} characters`,
    maxLength: (field: string, max: number) => `${field} must be at most ${max} characters`,
};
