import mongoose from 'mongoose';
import { ALL_PLATFORMS, DEFAULT_SESSION_EXPIRY_MINUTES } from '../constants/index.js';

const activeSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  accessToken: {
    type: String,
    required: true
  },
  
  refreshToken: {
    type: String,
    required: true
  },
  
  socketId: String,
  
  device: {
    deviceId: String,
    platform: {
      type: String,
      enum: ALL_PLATFORMS
    },
    model: String,
    osVersion: String,
    appVersion: String,
    ipAddress: String,
    userAgent: String
  },
  
  currentLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: [Number],
    accuracy: Number,
    updatedAt: Date
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  
  expiresAt: {
    type: Date,
    required: true
  }
});

// Indexes
activeSessionSchema.index({ userId: 1 });
activeSessionSchema.index({ accessToken: 1 }, { unique: true }); // Unique index for access tokens
activeSessionSchema.index({ refreshToken: 1 });
activeSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-cleanup
activeSessionSchema.index({ userId: 1, lastActivity: -1 });

// Method to update activity
activeSessionSchema.methods.updateActivity = function() {
  this.lastActivity = new Date();
  return this.save();
};

// Method to update location
activeSessionSchema.methods.updateLocation = function(coordinates, accuracy) {
  this.currentLocation = {
    type: 'Point',
    coordinates,
    accuracy,
    updatedAt: new Date()
  };
  return this.save();
};

// Static method to get active users count
activeSessionSchema.statics.getActiveUsersCount = async function() {
  return await this.distinct('userId').countDocuments();
};

const ActiveSession = mongoose.model('ActiveSession', activeSessionSchema);

export default ActiveSession;
