/**
 * Middleware Index
 * Central export for all middleware
 */

// Authentication & Authorization
export * from './auth.js';
export * from './authorize.js';

// Rate Limiting
export * from './rateLimiter.js';

// Error Handling
export * from './errorHandler.js';

// File Upload
export * from './upload.js';

/**
 * Import defaults for convenient usage
 */
import authMiddleware from './auth.js';
import authorizeMiddleware from './authorize.js';
import rateLimiterMiddleware from './rateLimiter.js';
import errorMiddleware from './errorHandler.js';
import uploadMiddleware from './upload.js';

export const middleware = {
  auth: authMiddleware,
  authorize: authorizeMiddleware,
  rateLimiter: rateLimiterMiddleware,
  error: errorMiddleware,
  upload: uploadMiddleware
};

export default middleware;
