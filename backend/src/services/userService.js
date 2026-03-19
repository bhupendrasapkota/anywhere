/**
 * User Service
 * Business logic for user operations
 */

import { User, Post, CheckIn, ActiveSession, BlockedUser } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryHelper.js';
import { validateDisplayName } from '../helpers/validationHelper.js';
import {
  ACCOUNT_STATUS_DELETED,
  ACCOUNT_STATUS_ACTIVE,
  MIN_DISCOVERY_RADIUS_METERS,
  MAX_DISCOVERY_RADIUS_METERS,
  POST_TYPE_EVENT,
  POST_STATUS_DELETED
} from '../constants/index.js';

/**
 * Get user by ID
 */
export const getUserById = async (userId, selectFields = '-passwordHash') => {
  const user = await User.findById(userId).select(selectFields);
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.accountStatus === ACCOUNT_STATUS_DELETED) {
    throw new AppError('User not found', 404);
  }

  return user;
};

/**
 * Get user by username
 */
export const getUserByUsername = async (username, selectFields = 'username profile.displayName profile.avatar profile.bio role stats accountStatus') => {
  const user = await User.findOne({ username: username.toLowerCase() }).select(selectFields);
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.accountStatus === ACCOUNT_STATUS_DELETED) {
    throw new AppError('User not found', 404);
  }

  return user;
};

/**
 * Update user profile
 */
export const updateUserProfile = async (userId, profileData) => {
  const { displayName, bio, phone } = profileData;
  
  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update profile fields
  if (displayName !== undefined) {
    const validatedDisplayName = validateDisplayName(displayName);
    user.profile.displayName = validatedDisplayName;
  }

  if (bio !== undefined) {
    if (bio && bio.length > 500) {
      throw new AppError('Bio must not exceed 500 characters', 400);
    }
    user.profile.bio = bio.trim();
  }

  if (phone !== undefined) {
    user.profile.phone = phone ? phone.trim() : undefined;
  }

  await user.save();
  return user;
};

/**
 * Delete user account (soft delete)
 */
export const deleteUserAccount = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Mark account as deleted (soft delete)
  user.accountStatus = ACCOUNT_STATUS_DELETED;
  user.email = `deleted_${user._id}@funcircle.deleted`;
  // Use only last 20 chars of _id to stay within 30 char limit (del_ + 20 chars = 24)
  user.username = `del_${user._id.toString().slice(-20)}`;
  await user.save();

  // Delete all active sessions
  await ActiveSession.deleteMany({ userId: user._id });

  return user;
};

/**
 * Update user location
 */
export const updateUserLocation = async (userId, latitude, longitude) => {
  // Validate coordinates
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new AppError('Valid latitude and longitude are required', 400);
  }

  if (latitude < -90 || latitude > 90) {
    throw new AppError('Latitude must be between -90 and 90', 400);
  }

  if (longitude < -180 || longitude > 180) {
    throw new AppError('Longitude must be between -180 and 180', 400);
  }

  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update location (MongoDB uses [longitude, latitude] format)
  user.location.coordinates = [longitude, latitude];
  user.location.updatedAt = new Date();
  user.lastActiveAt = new Date();

  await user.save();

  return {
    latitude,
    longitude,
    updatedAt: user.location.updatedAt
  };
};

/**
 * Update user settings
 */
export const updateUserSettings = async (userId, settingsData) => {
  const { notificationsEnabled, locationSharingEnabled, discoveryRadiusMeters } = settingsData;

  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Update settings
  if (notificationsEnabled !== undefined) {
    user.settings.notificationsEnabled = Boolean(notificationsEnabled);
  }

  if (locationSharingEnabled !== undefined) {
    user.settings.locationSharingEnabled = Boolean(locationSharingEnabled);
  }

  if (discoveryRadiusMeters !== undefined) {
    const radius = Number(discoveryRadiusMeters);
    
    if (isNaN(radius)) {
      throw new AppError('Discovery radius must be a number', 400);
    }

    if (radius < MIN_DISCOVERY_RADIUS_METERS || radius > MAX_DISCOVERY_RADIUS_METERS) {
      throw new AppError(
        `Discovery radius must be between ${MIN_DISCOVERY_RADIUS_METERS} and ${MAX_DISCOVERY_RADIUS_METERS} meters`,
        400
      );
    }

    user.settings.discoveryRadiusMeters = radius;
  }

  await user.save();
  return user.settings;
};

/**
 * Upload user avatar
 */
export const uploadUserAvatar = async (userId, file) => {
  if (!file) {
    throw new AppError('No file provided', 400);
  }

  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Delete old avatar if exists
  if (user.profile.avatar && user.profile.avatar.publicId) {
    try {
      await deleteFromCloudinary(user.profile.avatar.publicId);
    } catch (error) {
      console.error('Error deleting old avatar:', error);
    }
  }

  // Upload new avatar to Cloudinary (pass buffer directly for faster upload)
  const result = await uploadToCloudinary(
    file.buffer,
    'funcircle/avatars',
    {
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
        { quality: 'auto:good' }
      ]
    }
  );

  // Update user avatar
  user.profile.avatar = {
    url: result.url,
    publicId: result.publicId
  };

  await user.save();
  return user.profile.avatar;
};

