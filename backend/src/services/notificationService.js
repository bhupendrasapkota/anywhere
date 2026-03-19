/**
 * Notification Service
 * Business logic for user notifications
 */

import mongoose from 'mongoose';
import { Notification, User } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { emitToUser } from '../socket/index.js';
import {
  ALL_NOTIFICATION_TYPES,
  PRIORITY_MEDIUM,
  PRIORITY_HIGH,
  PRIORITY_URGENT,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';

// ============================================================================
// CREATE OPERATIONS
// ============================================================================

/**
 * Create a notification
 */
export const createNotification = async (recipientId, notificationData) => {
  const {
    notificationType,
    title,
    message,
    actorId,
    actorName,
    actorAvatar,
    postId,
    actionUrl,
    priority = PRIORITY_MEDIUM
  } = notificationData;

  // Validate notification type
  if (!notificationType || !ALL_NOTIFICATION_TYPES.includes(notificationType)) {
    throw new AppError(`Invalid notification type. Must be one of: ${ALL_NOTIFICATION_TYPES.join(', ')}`, 400);
  }

  // Validate required data
  if (!title || !message) {
    throw new AppError('Title and message are required', 400);
  }

  // Validate recipient exists
  const recipientExists = await User.exists({ _id: recipientId });
  if (!recipientExists) {
    throw new AppError('Recipient not found', 404);
  }

  // Create notification
  const notification = await Notification.create({
    recipientId,
    notificationType,
    data: {
      title,
      message,
      actorId,
      actorName,
      actorAvatar,
      postId,
      actionUrl
    },
    priority
  });

  // Emit real-time notification via Socket.IO
  try {
    const isOnline = emitToUser(recipientId, 'notification:new', {
      notification: notification.toObject(),
      unreadCount: await Notification.countDocuments({ recipientId, isRead: false })
    });
    
    // If user is online and priority is high, skip push
    if (!isOnline && [PRIORITY_HIGH, PRIORITY_URGENT].includes(priority)) {
      await sendPushNotification(recipientId, notification);
    }
  } catch (socketError) {
    // Socket error should not fail notification creation
    console.error('[Notification] Socket emit error:', socketError.message);
    
    // Still try push for high priority
    if ([PRIORITY_HIGH, PRIORITY_URGENT].includes(priority)) {
      await sendPushNotification(recipientId, notification);
    }
  }

  return notification;
};

/**
 * Create notification for multiple recipients (batch)
 */
export const createBulkNotifications = async (recipientIds, notificationData) => {
  const notifications = recipientIds.map(recipientId => ({
    recipientId,
    notificationType: notificationData.notificationType,
    data: {
      title: notificationData.title,
      message: notificationData.message,
      actorId: notificationData.actorId,
      actorName: notificationData.actorName,
      actorAvatar: notificationData.actorAvatar,
      postId: notificationData.postId,
      actionUrl: notificationData.actionUrl
    },
    priority: notificationData.priority || PRIORITY_MEDIUM
  }));

  const created = await Notification.insertMany(notifications, { ordered: false });
  return created;
};

// ============================================================================
// READ OPERATIONS
// ============================================================================

/**
 * Get user's notifications with pagination and filters
 */
export const getNotifications = async (userId, options = {}) => {
  const { 
    page = 1, 
    limit = MAX_POSTS_PER_PAGE,
    unreadOnly = false,
    notificationType
  } = options;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { recipientId: userId };
  
  if (unreadOnly) {
    query.isRead = false;
  }
  
  if (notificationType) {
    query.notificationType = notificationType;
  }

  const [notifications, totalCount, unreadCount] = await Promise.all([
    Notification.find(query)
      .populate('data.actorId', 'username profile.displayName profile.avatar')
      .populate('data.postId', 'content.title postType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipientId: userId, isRead: false })
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get unread notifications count
 */
export const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ recipientId: userId, isRead: false });
};

/**
 * Get notification by ID
 */
export const getNotificationById = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new AppError('Invalid notification ID', 400);
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipientId: userId
  });

  if (!notification) {
    throw new AppError('Notification not found', 404);
  }

  return notification;
};

// ============================================================================
// UPDATE OPERATIONS
// ============================================================================

/**
 * Mark notification as read
 */
export const markAsRead = async (notificationId, userId) => {
  const notification = await getNotificationById(notificationId, userId);

  if (notification.isRead) {
    return notification; // Already read
  }

  // Mark as read inline
  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();
  
  return notification;
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { 
      $set: { 
        isRead: true, 
        readAt: new Date() 
      } 
    }
  );

  return {
    modifiedCount: result.modifiedCount
  };
};

// ============================================================================
// DELETE OPERATIONS
// ============================================================================

