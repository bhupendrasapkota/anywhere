import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { interactionController } from '../controllers/index.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

// ============================================================================
// USER'S INTERACTIONS (must be before /:postId routes)
// ============================================================================

/**
 * @route   GET /api/interactions/me/interested
 * @desc    Get posts user is interested in
 * @access  Private
 */
router.get('/me/interested', interactionController.getMyInterests);

/**
 * @route   GET /api/interactions/me/attending
 * @desc    Get events user is attending
 * @access  Private
 */
router.get('/me/attending', interactionController.getMyAttending);

// ============================================================================
// POST-SPECIFIC INTERACTIONS
// ============================================================================

/**
 * @route   POST /api/interactions/:postId/view
 * @desc    Record post view
 * @access  Private
 */
router.post('/:postId/view', interactionController.recordView);

/**
 * @route   POST /api/interactions/:postId/interested
 * @desc    Mark interested in post/event
 * @access  Private
 */
router.post('/:postId/interested', interactionController.markInterested);

/**
 * @route   DELETE /api/interactions/:postId/interested
 * @desc    Remove interested status
 * @access  Private
 */
router.delete('/:postId/interested', interactionController.removeInterested);

/**
 * @route   POST /api/interactions/:postId/attending
 * @desc    Mark attending event
 * @access  Private
 */
router.post('/:postId/attending', interactionController.markAttending);

/**
 * @route   DELETE /api/interactions/:postId/attending
 * @desc    Remove attending status
 * @access  Private
 */
router.delete('/:postId/attending', interactionController.removeAttending);

/**
 * @route   GET /api/interactions/:postId/status
 * @desc    Get user's interaction status for a post
 * @access  Private
 */
router.get('/:postId/status', interactionController.getMyStatus);

/**
 * @route   GET /api/interactions/:postId/interested
 * @desc    Get users interested in post
 * @access  Private
 */
router.get('/:postId/interested', interactionController.getInterestedUsers);

/**
 * @route   GET /api/interactions/:postId/attending
 * @desc    Get users attending event
 * @access  Private
 */
router.get('/:postId/attending', interactionController.getAttendingUsers);

export default router;
