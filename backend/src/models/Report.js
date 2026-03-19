import mongoose from 'mongoose';
import {
  ALL_REPORT_TARGET_TYPES,
  ALL_REPORT_REASONS,
  ALL_REPORT_STATUSES,
  REPORT_STATUS_PENDING,
  REPORT_STATUS_RESOLVED,
  ALL_PRIORITIES,
  PRIORITY_LOW,
  ALL_MODERATION_ACTIONS,
  MAX_REPORT_DESCRIPTION_LENGTH,
} from '../constants/index.js';

const reportSchema = new mongoose.Schema({
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  targetType: {
    type: String,
    enum: ALL_REPORT_TARGET_TYPES,
    required: true
  },
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  
  targetDetails: {
    postTitle: String,
    userName: String,
    messageText: String
  },
  
  reason: {
    type: String,
    enum: ALL_REPORT_REASONS,
    required: true
  },
  
  description: {
    type: String,
    maxlength: MAX_REPORT_DESCRIPTION_LENGTH
  },
  
  evidenceUrls: [String],
  
  status: {
    type: String,
    enum: ALL_REPORT_STATUSES,
    default: REPORT_STATUS_PENDING
  },
  priority: {
    type: String,
    enum: ALL_PRIORITIES,
    default: PRIORITY_LOW
  },
  
  moderatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatorNotes: String,
  action: {
    type: String,
    enum: ALL_MODERATION_ACTIONS
  },
  
  resolvedAt: Date
}, {
  timestamps: true
});

// Indexes
reportSchema.index({ status: 1, priority: 1, createdAt: -1 });
reportSchema.index({ targetType: 1, targetId: 1 });
reportSchema.index({ reporterId: 1, createdAt: -1 });

// Static method to get pending reports count
reportSchema.statics.getPendingCount = async function() {
  return await this.countDocuments({ status: REPORT_STATUS_PENDING });
};

// Method to resolve report
reportSchema.methods.resolve = function(moderatorId, action, notes) {
  this.status = REPORT_STATUS_RESOLVED;
  this.moderatorId = moderatorId;
  this.action = action;
  this.moderatorNotes = notes;
  this.resolvedAt = new Date();
  return this.save();
};

const Report = mongoose.model('Report', reportSchema);

export default Report;
