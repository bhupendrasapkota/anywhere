import express from 'express';
import { authenticate, uploadCheckInProof } from '../middleware/index.js';
import { checkInController } from '../controllers/index.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/checkins/me/history
 * @desc    Get user's check-in history
 * @access  Private
 */
router.get('/me/history', checkInController.getMyCheckIns);

/**
 * @route   POST /api/checkins/:postId
 * @desc    Check in to a post/event location
 * @access  Private
 */
router.post('/:postId', uploadCheckInProof, checkInController.checkIn);

/**
 * @route   GET /api/checkins/:postId
 * @desc    Get check-ins for a post
 * @access  Private
 */
router.get('/:postId', checkInController.getCheckIns);

/**
 * @route   GET /api/checkins/:postId/count
 * @desc    Get check-in count for post
 * @access  Private
 */
router.get('/:postId/count', checkInController.getCheckInCount);

/**
 * @route   PUT /api/checkins/:checkInId/verify
 * @desc    Manually verify check-in (Staff/Admin)
 * @access  Private (Staff/Admin)
 */
router.put('/:checkInId/verify', checkInController.verifyCheckIn);

export default router;
