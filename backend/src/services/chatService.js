/**
 * Chat Service
 * Business logic for chat rooms and messaging
 */

import mongoose from 'mongoose';
import { ChatRoom, ChatParticipant, Message, Post, User } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { emitToChat } from '../socket/index.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryHelper.js';
import {
  POST_STATUS_ACTIVE,
  MESSAGE_TYPE_TEXT,
  MESSAGE_TYPE_IMAGE,
  MESSAGE_TYPE_VIDEO,
  MESSAGE_TYPE_SYSTEM,
  MAX_MESSAGE_LENGTH,
  MAX_POSTS_PER_PAGE,
  DEFAULT_MAX_CHAT_PARTICIPANTS
} from '../constants/index.js';

// Message edit time limit (5 minutes)
const MESSAGE_EDIT_LIMIT_MS = 5 * 60 * 1000;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate post exists and is active
 */
const validatePost = async (postId) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError('Invalid post ID', 400);
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status !== POST_STATUS_ACTIVE) {
    throw new AppError('Post is not active', 400);
  }

  return post;
};

/**
 * Validate user is participant of chat room
 */
const validateParticipant = async (chatRoomId, userId) => {
  const participant = await ChatParticipant.findOne({
    chatRoomId,
    userId,
    isActive: true
  });

  if (!participant) {
    throw new AppError('You are not a participant of this chat room', 403);
  }

  return participant;
};

// ============================================================================
// ROOM OPERATIONS
// ============================================================================

/**
 * Get or create chat room for a post
 */
export const getOrCreateChatRoom = async (postId) => {
  const post = await validatePost(postId);

  let room = await ChatRoom.findOne({ postId });

  if (!room) {
    // Create new chat room with post's expiration
    const expiresAt = post.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    room = await ChatRoom.create({
      postId,
      expiresAt,
      maxParticipants: post.event?.capacity || DEFAULT_MAX_CHAT_PARTICIPANTS
    });
  }

  return room;
};

/**
 * Get chat room details for a post
 */
export const getChatRoom = async (postId, userId) => {
  await validatePost(postId);

  const room = await ChatRoom.findOne({ postId })
    .populate('lastMessage.senderId', 'username profile.avatar');

  if (!room) {
    return { exists: false };
  }

  // Check if user is participant
  const participant = await ChatParticipant.findOne({
    chatRoomId: room._id,
    userId,
    isActive: true
  });

  return {
    exists: true,
    room,
    isParticipant: !!participant,
    unreadCount: participant?.unreadCount || 0
  };
};

/**
 * Join a chat room
 */
