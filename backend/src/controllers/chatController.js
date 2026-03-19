/**
 * Chat Controller
 * Handles chat rooms and messaging
 */

import { asyncHandler } from '../middleware/index.js';
import * as chatService from '../services/index.js';
import { isAdmin, isStaff } from '../utils/roleHelpers.js';

/**
 * @desc    Get user's active chat rooms
 * @route   GET /api/chat/me/rooms
 * @access  Private
 */
export const getMyRooms = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await chatService.getMyRooms(req.user._id, { page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Edit message content
 * @route   PUT /api/chat/messages/:messageId
 * @access  Private (Sender)
 */
export const editMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const { text } = req.body;

  const message = await chatService.editMessage(messageId, req.user._id, text);

  res.json({
    success: true,
    message: 'Message edited',
    data: { message }
  });
});

/**
 * @desc    Delete message (soft delete)
 * @route   DELETE /api/chat/messages/:messageId
 * @access  Private (Sender/Staff/Admin)
 */
export const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  const userIsAdmin = isAdmin(req.user) || isStaff(req.user);

  await chatService.deleteMessage(messageId, req.user._id, userIsAdmin);

  res.json({
    success: true,
    message: 'Message deleted'
  });
});

/**
 * @desc    Get chat room details for post
 * @route   GET /api/chat/:postId/room
 * @access  Private
 */
export const getChatRoom = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await chatService.getChatRoom(postId, req.user._id);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Join chat room
 * @route   POST /api/chat/:postId/join
 * @access  Private
 */
export const joinRoom = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  const result = await chatService.joinRoom(postId, req.user._id);

  res.status(201).json({
    success: true,
    message: 'Joined chat room',
    data: result
  });
});

/**
 * @desc    Leave chat room
 * @route   POST /api/chat/:postId/leave
 * @access  Private
 */
export const leaveRoom = asyncHandler(async (req, res) => {
  const { postId } = req.params;

  await chatService.leaveRoom(postId, req.user._id);

  res.json({
    success: true,
    message: 'Left chat room'
  });
});

/**
 * @desc    Broadcast typing indicator to room
 * @route   POST /api/chat/:postId/typing
 * @access  Private
 */
export const sendTypingIndicator = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { isTyping = true } = req.body;

  await chatService.broadcastTyping(postId, req.user._id, isTyping);

  res.json({
    success: true
  });
});

/**
 * @desc    Get chat messages for post
 * @route   GET /api/chat/:postId/messages
 * @access  Private
 */
export const getMessages = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit, before } = req.query;

  const result = await chatService.getMessages(postId, req.user._id, {
    page,
    limit,
    before
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Send message to chat room
 * @route   POST /api/chat/:postId/messages
 * @access  Private
 */
export const sendMessage = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { text } = req.body;

  const message = await chatService.sendMessage(
    postId,
    req.user._id,
    { text },
    req.file // Optional image upload
  );

  res.status(201).json({
    success: true,
    message: 'Message sent',
    data: { message }
  });
});

/**
 * @desc    Get chat room participants
 * @route   GET /api/chat/:postId/participants
 * @access  Private
 */
export const getParticipants = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { page, limit } = req.query;

  const result = await chatService.getParticipants(postId, req.user._id, {
    page,
    limit
  });

  res.json({
    success: true,
    data: result
  });
});
