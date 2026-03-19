/**
 * Rate Limiting Middleware
 * Protects against brute force attacks
 */

import rateLimit from 'express-rate-limit';
import config from '../config/config.js';

// Skip rate limiting if disabled in config
const skip = () => !config.enableRateLimiting;

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip,
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 requests per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 failed attempts per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Only count failed requests
  skipSuccessfulRequests: true,
  skip,
});

/**
 * Very strict limiter for password reset and verification codes
 * 3 requests per hour per IP
 */
export const codeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Limit each IP to 3 requests per hour
  message: {
    success: false,
    message: 'Too many verification attempts, please try again after 1 hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});

/**
 * Limiter for registration
 * 10 registrations per hour per IP
 */
export const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 registrations per hour
  message: {
    success: false,
    message: 'Too many registration attempts, please try again after 1 hour.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip,
});

export default {
  generalLimiter,
  authLimiter,
  codeLimiter,
  registrationLimiter,
};
