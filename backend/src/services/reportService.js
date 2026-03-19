/**
 * Report Service
 * Business logic for content/user reporting and moderation
 */

import mongoose from 'mongoose';
import { Report, User, Post, Message } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { uploadMultipleToCloudinary } from '../utils/cloudinaryHelper.js';
import {
  REPORT_STATUS_PENDING,
  REPORT_STATUS_REVIEWING,
  REPORT_STATUS_RESOLVED,
  REPORT_STATUS_DISMISSED,
  ALL_REPORT_REASONS,
  ALL_REPORT_TARGET_TYPES,
  ALL_MODERATION_ACTIONS,
  REPORT_TARGET_POST,
  REPORT_TARGET_USER,
  REPORT_TARGET_MESSAGE,
  PRIORITY_LOW,
  PRIORITY_MEDIUM,
  PRIORITY_HIGH,
  PRIORITY_URGENT,
  MAX_REPORT_DESCRIPTION_LENGTH,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Calculate priority based on report reason
 */
const calculatePriority = (reason) => {
  const highPriorityReasons = ['violence', 'hate_speech', 'harassment'];
  const urgentReasons = ['nudity', 'scam'];
  const mediumPriorityReasons = ['inappropriate', 'misinformation'];

  if (urgentReasons.includes(reason)) return PRIORITY_URGENT;
  if (highPriorityReasons.includes(reason)) return PRIORITY_HIGH;
  if (mediumPriorityReasons.includes(reason)) return PRIORITY_MEDIUM;
  return PRIORITY_LOW;
};

/**
 * Get target details based on target type and ID
 */
const getTargetDetails = async (targetType, targetId) => {
  const details = {};

  switch (targetType) {
    case REPORT_TARGET_POST:
      const post = await Post.findById(targetId).select('content.title authorId');
      if (post) {
        details.postTitle = post.content?.title;
        const author = await User.findById(post.authorId).select('username');
        details.userName = author?.username;
      }
      break;

    case REPORT_TARGET_USER:
      const user = await User.findById(targetId).select('username profile.displayName');
      if (user) {
        details.userName = user.username || user.profile?.displayName;
      }
      break;

    case REPORT_TARGET_MESSAGE:
      const message = await Message.findById(targetId).select('content senderId');
      if (message) {
        details.messageText = message.content?.substring(0, 100);
        const sender = await User.findById(message.senderId).select('username');
        details.userName = sender?.username;
      }
      break;
  }

  return details;
};

/**
 * Validate target exists
 */
const validateTarget = async (targetType, targetId) => {
  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    throw new AppError('Invalid target ID', 400);
  }

  let exists = false;

  switch (targetType) {
    case REPORT_TARGET_POST:
      exists = await Post.exists({ _id: targetId });
      break;
    case REPORT_TARGET_USER:
      exists = await User.exists({ _id: targetId });
      break;
    case REPORT_TARGET_MESSAGE:
      exists = await Message.exists({ _id: targetId });
      break;
  }

  if (!exists) {
    throw new AppError(`${targetType} not found`, 404);
  }

  return true;
};

// ============================================================================
// CREATE OPERATIONS
// ============================================================================

/**
 * Create a new report
 */
export const createReport = async (reporterId, reportData, files = []) => {
  const {
    targetType,
    targetId,
    reason,
    description
  } = reportData;

  // Validate required fields
  if (!targetType || !ALL_REPORT_TARGET_TYPES.includes(targetType)) {
    throw new AppError(`Invalid target type. Must be one of: ${ALL_REPORT_TARGET_TYPES.join(', ')}`, 400);
  }

  if (!reason || !ALL_REPORT_REASONS.includes(reason)) {
    throw new AppError(`Invalid reason. Must be one of: ${ALL_REPORT_REASONS.join(', ')}`, 400);
  }

  // Validate target exists
  await validateTarget(targetType, targetId);

  // Check if user already reported this target
  const existingReport = await Report.findOne({
    reporterId,
    targetType,
    targetId,
    status: { $in: [REPORT_STATUS_PENDING, REPORT_STATUS_REVIEWING] }
  });

  if (existingReport) {
    throw new AppError('You have already reported this content', 400);
  }

  // Validate description length
  if (description && description.length > MAX_REPORT_DESCRIPTION_LENGTH) {
    throw new AppError(`Description must not exceed ${MAX_REPORT_DESCRIPTION_LENGTH} characters`, 400);
  }

  // Upload evidence files if provided
  let evidenceUrls = [];
  if (files && files.length > 0) {
    const uploadResults = await uploadMultipleToCloudinary(
      files.map(f => f.buffer),
      'funcircle/reports'
    );
    evidenceUrls = uploadResults.map(r => r.url);
  }

  // Get target details
  const targetDetails = await getTargetDetails(targetType, targetId);

  // Calculate priority
  const priority = calculatePriority(reason);

  // Create report
  const report = await Report.create({
    reporterId,
    targetType,
    targetId,
    targetDetails,
    reason,
    description: description?.trim(),
    evidenceUrls,
    priority,
    status: REPORT_STATUS_PENDING
  });

  // Increment flag count on target if it's a post
  if (targetType === REPORT_TARGET_POST) {
    await Post.updateOne(
      { _id: targetId },
      { $inc: { flagCount: 1 }, $set: { isFlagged: true } }
    );
  }

  await report.populate('reporterId', 'username profile.displayName profile.avatar');

  return report;
};

// ============================================================================
// READ OPERATIONS
// ============================================================================

/**
 * Get report by ID
 */
