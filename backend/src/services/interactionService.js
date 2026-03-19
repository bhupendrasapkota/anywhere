/**
 * Interaction Service
 * Business logic for post interactions (view, interested, attending)
 */

import mongoose from 'mongoose';
import { PostInteraction, Post } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import {
  INTERACTION_TYPE_VIEW,
  INTERACTION_TYPE_INTERESTED,
  INTERACTION_TYPE_ATTENDING,
  POST_TYPE_EVENT,
  POST_STATUS_ACTIVE,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';
import { notifyPostInterest, notifyEventAttending } from './notificationService.js';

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
 * Update post metrics based on interaction type
 */
const updatePostMetrics = async (postId, interactionType, increment = true) => {
  const updateField = {
    [INTERACTION_TYPE_INTERESTED]: 'metrics.interestedCount',
    [INTERACTION_TYPE_ATTENDING]: 'metrics.attendingCount',
    [INTERACTION_TYPE_VIEW]: 'metrics.viewCount'
  };

  const field = updateField[interactionType];
  if (field) {
    await Post.updateOne(
      { _id: postId },
      { $inc: { [field]: increment ? 1 : -1 } }
    );
  }
};

// ============================================================================
// VIEW OPERATIONS
// ============================================================================

/**
 * Record a post view
 */
export const recordView = async (userId, postId) => {
  const post = await validatePost(postId);

  // Check if this is the user's first view
  const existingView = await PostInteraction.findOne({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_VIEW
  });

  if (existingView) {
    
    return {
      isFirstView: false,
      viewCount: post.metrics.viewCount
    };
  }

  // First view - create interaction and update unique view count
  await PostInteraction.create({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_VIEW,
    isFirstView: true
  });

  await Post.updateOne(
    { _id: postId },
    { 
      $inc: { 
        'metrics.viewCount': 1,
        'metrics.uniqueViewCount': 1 
      }
    }
  );

  return {
    isFirstView: true,
    viewCount: post.metrics.viewCount + 1,
    uniqueViewCount: post.metrics.uniqueViewCount + 1
  };
};

// ============================================================================
// INTERESTED OPERATIONS
// ============================================================================

/**
 * Mark user as interested in post
 */
export const markInterested = async (userId, postId) => {
  const post = await validatePost(postId);

  // Check if already interested
  const existing = await PostInteraction.findOne({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_INTERESTED
  });

  if (existing) {
    throw new AppError('You are already interested in this post', 400);
  }

  // Create interaction
  await PostInteraction.create({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_INTERESTED
  });

  // Update metrics
  await updatePostMetrics(postId, INTERACTION_TYPE_INTERESTED, true);

  // Notify post author (if not self)
  if (post.authorId.toString() !== userId.toString()) {
    try {
      await notifyPostInterest(post.authorId, userId, postId);
    } catch (notifyError) {
      // Notification failure should not break the main action
      console.error('[Interaction] Notification error:', notifyError.message);
    }
  }

  return {
    success: true,
    interestedCount: post.metrics.interestedCount + 1
  };
};

/**
 * Remove interested status
 */
export const removeInterested = async (userId, postId) => {
  await validatePost(postId);

  const interaction = await PostInteraction.findOneAndDelete({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_INTERESTED
  });

  if (!interaction) {
    throw new AppError('You are not interested in this post', 400);
  }

  // Update metrics
  await updatePostMetrics(postId, INTERACTION_TYPE_INTERESTED, false);

  return { success: true };
};

/**
 * Get users interested in a post
 */
export const getInterestedUsers = async (postId, options = {}) => {
  await validatePost(postId);

  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [interactions, totalCount] = await Promise.all([
    PostInteraction.find({
      postId,
      interactionType: INTERACTION_TYPE_INTERESTED
    })
      .populate('userId', 'username profile.displayName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    PostInteraction.countDocuments({
      postId,
      interactionType: INTERACTION_TYPE_INTERESTED
    })
  ]);

  return {
    users: interactions.map(i => i.userId),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

// ============================================================================
// ATTENDING OPERATIONS
// ============================================================================

/**
 * Mark user as attending event
 */
export const markAttending = async (userId, postId) => {
  const post = await validatePost(postId);

  // Check if post is an event
  if (post.postType !== POST_TYPE_EVENT) {
    throw new AppError('Can only mark attending for events', 400);
  }

  // Check capacity if set
  if (post.event?.capacity && post.metrics.attendingCount >= post.event.capacity) {
    throw new AppError('Event is at full capacity', 400);
  }

  // Check if already attending
  const existing = await PostInteraction.findOne({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_ATTENDING
  });

  if (existing) {
    throw new AppError('You are already attending this event', 400);
  }

  // Create interaction
  await PostInteraction.create({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_ATTENDING
  });

  // Update metrics
  await updatePostMetrics(postId, INTERACTION_TYPE_ATTENDING, true);

  // Notify event author (if not self)
  if (post.authorId.toString() !== userId.toString()) {
    try {
      await notifyEventAttending(post.authorId, userId, postId);
    } catch (notifyError) {
      // Notification failure should not break the main action
      console.error('[Interaction] Notification error:', notifyError.message);
    }
  }

  return {
    success: true,
    attendingCount: post.metrics.attendingCount + 1
  };
};

/**
 * Remove attending status
 */
export const removeAttending = async (userId, postId) => {
  await validatePost(postId);

  const interaction = await PostInteraction.findOneAndDelete({
    userId,
    postId,
    interactionType: INTERACTION_TYPE_ATTENDING
  });

  if (!interaction) {
    throw new AppError('You are not attending this event', 400);
  }

  // Update metrics
  await updatePostMetrics(postId, INTERACTION_TYPE_ATTENDING, false);

  return { success: true };
};

/**
 * Get users attending an event
 */
export const getAttendingUsers = async (postId, options = {}) => {
  const post = await validatePost(postId);

  if (post.postType !== POST_TYPE_EVENT) {
    throw new AppError('Can only get attendees for events', 400);
  }

  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [interactions, totalCount] = await Promise.all([
    PostInteraction.find({
      postId,
      interactionType: INTERACTION_TYPE_ATTENDING
    })
      .populate('userId', 'username profile.displayName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    PostInteraction.countDocuments({
      postId,
      interactionType: INTERACTION_TYPE_ATTENDING
    })
  ]);

  return {
    users: interactions.map(i => i.userId),
    capacity: post.event?.capacity,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

// ============================================================================
// USER'S INTERACTIONS
// ============================================================================

/**
 * Get posts user is interested in
 */
export const getMyInterests = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [interactions, totalCount] = await Promise.all([
    PostInteraction.find({
      userId,
      interactionType: INTERACTION_TYPE_INTERESTED
    })
      .populate({
        path: 'postId',
        match: { status: POST_STATUS_ACTIVE },
        populate: {
          path: 'authorId',
          select: 'username profile.displayName profile.avatar'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    PostInteraction.countDocuments({
      userId,
      interactionType: INTERACTION_TYPE_INTERESTED
    })
  ]);

  // Filter out null posts (deleted/expired)
  const posts = interactions
    .map(i => i.postId)
    .filter(post => post !== null);

  return {
    posts,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get events user is attending
 */
export const getMyAttending = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE, upcoming = false } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const matchCondition = { 
    status: POST_STATUS_ACTIVE,
    postType: POST_TYPE_EVENT
  };

  // Filter for upcoming events only
  if (upcoming) {
    matchCondition['event.startTime'] = { $gt: new Date() };
  }

  const [interactions, totalCount] = await Promise.all([
    PostInteraction.find({
      userId,
      interactionType: INTERACTION_TYPE_ATTENDING
    })
      .populate({
        path: 'postId',
        match: matchCondition,
        populate: {
          path: 'authorId',
          select: 'username profile.displayName profile.avatar'
        }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    PostInteraction.countDocuments({
      userId,
      interactionType: INTERACTION_TYPE_ATTENDING
    })
  ]);

  // Filter out null posts (deleted/expired)
  const events = interactions
    .map(i => i.postId)
    .filter(post => post !== null);

  return {
    events,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Check if user has interacted with post
 */
export const hasUserInteracted = async (userId, postId, interactionType) => {
  return await PostInteraction.hasInteracted(userId, postId, interactionType);
};

/**
 * Get user's interaction status for a post
 */
export const getUserInteractionStatus = async (userId, postId) => {
  const [isInterested, isAttending, hasViewed] = await Promise.all([
    hasUserInteracted(userId, postId, INTERACTION_TYPE_INTERESTED),
    hasUserInteracted(userId, postId, INTERACTION_TYPE_ATTENDING),
    hasUserInteracted(userId, postId, INTERACTION_TYPE_VIEW)
  ]);

  return {
    isInterested,
    isAttending,
    hasViewed
  };
};

export default {
  recordView,
  markInterested,
  removeInterested,
  getInterestedUsers,
  markAttending,
  removeAttending,
  getAttendingUsers,
  getMyInterests,
  getMyAttending,
  hasUserInteracted,
  getUserInteractionStatus
};
