import { asyncHandler, AppError } from '../middleware/index.js';
import * as userService from '../services/index.js';

/**
 * @desc    Update user profile
 * @route   PUT /api/users/me
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user }
  });
});

/**
 * @desc    Delete user account
 * @route   DELETE /api/users/me
 * @access  Private
 */
export const deleteAccount = asyncHandler(async (req, res) => {
  await userService.deleteUserAccount(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Account deleted successfully'
  });
});

/**
 * @desc    Update user location
 * @route   PUT /api/users/me/location
 * @access  Private
 */
export const updateLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body;
  
  const location = await userService.updateUserLocation(req.user._id, latitude, longitude);

  res.status(200).json({
    success: true,
    message: 'Location updated successfully',
    data: { location }
  });
});

/**
 * @desc    Update user settings
 * @route   PUT /api/users/me/settings
 * @access  Private
 */
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await userService.updateUserSettings(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: 'Settings updated successfully',
    data: { settings }
  });
});

/**
 * @desc    Upload user avatar
 * @route   POST /api/users/me/avatar
 * @access  Private
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const avatar = await userService.uploadUserAvatar(req.user._id, req.file);

  res.status(200).json({
    success: true,
    message: 'Avatar uploaded successfully',
    data: { avatar }
  });
});

/**
 * @desc    Delete user avatar
 * @route   DELETE /api/users/me/avatar
 * @access  Private
 */
export const deleteAvatar = asyncHandler(async (req, res) => {
  await userService.deleteUserAvatar(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Avatar deleted successfully'
  });
});

/**
 * @desc    Get user statistics
 * @route   GET /api/users/me/stats
 * @access  Private
 */
export const getMyStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStats(req.user._id);

  res.status(200).json({
    success: true,
    data: { stats }
  });
});

/**
 * @desc    Block another user
 * @route   POST /api/users/me/block/:userId
 * @access  Private
 */
export const blockUser = asyncHandler(async (req, res) => {
  const result = await userService.blockUserById(req.user._id, req.params.userId);

  res.status(200).json({
    success: true,
    message: 'User blocked successfully',
    data: result
  });
});

/**
 * @desc    Unblock a user
 * @route   DELETE /api/users/me/block/:userId
 * @access  Private
 */
export const unblockUser = asyncHandler(async (req, res) => {
  const result = await userService.unblockUserById(req.user._id, req.params.userId);

  res.status(200).json({
    success: true,
    message: 'User unblocked successfully',
    data: result
  });
});

/**
 * @desc    Get list of blocked users
 * @route   GET /api/users/me/blocked
 * @access  Private
 */
export const getBlockedUsers = asyncHandler(async (req, res) => {
  const { limit = 50 } = req.query;
  
  const blockedUsers = await userService.getBlockedUsers(req.user._id, limit);

  res.status(200).json({
    success: true,
    data: blockedUsers,
    pagination: {
      total: blockedUsers.length,
      limit: Number(limit),
      page: 1,
      totalPages: 1
    }
  });
});

/**
 * @desc    Get nearby active users
 * @route   GET /api/users/nearby
 * @access  Private
 */
export const getNearbyUsers = asyncHandler(async (req, res) => {
  const { radius = 5000, limit = 20 } = req.query;
  
  // Validate radius (max 100km)
  const numRadius = Number(radius);
  if (isNaN(numRadius) || numRadius < 500 || numRadius > 100000) {
    throw new AppError('Radius must be between 500 and 100000 meters', 400);
  }
  
  const users = await userService.getNearbyActiveUsers(req.user._id, numRadius, limit);

  res.status(200).json({
    success: true,
    data: {
      users,
      count: users.length
    }
  });
});

/**
 * @desc    Get user by username
 * @route   GET /api/users/username/:username
 * @access  Private
 */
export const getUserByUsername = asyncHandler(async (req, res) => {
  const user = await userService.getUserByUsername(req.params.username);

  res.status(200).json({
    success: true,
    data: { user }
  });
});

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:userId
 * @access  Private
 */
export const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(
    req.params.userId,
    'username profile.displayName profile.avatar profile.bio role stats accountStatus'
  );

  res.status(200).json({
    success: true,
    data: { user }
  });
});
