import mongoose from 'mongoose';
import {
  ALL_ACTIVITY_TYPES,
  ALL_PLATFORMS,
  DEFAULT_ACTIVITY_LOG_RETENTION_DAYS
} from '../constants/index.js';

const activityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  action: {
    type: String,
    enum: ALL_ACTIVITY_TYPES,
    required: true
  },
  
  metadata: {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post'
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post'
    },
    targetUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    ipAddress: String,
    userAgent: String,
    platform: {
      type: String,
      enum: ALL_PLATFORMS
    },
    appVersion: String
  },
  
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: [Number]
  },
  
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Indexes
activityLogSchema.index({ userId: 1, action: 1, timestamp: -1 });
activityLogSchema.index({ action: 1, timestamp: -1 });
activityLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: DEFAULT_ACTIVITY_LOG_RETENTION_DAYS * 24 * 60 * 60 });

// Static method to log activity
activityLogSchema.statics.logActivity = async function(userId, action, metadata = {}, location = null) {
  return await this.create({
    userId,
    action,
    metadata,
    location
  });
};

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

export default ActivityLog;