export const getReportById = async (reportId) => {
  if (!mongoose.Types.ObjectId.isValid(reportId)) {
    throw new AppError('Invalid report ID', 400);
  }

  const report = await Report.findById(reportId)
    .populate('reporterId', 'username profile.displayName profile.avatar')
    .populate('moderatorId', 'username profile.displayName');

  if (!report) {
    throw new AppError('Report not found', 404);
  }

  return report;
};

/**
 * Get all reports with filters and pagination
 */
export const getAllReports = async (options = {}) => {
  const {
    status,
    targetType,
    reason,
    priority,
    page = 1,
    limit = MAX_POSTS_PER_PAGE,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;

  const query = {};

  if (status) query.status = status;
  if (targetType) query.targetType = targetType;
  if (reason) query.reason = reason;
  if (priority) query.priority = priority;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [reports, totalCount] = await Promise.all([
    Report.find(query)
      .populate('reporterId', 'username profile.displayName profile.avatar')
      .populate('moderatorId', 'username profile.displayName')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit)),
    Report.countDocuments(query)
  ]);

  return {
    reports,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get pending reports
 */
export const getPendingReports = async (options = {}) => {
  return getAllReports({
    ...options,
    status: REPORT_STATUS_PENDING,
    sortBy: 'priority',
    sortOrder: 'desc'
  });
};

/**
 * Get user's submitted reports
 */
export const getMyReports = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { reporterId: userId };

  const [reports, totalCount] = await Promise.all([
    Report.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Report.countDocuments(query)
  ]);

  return {
    reports,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get report statistics
 */
export const getReportStats = async () => {
  const [
    totalReports,
    pendingCount,
    resolvedCount,
    dismissedCount,
    byReason,
    byTargetType,
    recentReports
  ] = await Promise.all([
    Report.countDocuments(),
    Report.countDocuments({ status: REPORT_STATUS_PENDING }),
    Report.countDocuments({ status: REPORT_STATUS_RESOLVED }),
    Report.countDocuments({ status: REPORT_STATUS_DISMISSED }),
    Report.aggregate([
      { $group: { _id: '$reason', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Report.aggregate([
      { $group: { _id: '$targetType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Report.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('targetType reason status priority createdAt')
  ]);

  return {
    total: totalReports,
    byStatus: {
      pending: pendingCount,
      resolved: resolvedCount,
      dismissed: dismissedCount
    },
    byReason: byReason.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {}),
    byTargetType: byTargetType.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {}),
    recentReports
  };
};

// ============================================================================
// UPDATE OPERATIONS
// ============================================================================

/**
 * Resolve report with action
 */
export const resolveReport = async (reportId, moderatorId, resolveData) => {
  const { action, notes } = resolveData;

  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found', 404);
  }

  if (report.status === REPORT_STATUS_RESOLVED) {
    throw new AppError('Report is already resolved', 400);
  }

  if (!action || !ALL_MODERATION_ACTIONS.includes(action)) {
    throw new AppError(`Invalid action. Must be one of: ${ALL_MODERATION_ACTIONS.join(', ')}`, 400);
  }

  // Use the model's resolve method
  await report.resolve(moderatorId, action, notes);

  // Handle actions on the target
  if (action === 'content_deleted' && report.targetType === REPORT_TARGET_POST) {
    await Post.updateOne(
      { _id: report.targetId },
      { status: 'deleted' }
    );
  }

  if (action === 'user_suspended' || action === 'user_banned') {
    let userIdToAction = null;
    
    if (report.targetType === REPORT_TARGET_USER) {
      userIdToAction = report.targetId;
    } else if (report.targetType === REPORT_TARGET_POST) {
      const post = await Post.findById(report.targetId).select('authorId');
      userIdToAction = post?.authorId;
    } else if (report.targetType === REPORT_TARGET_MESSAGE) {
      const message = await Message.findById(report.targetId).select('senderId');
      userIdToAction = message?.senderId;
    }
    
    if (userIdToAction) {
      const accountStatus = action === 'user_banned' ? 'banned' : 'suspended';
      await User.updateOne(
        { _id: userIdToAction },
        { accountStatus }
      );
    }
  }

  await report.populate('reporterId', 'username profile.displayName');
  await report.populate('moderatorId', 'username profile.displayName');

  return report;
};

/**
 * Dismiss report (no action taken)
 */
export const dismissReport = async (reportId, moderatorId, notes = '') => {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found', 404);
  }

  if (report.status === REPORT_STATUS_DISMISSED) {
    throw new AppError('Report is already dismissed', 400);
  }

  report.status = REPORT_STATUS_DISMISSED;
  report.moderatorId = moderatorId;
  report.moderatorNotes = notes;
  report.action = 'no_action';
  report.resolvedAt = new Date();
  await report.save();

  // Decrease flag count on post if applicable
  if (report.targetType === REPORT_TARGET_POST) {
    await Post.updateOne(
      { _id: report.targetId },
      { $inc: { flagCount: -1 } }
    );
    
    // Check if there are other pending reports for this post
    const otherReports = await Report.countDocuments({
      targetId: report.targetId,
      status: REPORT_STATUS_PENDING,
      _id: { $ne: reportId }
    });
    
    if (otherReports === 0) {
      await Post.updateOne(
        { _id: report.targetId },
        { isFlagged: false }
      );
    }
  }

  await report.populate('reporterId', 'username profile.displayName');
  await report.populate('moderatorId', 'username profile.displayName');

  return report;
};

export default {
  createReport,
  getReportById,
  getAllReports,
  getPendingReports,
  getMyReports,
  getReportStats,
  resolveReport,
  dismissReport
};