/**
 * Delete a notification
 */
export const deleteNotification = async (notificationId, userId) => {
  // Validate notification exists and belongs to user (throws if not found)
  await getNotificationById(notificationId, userId);
  
  await Notification.deleteOne({ _id: notificationId });

  return { deleted: true };
};

/**
 * Clear all notifications for a user
 */
export const clearAll = async (userId) => {
  const result = await Notification.deleteMany({ recipientId: userId });

  return {
    deletedCount: result.deletedCount
  };
};

// ============================================================================
// PUSH NOTIFICATION OPERATIONS
// ============================================================================

/**
 * Subscribe to push notifications
 */
export const subscribe = async (userId, subscriptionData) => {
  const { token, platform, deviceId } = subscriptionData;

  if (!token) {
    throw new AppError('Push token is required', 400);
  }

  if (!platform || !['ios', 'android', 'web'].includes(platform)) {
    throw new AppError('Valid platform (ios, android, web) is required', 400);
  }

  // Add push subscription to user
  await User.updateOne(
    { _id: userId },
    {
      $addToSet: {
        'pushSubscriptions': {
          token,
          platform,
          deviceId,
          subscribedAt: new Date()
        }
      }
    }
  );

  return { subscribed: true };
};

/**
 * Unsubscribe from push notifications
 */
export const unsubscribe = async (userId, unsubscribeData) => {
  const { token, deviceId } = unsubscribeData;

  const query = { _id: userId };
  const pullCondition = {};

  if (token) {
    pullCondition.token = token;
  } else if (deviceId) {
    pullCondition.deviceId = deviceId;
  } else {
    throw new AppError('Token or deviceId is required', 400);
  }

  await User.updateOne(
    query,
    { $pull: { 'pushSubscriptions': pullCondition } }
  );

  return { unsubscribed: true };
};

/**
 * Send push notification to user
 * Note: This is a placeholder - actual implementation requires FCM/APNs setup
 */
export const sendPushNotification = async (userId, notification) => {
  try {
    // Get user's push subscriptions
    const user = await User.findById(userId).select('pushSubscriptions');
    
    if (!user?.pushSubscriptions?.length) {
      return { sent: false, reason: 'No push subscriptions' };
    }

    // TODO: Implement actual push notification sending via FCM/APNs
    // For now, just mark as push sent
    await Notification.updateOne(
      { _id: notification._id },
      { 
        pushSent: true, 
        pushSentAt: new Date() 
      }
    );

    return { sent: true, deviceCount: user.pushSubscriptions.length };
  } catch (error) {
    console.error('Push notification error:', error);
    return { sent: false, reason: error.message };
  }
};

// ============================================================================
// NOTIFICATION HELPERS
// ============================================================================

/**
 * Create notification when user shows interest in post
 */
export const notifyPostInterest = async (postAuthorId, actorId, postId) => {
  const actor = await User.findById(actorId).select('username profile.displayName profile.avatar');
  
  return createNotification(postAuthorId, {
    notificationType: 'user_interested',
    title: 'New Interest',
    message: `${actor.profile?.displayName || actor.username} is interested in your post`,
    actorId,
    actorName: actor.profile?.displayName || actor.username,
    actorAvatar: actor.profile?.avatar,
    postId,
    actionUrl: `/posts/${postId}`
  });
};

/**
 * Create notification when user marks attending
 */
export const notifyEventAttending = async (eventAuthorId, actorId, postId) => {
  const actor = await User.findById(actorId).select('username profile.displayName profile.avatar');
  
  return createNotification(eventAuthorId, {
    notificationType: 'user_attending',
    title: 'New Attendee',
    message: `${actor.profile?.displayName || actor.username} is attending your event`,
    actorId,
    actorName: actor.profile?.displayName || actor.username,
    actorAvatar: actor.profile?.avatar,
    postId,
    actionUrl: `/events/${postId}`
  });
};

/**
 * Create notification for event starting soon
 */
export const notifyEventStartingSoon = async (userId, eventId, eventTitle, startTime) => {
  // Format start time for display
  const formattedTime = new Date(startTime).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return createNotification(userId, {
    notificationType: 'event_starting_soon',
    title: 'Event Starting Soon',
    message: `${eventTitle} starts at ${formattedTime}`,
    postId: eventId,
    actionUrl: `/events/${eventId}`,
    priority: PRIORITY_HIGH
  });
};

export default {
  createNotification,
  createBulkNotifications,
  getNotifications,
  getUnreadCount,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAll,
  subscribe,
  unsubscribe,
  sendPushNotification,
  notifyPostInterest,
  notifyEventAttending,
  notifyEventStartingSoon
};
