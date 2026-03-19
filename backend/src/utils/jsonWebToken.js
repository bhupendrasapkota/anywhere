/**
 * JWT Token Utilities
 * Centralized JWT generation, verification, and management
 */

import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { AppError } from '../middleware/index.js';

/**
 * Generate access and refresh tokens
 */
export const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    config.jwtSecret,
    { 
      expiresIn: config.jwtExpiration,
      algorithm: 'HS256' // Explicitly specify algorithm to prevent attacks
    }
  );

  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    config.jwtRefreshSecret,
    { 
      expiresIn: '30d',
      algorithm: 'HS256' // Explicitly specify algorithm to prevent attacks
    }
  );

  return { accessToken, refreshToken };
};

/**
 * Verify access token
 */
export const verifyAccessToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    return { valid: true, decoded };
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Access token expired', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      throw new AppError('Invalid access token', 401);
    }
    throw new AppError('Token verification failed', 401);
  }
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwtRefreshSecret, { algorithms: ['HS256'] });
    
    // Validate token type
    if (decoded.type !== 'refresh') {
      throw new AppError('Invalid refresh token type', 401);
    }
    
    return { valid: true, decoded };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error.name === 'TokenExpiredError') {
      throw new AppError('Refresh token expired', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      throw new AppError('Invalid refresh token', 401);
    }
    throw new AppError('Refresh token verification failed', 401);
  }
};

/**
 * Calculate token expiry date
 */
export const getTokenExpiry = (expiresIn = '7d') => {
  const match = expiresIn.match(/^(\d+)([dhms])$/);
  if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const [, value, unit] = match;
  const multipliers = { 
    d: 24 * 60 * 60 * 1000, 
    h: 60 * 60 * 1000, 
    m: 60 * 1000, 
    s: 1000 
  };
  
  return new Date(Date.now() + parseInt(value) * multipliers[unit]);
};