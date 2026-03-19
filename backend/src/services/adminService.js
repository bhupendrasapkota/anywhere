/**
 * Admin Service
 * Business logic for administrative operations
 */

import mongoose from 'mongoose';
import { User, Post, Ticket, CheckIn, ActiveSession, ActivityLog, Notification } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import {
  ACCOUNT_STATUS_ACTIVE,
  ACCOUNT_STATUS_SUSPENDED,
  ACCOUNT_STATUS_BANNED,
  ALL_ROLES,
  ROLE_ADMIN,
  POST_STATUS_ACTIVE,
  POST_STATUS_DELETED,
  POST_TYPE_EVENT,
  PAYMENT_STATUS_COMPLETED,
  MAX_POSTS_PER_PAGE,
  ACTIVITY_USER_SUSPENDED,
  ACTIVITY_USER_UNSUSPENDED,
  ACTIVITY_USER_BANNED,
  ACTIVITY_ROLE_CHANGED,
  ACTIVITY_MESSAGE_SENT,
  ACTIVITY_SESSION_TERMINATED,
  ACTIVITY_POST_DELETED
} from '../constants/index.js';

// ============================================================================
// USER MANAGEMENT
// ============================================================================

/**
 * Get user details (full data for admin)
 */
export const getUserDetails = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash -refreshToken');
  
  if (!user) {
    throw new AppError('User not found', 404);
  }
  
  return user;
};

/**
 * Get all users with filters
 */
export const getAllUsers = async (options = {}) => {
  const {
    page = 1,
    limit = MAX_POSTS_PER_PAGE,
    search,
    role,
    status,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {};

  // Search by username or email
  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { 'profile.displayName': { $regex: search, $options: 'i' } }
    ];
  }

  // Filter by role
  if (role && ALL_ROLES.includes(role)) {
    query.role = role;
  }

  // Filter by status
  if (status) {
    query.accountStatus = status;
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [users, totalCount] = await Promise.all([
    User.find(query)
      .select('-passwordHash -refreshToken')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    User.countDocuments(query)
  ]);

  return {
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Suspend user account
 */
export const suspendUser = async (userId, adminId, suspendData = {}) => {
  const { duration } = suspendData;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.accountStatus === ACCOUNT_STATUS_BANNED) {
    throw new AppError('User is permanently banned', 400);
  }

  if (user.accountStatus === ACCOUNT_STATUS_SUSPENDED) {
    throw new AppError('User is already suspended', 400);
  }

  // Prevent suspending admins
  if (user.role === ROLE_ADMIN) {
    throw new AppError('Cannot suspend admin users', 403);
  }

  // Update user status
  user.accountStatus = ACCOUNT_STATUS_SUSPENDED;
  
  if (duration) {
    user.suspendedUntil = new Date(Date.now() + duration * 60 * 60 * 1000); // hours
  }

  await user.save();

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_USER_SUSPENDED,
    metadata: { targetUserId: userId }
  });

  return {
    userId: user._id,
    username: user.username,
    status: user.accountStatus,
    message: 'User suspended successfully'
  };
};

/**
 * Ban user permanently
 */
export const banUser = async (userId, adminId) => {

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.accountStatus === ACCOUNT_STATUS_BANNED) {
    throw new AppError('User is already banned', 400);
  }

  // Prevent banning admins
  if (user.role === ROLE_ADMIN) {
    throw new AppError('Cannot ban admin users', 403);
  }

  user.accountStatus = ACCOUNT_STATUS_BANNED;
  await user.save();

  // Invalidate all sessions
  await ActiveSession.deleteMany({ userId });

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_USER_BANNED,
    metadata: { targetUserId: userId }
  });

  return {
    userId: user._id,
    username: user.username,
    status: user.accountStatus,
    message: 'User banned permanently'
  };
};

/**
 * Unsuspend user
 */
export const unsuspendUser = async (userId, adminId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.accountStatus === ACCOUNT_STATUS_BANNED) {
    throw new AppError('Cannot unsuspend a banned user. Use unban instead.', 400);
  }

  if (user.accountStatus === ACCOUNT_STATUS_ACTIVE) {
    throw new AppError('User is not suspended', 400);
  }

  user.accountStatus = ACCOUNT_STATUS_ACTIVE;
  user.suspendedUntil = null;
  await user.save();

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_USER_UNSUSPENDED,
    metadata: { targetUserId: userId }
  });

  return {
    userId: user._id,
    username: user.username,
    status: user.accountStatus,
    message: 'User unsuspended successfully'
  };
};

