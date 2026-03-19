import mongoose from 'mongoose';
import {
  ALL_NOTIFICATION_TYPES,
  ALL_PRIORITIES,
  PRIORITY_MEDIUM,
  DEFAULT_NOTIFICATION_EXPIRY_DAYS
} from '../constants/index.js';

const notificationSchema = new mongoose.Schema({
  recipientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  notificationType: {
    type: String,
    enum: ALL_NOTIFICATION_TYPES,
    required: true
  },
  
  data: {
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    actorName: String,
    actorAvatar: String,
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post'
    },
    actionUrl: String
  },
  
  priority: {
    type: String,
    enum: ALL_PRIORITIES,
    default: PRIORITY_MEDIUM
  },
  
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  
  pushSent: {
    type: Boolean,
    default: false
  },
  pushSentAt: Date,
  
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + DEFAULT_NOTIFICATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000)
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
notificationSchema.index({ recipientId: 1, notificationType: 1, createdAt: -1 });

// Method to mark as read
notificationSchema.methods.markAsRead = function() {
  this.isRead = true;
  this.readAt = new Date();
  return this.save();
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({ recipientId: userId, isRead: false });
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
