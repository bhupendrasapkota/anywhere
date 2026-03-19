/**
 * Notification Controller
 * Handles user notifications
 */

import { asyncHandler } from '../middleware/index.js';
import * as notificationService from '../services/index.js';

/**
 * @desc    Get unread notifications count
 * @route   GET /api/notifications/unread
 * @access  Private
 */
export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user._id);

  res.json({
    success: true,
    data: { unreadCount: count }
  });
});

/**
 * @desc    Mark all notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Private
 */
export const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user._id);

  res.json({
    success: true,
    message: 'All notifications marked as read',
    data: result
  });
});

/**
 * @desc    Subscribe to push notifications
 * @route   POST /api/notifications/subscribe
 * @access  Private
 */
export const subscribe = asyncHandler(async (req, res) => {
  const { token, platform, deviceId } = req.body;

  const result = await notificationService.subscribe(req.user._id, {
    token,
    platform,
    deviceId
  });

  res.status(201).json({
    success: true,
    message: 'Successfully subscribed to push notifications',
    data: result
  });
});

/**
 * @desc    Unsubscribe from push notifications
 * @route   POST /api/notifications/unsubscribe
 * @access  Private
 */
export const unsubscribe = asyncHandler(async (req, res) => {
  const { token, deviceId } = req.body;

  const result = await notificationService.unsubscribe(req.user._id, {
    token,
    deviceId
  });

  res.json({
    success: true,
    message: 'Successfully unsubscribed from push notifications',
    data: result
  });
});

/**
 * @desc    Get user's notifications
 * @route   GET /api/notifications
 * @access  Private
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, unreadOnly, notificationType } = req.query;

  const result = await notificationService.getNotifications(req.user._id, {
    page,
    limit,
    unreadOnly: unreadOnly === 'true',
    notificationType
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Clear all notifications
 * @route   DELETE /api/notifications
 * @access  Private
 */
export const clearAll = asyncHandler(async (req, res) => {
  const result = await notificationService.clearAll(req.user._id);

  res.json({
    success: true,
    message: 'All notifications cleared',
    data: result
  });
});

/**
 * @desc    Mark notification as read
 * @route   PUT /api/notifications/:notificationId/read
 * @access  Private
 */
export const markAsRead = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;

  const notification = await notificationService.markAsRead(notificationId, req.user._id);

  res.json({
    success: true,
    message: 'Notification marked as read',
    data: { notification }
  });
});

/**
 * @desc    Delete notification
 * @route   DELETE /api/notifications/:notificationId
 * @access  Private
 */
export const deleteNotification = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;

  await notificationService.deleteNotification(notificationId, req.user._id);

  res.json({
    success: true,
    message: 'Notification deleted'
  });
});
