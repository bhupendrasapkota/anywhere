/**
 * Cloudinary Helper Utilities
 * Handles file uploads for avatars, posts (photos/videos), and events
 */

import { v2 as cloudinary } from 'cloudinary';
import { AppError } from '../middleware/index.js';

// ============================================================================
// UPLOAD OPERATIONS
// ============================================================================

/**
 * Upload single file buffer to Cloudinary
 * @param {Buffer} fileBuffer - File buffer from multer
 * @param {string} folder - Cloudinary folder path
 * @param {object} options - Additional upload options (transformation, etc.)
 * @returns {Promise<object>} Upload result
 */
export const uploadToCloudinary = async (fileBuffer, folder = 'funcircle', options = {}) => {
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder,
          resource_type: 'auto',
          ...options,
        },
        (error, data) => {
          if (error) return reject(error);
          resolve(data);
        }
      )
      .end(fileBuffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    mediaType: result.resource_type === 'video' ? 'video' : 'image',
    width: result.width,
    height: result.height,
    duration: result.duration,
    format: result.format,
    bytes: result.bytes
  };
};

/**
 * Upload multiple files to Cloudinary (for posts with multiple media)
 * @param {Array<Buffer>} fileBuffers - Array of file buffers
 * @param {string} folder - Cloudinary folder path
 * @param {object} options - Additional upload options
 * @returns {Promise<Array>} Array of upload results
 */
export const uploadMultipleToCloudinary = async (fileBuffers, folder = 'funcircle', options = {}) => {
  const uploadedFiles = [];

  for (const fileBuffer of fileBuffers) {
    const result = await uploadToCloudinary(fileBuffer, folder, options);
    uploadedFiles.push(result);
  }

  return uploadedFiles;
};

// ============================================================================
// DELETE OPERATIONS
// ============================================================================

/**
 * Delete single file from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<object>} Deletion result
 */
export const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw new AppError(`Failed to delete file: ${error.message}`, 500);
  }
};

/**
 * Delete multiple files from Cloudinary
 * @param {Array<string>} publicIds - Array of public IDs
 * @returns {Promise<object>} Deletion results
 */
export const deleteManyFromCloudinary = async (publicIds) => {
  try {
    const result = await cloudinary.api.delete_resources(publicIds);
    return result;
  } catch (error) {
    console.error('Cloudinary batch delete error:', error);
    throw new AppError(`Failed to delete files: ${error.message}`, 500);
  }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string|null} Public ID or null
 */
export const extractPublicId = (url) => {
  if (!url || typeof url !== 'string') return null;

  try {
    const withoutBase = url.split('/upload/')[1];
    const withoutExtension = withoutBase.split('.')[0];
    const parts = withoutExtension.split('/');

    if (/^v\d+$/.test(parts[0])) {
      parts.shift();
    }

    return parts.join('/');
  } catch (error) {
    console.error('Failed to extract publicId from URL:', url, error);
    return null;
  }
};
