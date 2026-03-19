import express from "express";

// Middleware
import { authenticate, uploadAvatar } from "../middleware/index.js";

// Controller
import { userController } from "../controllers/index.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route   PUT /api/users/me
 * @desc    Update current user profile
 * @access  Private
 */
router.put("/me", userController.updateProfile);

/**
 * @route   DELETE /api/users/me
 * @desc    Delete user account
 * @access  Private
 */
router.delete("/me", userController.deleteAccount);

/**
 * @route   PUT /api/users/me/location
 * @desc    Update user location
 * @access  Private
 */
router.put("/me/location", userController.updateLocation);

/**
 * @route   PUT /api/users/me/settings
 * @desc    Update user settings
 * @access  Private
 */
router.put("/me/settings", userController.updateSettings);

/**
 * @route   POST /api/users/me/avatar
 * @desc    Upload user avatar
 * @access  Private
 */
router.post("/me/avatar", uploadAvatar, userController.uploadAvatar);

/**
 * @route   DELETE /api/users/me/avatar
 * @desc    Delete user avatar
 * @access  Private
 */
router.delete("/me/avatar", userController.deleteAvatar);

/**
 * @route   GET /api/users/me/stats
 * @desc    Get user statistics (posts, check-ins, events attended)
 * @access  Private
 */
router.get("/me/stats", userController.getMyStats);

/**
 * @route   POST /api/users/me/block/:userId
 * @desc    Block another user
 * @access  Private
 */
router.post("/me/block/:userId", userController.blockUser);

/**
 * @route   DELETE /api/users/me/block/:userId
 * @desc    Unblock a user
 * @access  Private
 */
router.delete("/me/block/:userId", userController.unblockUser);

/**
 * @route   GET /api/users/me/blocked
 * @desc    Get list of blocked users
 * @access  Private
 */
router.get("/me/blocked", userController.getBlockedUsers);

/**
 * @route   GET /api/users/nearby
 * @desc    Get nearby active users
 * @access  Private
 */
router.get("/nearby", userController.getNearbyUsers);

/**
 * @route   GET /api/users/username/:username
 * @desc    Get user profile by username
 * @access  Private
 */
router.get("/username/:username", userController.getUserByUsername);

/**
 * @route   GET /api/users/:userId
 * @desc    Get user profile by ID
 * @access  Private
 */
router.get("/:userId", userController.getUserById);

export default router;
