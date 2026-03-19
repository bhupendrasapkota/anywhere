/**
 * Check-In Controller
 * Handles location-based check-ins
 */

import { asyncHandler } from '../middleware/index.js';
import * as checkInService from '../services/index.js';
import { isAdmin, isStaff, isManager } from '../utils/roleHelpers.js';

/**
 * @desc    Get user's check-in history
 * @route   GET /api/checkins/me/history
 * @access  Private
 */
export const getMyCheckIns = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await checkInService.getMyCheckIns(req.user._id, {
    page,
    limit
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Check in to a post/event location
 * @route   POST /api/checkins/:postId
 * @access  Private
 */
export const checkIn = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { latitude, longitude } = req.body;

  // Get proof image from file upload if provided
  const proofImage = req.file || null;

  const result = await checkInService.checkIn(postId, req.user._id, {
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
    proofImage
  });

  res.status(201).json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Get check-ins for a post
 * @route   GET /api/checkins/:postId
 * @access  Public
 */
export const getCheckIns = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit } = req.query;

  const result = await checkInService.getCheckIns(postId, {
    page,
    limit
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get check-in count for post
 * @route   GET /api/checkins/:postId/count
 * @access  Public
 */
export const getCheckInCount = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await checkInService.getCheckInCount(postId);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Verify a check-in (staff only)
 * @route   PUT /api/checkins/:checkInId/verify
 * @access  Private/Staff
 */
export const verifyCheckIn = asyncHandler(async (req, res) => {
  const { checkInId } = req.params;
  const { status } = req.body;

  // Check if user has staff permissions
  if (!isAdmin(req.user) && !isStaff(req.user) && !isManager(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Only staff members can verify check-ins'
    });
  }

  const result = await checkInService.verifyCheckIn(checkInId, req.user._id, { status });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});
