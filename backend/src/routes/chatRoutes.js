import express from 'express';
import { authenticate, uploadMessageMedia } from '../middleware/index.js';
import { chatController } from '../controllers/index.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/chat/me/rooms
 * @desc    Get user's active chat rooms
 * @access  Private
 */
router.get('/me/rooms', chatController.getMyRooms);

/**
 * @route   PUT /api/chat/messages/:messageId
 * @desc    Edit message content (within time limit)
 * @access  Private (Sender)
 */
router.put('/messages/:messageId', chatController.editMessage);

/**
 * @route   DELETE /api/chat/messages/:messageId
 * @desc    Delete message (soft delete)
 * @access  Private (Sender/Staff/Admin)
 */
router.delete('/messages/:messageId', chatController.deleteMessage);

/**
 * @route   GET /api/chat/:postId/room
 * @desc    Get chat room details for post
 * @access  Private
 */
router.get('/:postId/room', chatController.getChatRoom);

/**
 * @route   POST /api/chat/:postId/join
 * @desc    Join chat room
 * @access  Private
 */
router.post('/:postId/join', chatController.joinRoom);

/**
 * @route   POST /api/chat/:postId/leave
 * @desc    Leave chat room
 * @access  Private
 */
router.post('/:postId/leave', chatController.leaveRoom);

/**
 * @route   POST /api/chat/:postId/typing
 * @desc    Broadcast typing indicator to room
 * @access  Private
 */
router.post('/:postId/typing', chatController.sendTypingIndicator);

/**
 * @route   GET /api/chat/:postId/messages
 * @desc    Get chat messages for post
 * @access  Private
 */
router.get('/:postId/messages', chatController.getMessages);

/**
 * @route   POST /api/chat/:postId/messages
 * @desc    Send message to chat room
 * @access  Private
 */
router.post('/:postId/messages', uploadMessageMedia, chatController.sendMessage);

/**
 * @route   GET /api/chat/:postId/participants
 * @desc    Get chat room participants
 * @access  Private
 */
router.get('/:postId/participants', chatController.getParticipants);

export default router;
