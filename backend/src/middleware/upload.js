/**
 * File Upload Middleware
 */

import multer from 'multer';
import { AppError } from './errorHandler.js';

/**
 * File size limits (in bytes)
 */
const FILE_SIZE_LIMITS = {
  avatar: 5 * 1024 * 1024,      // 5MB for avatars
  postMedia: 10 * 1024 * 1024,  // 10MB for post images/videos
  proof: 5 * 1024 * 1024,       // 5MB for check-in proof
  evidence: 5 * 1024 * 1024     // 5MB for report evidence
};

/**
 * Allowed MIME types
 */
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp'
];

const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',
  'video/webm'
];

const ALLOWED_MEDIA_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];

/**
 * Configure multer storage
 * Using memory storage for direct upload to Cloudinary
 */
const storage = multer.memoryStorage();

/**
 * File filter function
 */
const createFileFilter = (allowedTypes) => {
  return (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new AppError(
          `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
          400
        ),
        false
      );
    }
  };
};

/**
 * Avatar Upload Middleware
 * Single image, max 5MB
 */
export const uploadAvatar = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.avatar
  },
  fileFilter: createFileFilter(ALLOWED_IMAGE_TYPES)
}).single('avatar');

/**
 * Post Media Upload Middleware
 * Multiple images/videos, max 10MB each, max 5 files
 */
export const uploadPostMedia = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.postMedia,
    files: 5
  },
  fileFilter: createFileFilter(ALLOWED_MEDIA_TYPES)
}).array('media', 5);

/**
 * Check-in Proof Upload Middleware
 * Single image, max 5MB
 */
export const uploadCheckInProof = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.proof
  },
  fileFilter: createFileFilter(ALLOWED_IMAGE_TYPES)
}).single('proof');

/**
 * Report Evidence Upload Middleware
 * Multiple images, max 5MB each, max 5 files
 */
export const uploadReportEvidence = multer({
  storage,
  limits: {
    fileSize: FILE_SIZE_LIMITS.evidence,
    files: 5
  },
  fileFilter: createFileFilter(ALLOWED_IMAGE_TYPES)
}).array('evidence', 5);

/**
 * Message Media Upload Middleware
 * Single image or video, max 50MB for videos
 */
export const uploadMessageMedia = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB for videos
  },
  fileFilter: createFileFilter(ALLOWED_MEDIA_TYPES)
}).single('media');

/**
 * Multer Error Handler
 * Wrap multer middleware to handle errors properly
 */
export const handleMulterError = (uploadMiddleware) => {
  return (req, res, next) => {
    uploadMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('File size too large', 400));
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return next(new AppError('Too many files', 400));
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(new AppError('Unexpected field name', 400));
        }
        return next(new AppError('File upload error', 400));
      }
      if (err) {
        return next(err);
      }
      next();
    });
  };
};

/**
 * Parse JSON fields from multipart form data
 * Fields like 'event' and 'tags' are sent as JSON strings from mobile
 */
export const parseJsonFields = (fieldNames = ['event', 'tags']) => {
  return (req, res, next) => {
    for (const field of fieldNames) {
      if (req.body[field] && typeof req.body[field] === 'string') {
        try {
          req.body[field] = JSON.parse(req.body[field]);
        } catch (e) {
          // Keep as string if parsing fails
        }
      }
    }
    next();
  };
};

export default {
  uploadAvatar: handleMulterError(uploadAvatar),
  uploadPostMedia: handleMulterError(uploadPostMedia),
  uploadCheckInProof: handleMulterError(uploadCheckInProof),
  uploadReportEvidence: handleMulterError(uploadReportEvidence),
  uploadMessageMedia: handleMulterError(uploadMessageMedia),
  parseJsonFields
};