/**
 * Change user role
 */
export const changeUserRole = async (userId, adminId, roleData) => {
  const { role } = roleData;

  if (!role || !ALL_ROLES.includes(role)) {
    throw new AppError(`Invalid role. Must be one of: ${ALL_ROLES.join(', ')}`, 400);
  }

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent changing own role
  if (userId.toString() === adminId.toString()) {
    throw new AppError('Cannot change your own role', 400);
  }

  const previousRole = user.role;
  user.role = role;
  await user.save();

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_ROLE_CHANGED,
    metadata: { targetUserId: userId }
  });

  return {
    userId: user._id,
    username: user.username,
    previousRole,
    newRole: role,
    message: 'User role updated successfully'
  };
};

// ============================================================================
// ANALYTICS
// ============================================================================

/**
 * Get platform overview analytics
 */
export const getOverviewAnalytics = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
  const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsersToday,
    newUsersThisWeek,
    newUsersThisMonth,
    totalPosts,
    activePostsCount,
    totalEvents,
    totalTicketsSold,
    totalRevenue
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ lastLoginAt: { $gte: oneDayAgo } }),
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Post.countDocuments(),
    Post.countDocuments({ status: POST_STATUS_ACTIVE }),
    Post.countDocuments({ postType: POST_TYPE_EVENT }),
    Ticket.countDocuments({ 'payment.status': PAYMENT_STATUS_COMPLETED }),
    Ticket.aggregate([
      { $match: { 'payment.status': PAYMENT_STATUS_COMPLETED } },
      { $group: { _id: null, total: { $sum: '$pricing.amount' } } }
    ])
  ]);

  return {
    users: {
      total: totalUsers,
      activeToday: activeUsersToday,
      newThisWeek: newUsersThisWeek,
      newThisMonth: newUsersThisMonth
    },
    posts: {
      total: totalPosts,
      active: activePostsCount
    },
    events: {
      total: totalEvents,
      ticketsSold: totalTicketsSold,
      revenue: totalRevenue[0]?.total || 0
    },
    timestamp: now
  };
};

/**
 * Get user analytics
 */
export const getUserAnalytics = async (options = {}) => {
  const { days = 30 } = options;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Get user signups by day
  const signupsByDay = await User.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Get users by role
  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get users by status
  const usersByStatus = await User.aggregate([
    {
      $group: {
        _id: '$accountStatus',
        count: { $sum: 1 }
      }
    }
  ]);

  return {
    signupsByDay,
    usersByRole,
    usersByStatus,
    period: { days, startDate }
  };
};

/**
 * Get post analytics
 */
export const getPostAnalytics = async (options = {}) => {
  const { days = 30 } = options;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Get posts by day
  const postsByDay = await Post.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Get posts by type
  const postsByType = await Post.aggregate([
    {
      $group: {
        _id: '$postType',
        count: { $sum: 1 }
      }
    }
  ]);

  // Top posts by views
  const topPosts = await Post.find({ status: POST_STATUS_ACTIVE })
    .sort({ 'metrics.viewCount': -1 })
    .limit(10)
    .select('content.title postType metrics.viewCount authorId')
    .populate('authorId', 'username');

  return {
    postsByDay,
    postsByType,
    topPosts,
    period: { days, startDate }
  };
};

/**
 * Get revenue analytics
 */
