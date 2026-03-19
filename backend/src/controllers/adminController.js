/**
 * Admin Controller
 * Handles administrative operations
 */

import { asyncHandler } from '../middleware/index.js';
import * as adminService from '../services/index.js';

/**
 * @desc    Get all users with filters
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, search, role, status, sortBy, sortOrder } = req.query;

  const result = await adminService.getAllUsers({
    page,
    limit,
    search,
    role,
    status,
    sortBy,
    sortOrder
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get user details
 * @route   GET /api/admin/users/:userId
 * @access  Private (Admin)
 */
export const getUserDetails = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await adminService.getUserDetails(userId);

  res.json({
    success: true,
    data: { user }
  });
});

/**
 * @desc    Suspend user account
 * @route   PUT /api/admin/users/:userId/suspend
 * @access  Private (Admin)
 */
export const suspendUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { reason, duration } = req.body;

  const result = await adminService.suspendUser(userId, req.user._id, { reason, duration });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Ban user account permanently
 * @route   PUT /api/admin/users/:userId/ban
 * @access  Private (Admin)
 */
export const banUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { reason } = req.body;

  const result = await adminService.banUser(userId, req.user._id, { reason });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Unsuspend user account
 * @route   PUT /api/admin/users/:userId/unsuspend
 * @access  Private (Admin)
 */
export const unsuspendUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const result = await adminService.unsuspendUser(userId, req.user._id);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Change user role
 * @route   PUT /api/admin/users/:userId/role
 * @access  Private (Admin)
 */
export const changeUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  const result = await adminService.changeUserRole(userId, req.user._id, { role });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Get platform overview analytics
 * @route   GET /api/admin/analytics/overview
 * @access  Private (Admin)
 */
export const getOverviewAnalytics = asyncHandler(async (req, res) => {
  const result = await adminService.getOverviewAnalytics();

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get user analytics
 * @route   GET /api/admin/analytics/users
 * @access  Private (Admin)
 */
export const getUserAnalytics = asyncHandler(async (req, res) => {
  const { days } = req.query;

  const result = await adminService.getUserAnalytics({ days: parseInt(days) || 30 });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get post analytics
 * @route   GET /api/admin/analytics/posts
 * @access  Private (Admin)
 */
export const getPostAnalytics = asyncHandler(async (req, res) => {
  const { days } = req.query;

  const result = await adminService.getPostAnalytics({ days: parseInt(days) || 30 });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get revenue analytics
 * @route   GET /api/admin/analytics/revenue
 * @access  Private (Admin)
 */
export const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { days } = req.query;

  const result = await adminService.getRevenueAnalytics({ days: parseInt(days) || 30 });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get geographic heatmap data
 * @route   GET /api/admin/analytics/geo
 * @access  Private (Admin)
 */
export const getGeoAnalytics = asyncHandler(async (req, res) => {
  const result = await adminService.getGeoAnalytics();

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Send broadcast notification to all users
 * @route   POST /api/admin/broadcast
 * @access  Private (Admin)
 */
export const sendBroadcast = asyncHandler(async (req, res) => {
  const { title, message, targetRoles } = req.body;

  const result = await adminService.sendBroadcast(req.user._id, {
    title,
    message,
    targetRoles
  });

  res.status(201).json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Get activity logs
 * @route   GET /api/admin/activity-logs
 * @access  Private (Admin)
 */
export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page, limit, action, userId } = req.query;

  const result = await adminService.getActivityLogs({ page, limit, action, userId });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get active sessions
 * @route   GET /api/admin/sessions/active
 * @access  Private (Admin)
 */
export const getActiveSessions = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await adminService.getActiveSessions({ page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Force terminate user session
 * @route   DELETE /api/admin/sessions/:sessionId
 * @access  Private (Admin)
 */
export const terminateSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;

  const result = await adminService.terminateSession(sessionId, req.user._id);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Delete any post
 * @route   DELETE /api/admin/posts/:postId
 * @access  Private (Admin)
 */
export const deletePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { reason } = req.body;

  const result = await adminService.adminDeletePost(postId, req.user._id, { reason });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});
