/**
 * CheckIn Service
 * Business logic for location-based check-ins at posts/events
 */

import mongoose from 'mongoose';
import { CheckIn, Post } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { uploadToCloudinary } from '../utils/cloudinaryHelper.js';
import {
  POST_STATUS_ACTIVE,
  VERIFICATION_STATUS_VERIFIED,
  VERIFICATION_STATUS_SUSPICIOUS,
  VERIFICATION_STATUS_FAILED,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in meters
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

/**
 * Validate post exists and is active
 */
const validatePost = async (postId) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError('Invalid post ID', 400);
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status !== POST_STATUS_ACTIVE) {
    throw new AppError('Post is not active', 400);
  }

  return post;
};

/**
 * Validate check-in exists
 */
const validateCheckIn = async (checkInId) => {
  if (!mongoose.Types.ObjectId.isValid(checkInId)) {
    throw new AppError('Invalid check-in ID', 400);
  }

  const checkIn = await CheckIn.findById(checkInId)
    .populate('userId', 'username profile.displayName profile.avatar')
    .populate('postId', 'content.title location');

  if (!checkIn) {
    throw new AppError('Check-in not found', 404);
  }

  return checkIn;
};

// ============================================================================
// USER OPERATIONS
// ============================================================================

/**
 * Get user's check-in history
 */
export const getMyCheckIns = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [checkIns, totalCount] = await Promise.all([
    CheckIn.find({ userId })
      .populate('postId', 'content.title content.media location.placeName event.startTime')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    CheckIn.countDocuments({ userId })
  ]);

  return {
    checkIns,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Check in to a post/event location
 */
export const checkIn = async (postId, userId, checkInData) => {
  const { latitude, longitude, proofImage } = checkInData;

  // Validate required fields
  if (latitude === undefined || longitude === undefined) {
    throw new AppError('Location coordinates are required', 400);
  }

  // Validate coordinates
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new AppError('Invalid coordinates', 400);
  }

  // Validate post
  const post = await validatePost(postId);

  // Check if user already checked in to this post
  const existingCheckIn = await CheckIn.findOne({ userId, postId });
  if (existingCheckIn) {
    throw new AppError('You have already checked in to this post', 400);
  }

  // Get post location
  const postLocation = post.location?.coordinates;
  if (!postLocation || postLocation.length !== 2) {
    throw new AppError('Post does not have a valid location', 400);
  }

  // Calculate distance from post
  const [postLon, postLat] = postLocation; // GeoJSON format: [longitude, latitude]
  const distanceMeters = calculateDistance(latitude, longitude, postLat, postLon);

  // Determine verification status based on distance
  const MAX_DISTANCE = 100; // 100 meters
  const SUSPICIOUS_DISTANCE = 500; // 500 meters
  
  let verificationStatus;
  if (distanceMeters <= MAX_DISTANCE) {
    verificationStatus = VERIFICATION_STATUS_VERIFIED;
  } else if (distanceMeters <= SUSPICIOUS_DISTANCE) {
    verificationStatus = VERIFICATION_STATUS_SUSPICIOUS;
  } else {
    verificationStatus = VERIFICATION_STATUS_FAILED;
  }

  // Handle proof image if provided (from multer memory storage)
  let proofMedia = null;
  if (proofImage && proofImage.buffer) {
    try {
      const uploadResult = await uploadToCloudinary(proofImage.buffer, {
        folder: 'checkins',
        resource_type: 'image'
      });
      proofMedia = {
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id
      };
    } catch (error) {
      // Continue without proof image if upload fails
      console.error('Proof image upload failed:', error.message);
    }
  }

  // Create check-in
  const checkInRecord = await CheckIn.create({
    userId,
    postId,
    location: {
      type: 'Point',
      coordinates: [longitude, latitude]
    },
    distanceMeters: Math.round(distanceMeters),
    verificationStatus,
    proofMedia
  });

  // Update post's check-in count
  await Post.updateOne(
    { _id: postId },
    { $inc: { 'metrics.checkInCount': 1 } }
  );

  // Populate user info for response
  await checkInRecord.populate('userId', 'username profile.displayName profile.avatar');

  return {
    checkIn: checkInRecord,
    distanceMeters: Math.round(distanceMeters),
    verificationStatus,
    message: verificationStatus === VERIFICATION_STATUS_VERIFIED 
      ? 'Check-in successful!' 
      : verificationStatus === VERIFICATION_STATUS_SUSPICIOUS
        ? 'Check-in recorded but location seems far from the post'
        : 'Check-in recorded but location verification failed'
  };
};

/**
 * Get all check-ins for a post
 */
export const getCheckIns = async (postId, options = {}) => {
  await validatePost(postId);

  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [checkIns, totalCount] = await Promise.all([
    CheckIn.find({ postId })
      .populate('userId', 'username profile.displayName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    CheckIn.countDocuments({ postId })
  ]);

  return {
    postId,
    checkIns,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get check-in count for a post
 */
export const getCheckInCount = async (postId) => {
  await validatePost(postId);

  const count = await CheckIn.countDocuments({ postId });

  // Also get breakdown by verification status
  const statusBreakdown = await CheckIn.aggregate([
    { $match: { postId: new mongoose.Types.ObjectId(postId) } },
    {
      $group: {
        _id: '$verificationStatus',
        count: { $sum: 1 }
      }
    }
  ]);

  const breakdown = {
    verified: 0,
    suspicious: 0,
    failed: 0
  };

  statusBreakdown.forEach(item => {
    if (item._id) {
      breakdown[item._id] = item.count;
    }
  });

  return {
    postId,
    totalCount: count,
    breakdown
  };
};

// ============================================================================
// STAFF OPERATIONS
// ============================================================================

/**
 * Manually verify a check-in (Staff/Admin)
 */
export const verifyCheckIn = async (checkInId, staffId, verificationData = {}) => {
  const { status = VERIFICATION_STATUS_VERIFIED } = verificationData;

  // Validate status
  if (![VERIFICATION_STATUS_VERIFIED, VERIFICATION_STATUS_SUSPICIOUS, VERIFICATION_STATUS_FAILED].includes(status)) {
    throw new AppError('Invalid verification status', 400);
  }

  const checkIn = await validateCheckIn(checkInId);

  // Update verification status
  checkIn.verificationStatus = status;
  checkIn.verifiedBy = staffId;
  await checkIn.save();

  return {
    checkIn,
    message: `Check-in ${status === VERIFICATION_STATUS_VERIFIED ? 'verified' : 'updated'} successfully`
  };
};

export default {
  getMyCheckIns,
  checkIn,
  getCheckIns,
  getCheckInCount,
  verifyCheckIn
};
