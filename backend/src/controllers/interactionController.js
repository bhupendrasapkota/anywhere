/**
 * Interaction Controller
 * Handles post interactions like interested, attending, views
 */

import { asyncHandler } from '../middleware/index.js';
import * as interactionService from '../services/index.js';

/**
 * @desc    Record post view
 * @route   POST /api/interactions/:postId/view
 * @access  Private
 */
export const recordView = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await interactionService.recordView(req.user._id, postId);

  res.json({
    success: true,
    message: result.isFirstView ? 'First view recorded' : 'View recorded',
    data: result
  });
});

/**
 * @desc    Mark interested in post/event
 * @route   POST /api/interactions/:postId/interested
 * @access  Private
 */
export const markInterested = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await interactionService.markInterested(req.user._id, postId);

  res.status(201).json({
    success: true,
    message: 'Marked as interested',
    data: result
  });
});

/**
 * @desc    Remove interested status
 * @route   DELETE /api/interactions/:postId/interested
 * @access  Private
 */
export const removeInterested = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  await interactionService.removeInterested(req.user._id, postId);

  res.json({
    success: true,
    message: 'Interest removed'
  });
});

/**
 * @desc    Mark attending event
 * @route   POST /api/interactions/:postId/attending
 * @access  Private
 */
export const markAttending = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await interactionService.markAttending(req.user._id, postId);

  res.status(201).json({
    success: true,
    message: 'Marked as attending',
    data: result
  });
});

/**
 * @desc    Remove attending status
 * @route   DELETE /api/interactions/:postId/attending
 * @access  Private
 */
export const removeAttending = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  await interactionService.removeAttending(req.user._id, postId);

  res.json({
    success: true,
    message: 'Attendance removed'
  });
});

/**
 * @desc    Get users interested in post
 * @route   GET /api/interactions/:postId/interested
 * @access  Public
 */
export const getInterestedUsers = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit } = req.query;

  const result = await interactionService.getInterestedUsers(postId, { page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get users attending event
 * @route   GET /api/interactions/:postId/attending
 * @access  Public
 */
export const getAttendingUsers = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit } = req.query;

  const result = await interactionService.getAttendingUsers(postId, { page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get posts user is interested in
 * @route   GET /api/interactions/me/interested
 * @access  Private
 */
export const getMyInterests = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await interactionService.getMyInterests(req.user._id, { page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get events user is attending
 * @route   GET /api/interactions/me/attending
 * @access  Private
 */
export const getMyAttending = asyncHandler(async (req, res) => {
  const { page, limit, upcoming } = req.query;

  const result = await interactionService.getMyAttending(req.user._id, { 
    page, 
    limit,
    upcoming: upcoming === 'true'
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get user's interaction status for a specific post
 * @route   GET /api/interactions/:postId/status
 * @access  Private
 */
export const getMyStatus = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await interactionService.getUserInteractionStatus(req.user._id, postId);

  res.json({
    success: true,
    data: result
  });
});