export const joinRoom = async (postId, userId) => {
  const room = await getOrCreateChatRoom(postId);

  // Check if room is active
  if (!room.isActive || room.expiresAt <= new Date()) {
    throw new AppError('Chat room is no longer active', 400);
  }

  // Check if room is full
  if (room.participantCount >= room.maxParticipants) {
    throw new AppError('Chat room is at full capacity', 400);
  }

  // Check if already a participant
  let participant = await ChatParticipant.findOne({
    chatRoomId: room._id,
    userId
  });

  if (participant) {
    if (participant.isActive) {
      throw new AppError('You are already in this chat room', 400);
    }
    // Reactivate
    participant.isActive = true;
    participant.leftAt = undefined;
    participant.joinedAt = new Date();
    await participant.save();
  } else {
    // Create new participant
    participant = await ChatParticipant.create({
      chatRoomId: room._id,
      userId
    });

    // Increment participant count
    await ChatRoom.updateOne(
      { _id: room._id },
      { $inc: { participantCount: 1 } }
    );
  }

  // Get user info for system message
  const user = await User.findById(userId).select('username profile.displayName');
  const displayName = user.profile?.displayName || user.username;

  // Create system message
  const systemMessage = await Message.create({
    chatRoomId: room._id,
    senderId: userId,
    senderName: displayName,
    messageType: MESSAGE_TYPE_SYSTEM,
    content: {
      text: `${displayName} joined the chat`
    }
  });

  // Emit to room
  try {
    emitToChat(room._id, 'chat:user_joined', {
      userId,
      username: displayName,
      message: systemMessage,
      participantCount: room.participantCount + 1
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return {
    room,
    participant
  };
};

/**
 * Leave a chat room
 */
export const leaveRoom = async (postId, userId) => {
  const room = await ChatRoom.findOne({ postId });
  if (!room) {
    throw new AppError('Chat room not found', 404);
  }

  const participant = await validateParticipant(room._id, userId);

  // Mark participant as left
  participant.isActive = false;
  participant.leftAt = new Date();
  await participant.save();

  // Decrement participant count
  await ChatRoom.updateOne(
    { _id: room._id },
    { $inc: { participantCount: -1 } }
  );

  // Get user info
  const user = await User.findById(userId).select('username profile.displayName');
  const displayName = user.profile?.displayName || user.username;

  // Create system message
  const systemMessage = await Message.create({
    chatRoomId: room._id,
    senderId: userId,
    senderName: displayName,
    messageType: MESSAGE_TYPE_SYSTEM,
    content: {
      text: `${displayName} left the chat`
    }
  });

  // Emit to room
  try {
    emitToChat(room._id, 'chat:user_left', {
      userId,
      username: displayName,
      message: systemMessage,
      participantCount: Math.max(0, room.participantCount - 1)
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return { left: true };
};

/**
 * Get user's active chat rooms
 */
export const getMyRooms = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get active participations
  const participations = await ChatParticipant.find({
    userId,
    isActive: true
  })
    .sort({ joinedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

  const chatRoomIds = participations.map(p => p.chatRoomId);

  // Get rooms with post info
  const rooms = await ChatRoom.find({
    _id: { $in: chatRoomIds },
    isActive: true
  }).populate({
    path: 'postId',
    select: 'content.title content.media postType authorId',
    populate: {
      path: 'authorId',
      select: 'username profile.displayName profile.avatar'
    }
  });

  // Merge with unread counts
  const roomsWithUnread = rooms.map(room => {
    const participation = participations.find(
      p => p.chatRoomId.toString() === room._id.toString()
    );
    return {
      ...room.toObject(),
      unreadCount: participation?.unreadCount || 0
    };
  });

  const totalCount = await ChatParticipant.countDocuments({
    userId,
    isActive: true
  });

  return {
    rooms: roomsWithUnread,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

// ============================================================================
// MESSAGE OPERATIONS
// ============================================================================

/**
 * Send a message to chat room
 */
export const sendMessage = async (postId, userId, messageData, file) => {
  const room = await ChatRoom.findOne({ postId });
  if (!room) {
    throw new AppError('Chat room not found. Join the room first.', 404);
  }

  // Check if room is active
  if (!room.isActive || room.expiresAt <= new Date()) {
    throw new AppError('Chat room is no longer active', 400);
  }

  // Verify user is participant
  await validateParticipant(room._id, userId);

  // Get user info
  const user = await User.findById(userId).select('username profile.displayName profile.avatar');
  const displayName = user.profile?.displayName || user.username;

  // Determine message type and content
  let messageType = MESSAGE_TYPE_TEXT;
  const content = {};

  if (file) {
    // Detect if it's a video or image
    const isVideo = file.mimetype?.startsWith('video/');
    const resourceType = isVideo ? 'video' : 'image';
    
    // Upload media to Cloudinary
    const result = await uploadToCloudinary(file.buffer, {
      folder: 'chat_media',
      resource_type: resourceType
    });
    
    // Validate upload result - uploadToCloudinary returns {url, publicId, mediaType, ...}
    if (!result || !result.url) {
      throw new AppError('Failed to upload media', 500);
    }
    
    // Set message type based on media type
    messageType = isVideo ? MESSAGE_TYPE_VIDEO : MESSAGE_TYPE_IMAGE;
    content.media = {
      url: result.url,
      publicId: result.publicId,
      type: isVideo ? 'video' : 'image',
      thumbnailUrl: isVideo 
        ? result.url.replace('/upload/', '/upload/so_0,w_200,h_200,c_thumb/').replace(/\.[^.]+$/, '.jpg')
        : result.url.replace('/upload/', '/upload/w_200,h_200,c_thumb/'),
      duration: result.duration || null
    };
    
    // Optional caption
    if (messageData.text) {
      content.text = messageData.text.substring(0, MAX_MESSAGE_LENGTH);
    }
  } else {
    // Text message
    if (!messageData.text || messageData.text.trim() === '') {
      throw new AppError('Message content is required', 400);
    }
    content.text = messageData.text.substring(0, MAX_MESSAGE_LENGTH);
  }

  // Create message
  const message = await Message.create({
    chatRoomId: room._id,
    senderId: userId,
    senderName: displayName,
    senderAvatar: user.profile?.avatar,
    messageType,
    content
  });

  // Update room's last message
  await ChatRoom.updateOne(
    { _id: room._id },
    {
      lastMessage: {
        content: content.text || '[Image]',
        senderId: userId,
        senderName: displayName,
        timestamp: message.createdAt
      }
    }
  );

  // Increment unread count for other participants
  await ChatParticipant.updateMany(
    { chatRoomId: room._id, userId: { $ne: userId }, isActive: true },
    { $inc: { unreadCount: 1 } }
  );

  // Emit message to room via Socket.IO
  try {
    emitToChat(room._id, 'chat:message', {
      message: message.toObject(),
      roomId: room._id
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return message;
};

/**
 * Get messages for a chat room
 */
export const getMessages = async (postId, userId, options = {}) => {
  const room = await ChatRoom.findOne({ postId });
  if (!room) {
    throw new AppError('Chat room not found', 404);
  }

  // Verify user is participant
  await validateParticipant(room._id, userId);

  const { page = 1, limit = 50, before } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {
    chatRoomId: room._id,
    isDeleted: false
  };

  // Cursor-based pagination
  if (before && mongoose.Types.ObjectId.isValid(before)) {
    const beforeMessage = await Message.findById(before);
    if (beforeMessage) {
      query.createdAt = { $lt: beforeMessage.createdAt };
    }
  }

  const [messages, totalCount] = await Promise.all([
    Message.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Message.countDocuments({ chatRoomId: room._id, isDeleted: false })
  ]);

  // Mark messages as read (reset unread count)
  await ChatParticipant.updateOne(
    { chatRoomId: room._id, userId },
    { 
      unreadCount: 0,
      lastSeenAt: new Date()
    }
  );

  return {
    messages, // Newest first - for inverted FlatList in mobile
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Edit a message
 */
export const editMessage = async (messageId, userId, newText) => {
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    throw new AppError('Invalid message ID', 400);
  }

  const message = await Message.findById(messageId);
  if (!message) {
    throw new AppError('Message not found', 404);
  }

  // Verify ownership
  if (message.senderId.toString() !== userId.toString()) {
    throw new AppError('You can only edit your own messages', 403);
  }

  // Check time limit
  const timeSinceCreation = Date.now() - message.createdAt.getTime();
  if (timeSinceCreation > MESSAGE_EDIT_LIMIT_MS) {
    throw new AppError('Message can only be edited within 5 minutes', 400);
  }

  // Only text messages can be edited
  if (message.messageType !== MESSAGE_TYPE_TEXT) {
    throw new AppError('Only text messages can be edited', 400);
  }

  if (!newText || newText.trim() === '') {
    throw new AppError('Message content is required', 400);
  }

  // Update message
  message.content.text = newText.substring(0, MAX_MESSAGE_LENGTH);
  await message.save();

  // Emit edit to room
  try {
    emitToChat(message.chatRoomId, 'chat:message_edited', {
      messageId: message._id,
      newText: message.content.text,
      editedAt: new Date()
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return message;
};

/**
 * Delete a message (soft delete)
 */
export const deleteMessage = async (messageId, userId, isAdmin = false) => {
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    throw new AppError('Invalid message ID', 400);
  }

  const message = await Message.findById(messageId);
  if (!message) {
    throw new AppError('Message not found', 404);
  }

  // Verify ownership or admin
  if (!isAdmin && message.senderId.toString() !== userId.toString()) {
    throw new AppError('You can only delete your own messages', 403);
  }

  // Soft delete message
  message.isDeleted = true;
  message.deletedAt = new Date();
  await message.save();

  // If image, delete from Cloudinary
  if (message.content?.media?.publicId) {
    try {
      await deleteFromCloudinary(message.content.media.publicId);
    } catch (e) {
      console.error('[Chat] Cloudinary delete error:', e.message);
    }
  }

  // Emit delete to room
  try {
    emitToChat(message.chatRoomId, 'chat:message_deleted', {
      messageId: message._id,
      deletedAt: message.deletedAt
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return { deleted: true };
};

/**
 * Get chat room participants
 */
export const getParticipants = async (postId, userId, options = {}) => {
  const room = await ChatRoom.findOne({ postId });
  if (!room) {
    throw new AppError('Chat room not found', 404);
  }

  // Verify user is participant
  await validateParticipant(room._id, userId);

  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [participants, totalCount] = await Promise.all([
    ChatParticipant.find({ chatRoomId: room._id, isActive: true })
      .populate('userId', 'username profile.displayName profile.avatar')
      .sort({ joinedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    ChatParticipant.countDocuments({ chatRoomId: room._id, isActive: true })
  ]);

  return {
    participants: participants.map(p => ({
      user: p.userId,
      joinedAt: p.joinedAt,
      lastSeenAt: p.lastSeenAt
    })),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Broadcast typing indicator
 */
export const broadcastTyping = async (postId, userId, isTyping) => {
  const room = await ChatRoom.findOne({ postId });
  if (!room) {
    throw new AppError('Chat room not found', 404);
  }

  // Verify user is participant
  await validateParticipant(room._id, userId);

  const user = await User.findById(userId).select('username profile.displayName');
  const displayName = user.profile?.displayName || user.username;

  // Emit typing event
  try {
    const event = isTyping ? 'user:typing' : 'user:stopped_typing';
    emitToChat(room._id, event, {
      userId,
      username: displayName,
      chatRoomId: room._id
    });
  } catch (e) {
    console.error('[Chat] Socket emit error:', e.message);
  }

  return { sent: true };
};

export default {
  getOrCreateChatRoom,
  getChatRoom,
  joinRoom,
  leaveRoom,
  getMyRooms,
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
  getParticipants,
  broadcastTyping
};