export const getRevenueAnalytics = async (options = {}) => {
  const { days = 30 } = options;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  // Revenue by day
  const revenueByDay = await Ticket.aggregate([
    {
      $match: {
        'payment.status': PAYMENT_STATUS_COMPLETED,
        'payment.paidAt': { $gte: startDate }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$payment.paidAt' } },
        revenue: { $sum: '$pricing.amount' },
        fees: { $sum: '$pricing.fees' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // Revenue by gateway
  const revenueByGateway = await Ticket.aggregate([
    { $match: { 'payment.status': PAYMENT_STATUS_COMPLETED } },
    {
      $group: {
        _id: '$payment.gateway',
        revenue: { $sum: '$pricing.amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  // Total stats
  const totals = await Ticket.aggregate([
    { $match: { 'payment.status': PAYMENT_STATUS_COMPLETED } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$pricing.amount' },
        totalFees: { $sum: '$pricing.fees' },
        ticketCount: { $sum: 1 }
      }
    }
  ]);

  return {
    revenueByDay,
    revenueByGateway,
    totals: totals[0] || { totalRevenue: 0, totalFees: 0, ticketCount: 0 },
    period: { days, startDate }
  };
};

/**
 * Get geographic analytics
 */
export const getGeoAnalytics = async () => {
  // Posts by location (aggregated)
  const postsByCity = await Post.aggregate([
    { $match: { status: POST_STATUS_ACTIVE, 'location.city': { $exists: true } } },
    {
      $group: {
        _id: '$location.city',
        count: { $sum: 1 },
        avgLat: { $avg: { $arrayElemAt: ['$location.coordinates', 1] } },
        avgLon: { $avg: { $arrayElemAt: ['$location.coordinates', 0] } }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 50 }
  ]);

  // Check-ins by location
  const checkInsByLocation = await CheckIn.aggregate([
    {
      $group: {
        _id: {
          lat: { $round: [{ $arrayElemAt: ['$location.coordinates', 1] }, 2] },
          lon: { $round: [{ $arrayElemAt: ['$location.coordinates', 0] }, 2] }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 100 }
  ]);

  return {
    postsByCity,
    checkInHeatmap: checkInsByLocation
  };
};

// ============================================================================
// BROADCASTS & SESSIONS
// ============================================================================

/**
 * Send broadcast notification to all users
 */
export const sendBroadcast = async (adminId, broadcastData) => {
  const { title, message, targetRoles } = broadcastData;

  if (!title || !message) {
    throw new AppError('Title and message are required', 400);
  }

  // Build query for target users
  const query = { accountStatus: ACCOUNT_STATUS_ACTIVE };
  if (targetRoles && targetRoles.length > 0) {
    query.role = { $in: targetRoles };
  }

  const targetUsers = await User.find(query).select('_id');
  const userIds = targetUsers.map(u => u._id);

  // Create notifications in bulk using correct schema
  const notifications = userIds.map(recipientId => ({
    recipientId,
    notificationType: 'account_warning', // Using existing enum value for system messages
    data: {
      title,
      message,
      actorId: adminId
    },
    isRead: false
  }));

  await Notification.insertMany(notifications);

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_MESSAGE_SENT
  });

  return {
    recipientCount: userIds.length,
    message: `Broadcast sent to ${userIds.length} users`
  };
};

/**
 * Get activity logs
 */
export const getActivityLogs = async (options = {}) => {
  const { page = 1, limit = 50, action, userId } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {};
  if (action) query.action = action;
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    query.userId = userId;
  }

  const [logs, totalCount] = await Promise.all([
    ActivityLog.find(query)
      .populate('userId', 'username profile.displayName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    ActivityLog.countDocuments(query)
  ]);

  return {
    logs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get active sessions
 */
export const getActiveSessions = async (options = {}) => {
  const { page = 1, limit = 50 } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [sessions, totalCount] = await Promise.all([
    ActiveSession.find({ expiresAt: { $gt: new Date() } })
      .populate('userId', 'username email profile.displayName')
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    ActiveSession.countDocuments({ expiresAt: { $gt: new Date() } })
  ]);

  return {
    sessions,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Terminate user session
 */
export const terminateSession = async (sessionId, adminId) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new AppError('Invalid session ID', 400);
  }

  const session = await ActiveSession.findById(sessionId);
  if (!session) {
    throw new AppError('Session not found', 404);
  }

  await ActiveSession.findByIdAndDelete(sessionId);

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_SESSION_TERMINATED,
    metadata: { targetUserId: session.userId }
  });

  return {
    sessionId,
    message: 'Session terminated successfully'
  };
};

/**
 * Delete any post (admin moderation)
 */
export const adminDeletePost = async (postId, adminId) => {

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError('Invalid post ID', 400);
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  // Soft delete by changing status
  post.status = POST_STATUS_DELETED;
  await post.save();

  // Log activity
  await ActivityLog.create({
    userId: adminId,
    action: ACTIVITY_POST_DELETED,
    metadata: { postId: postId }
  });

  return {
    postId,
    message: 'Post removed successfully'
  };
};

export default {
  getAllUsers,
  suspendUser,
  banUser,
  unsuspendUser,
  changeUserRole,
  getOverviewAnalytics,
  getUserAnalytics,
  getPostAnalytics,
  getRevenueAnalytics,
  getGeoAnalytics,
  sendBroadcast,
  getActivityLogs,
  getActiveSessions,
  terminateSession,
  adminDeletePost
};
