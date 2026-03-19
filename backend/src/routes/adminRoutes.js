import express from "express";
import { authenticate } from "../middleware/auth.js";
import {
  requireAdmin,
  requireUserSuspender,
  requireUserBanner,
  requireContentDeleter,
  requireSystemAnalyticsViewer,
} from "../middleware/authorize.js";
import * as adminController from "../controllers/adminController.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  Private (Admin)
 */
router.get("/users", requireAdmin, adminController.getAllUsers);

/**
 * @route   GET /api/admin/users/:userId
 * @desc    Get user details
 * @access  Private (Admin)
 */
router.get("/users/:userId", requireAdmin, adminController.getUserDetails);

/**
 * @route   PUT /api/admin/users/:userId/suspend
 * @desc    Suspend user account
 * @access  Private (Admin)
 */
router.put("/users/:userId/suspend", requireUserSuspender, adminController.suspendUser);

/**
 * @route   PUT /api/admin/users/:userId/ban
 * @desc    Ban user account permanently
 * @access  Private (Admin)
 */
router.put("/users/:userId/ban", requireUserBanner, adminController.banUser);

/**
 * @route   PUT /api/admin/users/:userId/unsuspend
 * @desc    Unsuspend user account
 * @access  Private (Admin)
 */
router.put("/users/:userId/unsuspend", requireUserSuspender, adminController.unsuspendUser);

/**
 * @route   PUT /api/admin/users/:userId/role
 * @desc    Change user role
 * @access  Private (Admin)
 */
router.put("/users/:userId/role", requireAdmin, adminController.changeUserRole);

/**
 * @route   GET /api/admin/analytics/overview
 * @desc    Get platform overview analytics
 * @access  Private (Admin)
 */
router.get("/analytics/overview", requireSystemAnalyticsViewer, adminController.getOverviewAnalytics);

/**
 * @route   GET /api/admin/analytics/users
 * @desc    Get user analytics
 * @access  Private (Admin)
 */
router.get("/analytics/users", requireSystemAnalyticsViewer, adminController.getUserAnalytics);

/**
 * @route   GET /api/admin/analytics/posts
 * @desc    Get post analytics
 * @access  Private (Admin)
 */
router.get("/analytics/posts", requireSystemAnalyticsViewer, adminController.getPostAnalytics);

/**
 * @route   GET /api/admin/analytics/revenue
 * @desc    Get revenue analytics
 * @access  Private (Admin)
 */
router.get("/analytics/revenue", requireSystemAnalyticsViewer, adminController.getRevenueAnalytics);

/**
 * @route   GET /api/admin/analytics/geo
 * @desc    Get geographic heatmap data (posts/users by location)
 * @access  Private (Admin)
 */
router.get("/analytics/geo", requireSystemAnalyticsViewer, adminController.getGeoAnalytics);

/**
 * @route   POST /api/admin/broadcast
 * @desc    Send broadcast notification to all users
 * @access  Private (Admin)
 */
router.post("/broadcast", requireAdmin, adminController.sendBroadcast);

/**
 * @route   GET /api/admin/activity-logs
 * @desc    Get activity logs
 * @access  Private (Admin)
 */
router.get("/activity-logs", requireAdmin, adminController.getActivityLogs);

/**
 * @route   GET /api/admin/sessions/active
 * @desc    Get active sessions
 * @access  Private (Admin)
 */
router.get("/sessions/active", requireAdmin, adminController.getActiveSessions);

/**
 * @route   DELETE /api/admin/sessions/:sessionId
 * @desc    Force terminate user session (force logout)
 * @access  Private (Admin)
 */
router.delete("/sessions/:sessionId", requireAdmin, adminController.terminateSession);

/**
 * @route   DELETE /api/admin/posts/:postId
 * @desc    Delete any post
 * @access  Private (Admin)
 */
router.delete("/posts/:postId", requireContentDeleter, adminController.deletePost);

export default router;