/**
 * Delete user avatar
 */
export const deleteUserAvatar = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.profile.avatar || !user.profile.avatar.publicId) {
    throw new AppError('No avatar to delete', 400);
  }

  // Delete from Cloudinary
  await deleteFromCloudinary(user.profile.avatar.publicId);

  // Remove from user profile
  user.profile.avatar = undefined;
  await user.save();

  return true;
};

/**
 * Get user statistics
 */
export const getUserStats = async (userId) => {
  const user = await User.findById(userId).select('stats');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Get detailed stats from related collections
  const [postsCount, eventsCount, checkInsCount] = await Promise.all([
    Post.countDocuments({ authorId: userId, status: { $ne: POST_STATUS_DELETED } }),
    Post.countDocuments({ 
      authorId: userId, 
      postType: POST_TYPE_EVENT,
      status: { $ne: POST_STATUS_DELETED } 
    }),
    CheckIn.countDocuments({ userId })
  ]);

  // Update user stats if they're different
  if (
    user.stats.postsCount !== postsCount ||
    user.stats.eventsCount !== eventsCount ||
    user.stats.checkInsCount !== checkInsCount
  ) {
    user.stats.postsCount = postsCount;
    user.stats.eventsCount = eventsCount;
    user.stats.checkInsCount = checkInsCount;
    await user.save();
  }

  return {
    postsCount,
    eventsCount,
    checkInsCount,
    reputationScore: user.stats.reputationScore
  };
};

/**
 * Get nearby active users
 */
export const getNearbyActiveUsers = async (userId, radius = 5000, limit = 20) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.location || !user.location.coordinates || 
      (user.location.coordinates[0] === 0 && user.location.coordinates[1] === 0)) {
    throw new AppError('Please update your location first', 400);
  }

  // Find nearby users using geospatial query
  const nearbyUsers = await User.find({
    _id: { $ne: userId },
    accountStatus: ACCOUNT_STATUS_ACTIVE,
    'settings.locationSharingEnabled': true,
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: user.location.coordinates
        },
        $maxDistance: Number(radius)
      }
    }
  })
  .select('username profile.displayName profile.avatar stats.reputationScore location.updatedAt')
  .limit(Number(limit));

  return nearbyUsers;
};

/**
 * Block user
 */
export const blockUserById = async (currentUserId, userIdToBlock) => {
  if (userIdToBlock === currentUserId.toString()) {
    throw new AppError('Cannot block yourself', 400);
  }

  const userToBlock = await User.findById(userIdToBlock);
  if (!userToBlock) {
    throw new AppError('User not found', 404);
  }

  if (userToBlock.accountStatus === ACCOUNT_STATUS_DELETED) {
    throw new AppError('User not found', 404);
  }

  // Check if already blocked
  const existingBlock = await BlockedUser.findOne({
    userId: currentUserId,
    blockedUserId: userIdToBlock
  });

  if (existingBlock) {
    throw new AppError('User is already blocked', 400);
  }

  // Create block entry
  await BlockedUser.create({
    userId: currentUserId,
    blockedUserId: userIdToBlock
  });

  return { 
    success: true,
    blockedUserId: userIdToBlock,
    blockedUsername: userToBlock.username 
  };
};

/**
 * Unblock user
 */
export const unblockUserById = async (currentUserId, userIdToUnblock) => {
  // Find and delete the block entry
  const blockEntry = await BlockedUser.findOneAndDelete({
    userId: currentUserId,
    blockedUserId: userIdToUnblock
  });

  if (!blockEntry) {
    throw new AppError('User is not blocked', 400);
  }

  return { 
    success: true,
    unblockedUserId: userIdToUnblock 
  };
};

/**
 * Check if a user has blocked another user
 */
export const isUserBlocked = async (userId, targetUserId) => {
  return await BlockedUser.isBlocked(userId, targetUserId);
};

/**
 * Check if there's mutual blocking between two users
 */
export const isMutuallyBlocked = async (userId1, userId2) => {
  const [blocked1, blocked2] = await Promise.all([
    BlockedUser.isBlocked(userId1, userId2),
    BlockedUser.isBlocked(userId2, userId1)
  ]);
  return blocked1 || blocked2;
};

/**
 * Get list of blocked users
 */
export const getBlockedUsers = async (userId, limit = 50) => {
  const blockedEntries = await BlockedUser.find({ userId })
    .populate('blockedUserId', 'username profile.displayName profile.avatar')
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  return blockedEntries.map(entry => ({
    _id: entry.blockedUserId._id,
    username: entry.blockedUserId.username,
    profile: {
      displayName: entry.blockedUserId.profile?.displayName || entry.blockedUserId.username,
      avatar: entry.blockedUserId.profile?.avatar
    }
  }));
};

export default {
  getUserById,
  getUserByUsername,
  updateUserProfile,
  deleteUserAccount,
  updateUserLocation,
  updateUserSettings,
  uploadUserAvatar,
  deleteUserAvatar,
  getUserStats,
  getNearbyActiveUsers,
  blockUserById,
  unblockUserById,
  isUserBlocked,
  isMutuallyBlocked,
  getBlockedUsers
};
