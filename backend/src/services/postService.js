/**
 * Post Service
 * Business logic for post operations including geospatial discovery
 */

import mongoose from 'mongoose';
import { Post, User, ChatRoom, BlockedUser } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { uploadMultipleToCloudinary, deleteFromCloudinary, deleteManyFromCloudinary } from '../utils/cloudinaryHelper.js';
import { isManager, ownsOrIsAdmin } from '../utils/roleHelpers.js';
import {
  POST_TYPE_EVENT,
  POST_STATUS_ACTIVE,
  POST_STATUS_EXPIRED,
  POST_STATUS_DELETED,
  POST_STATUS_HIDDEN,
  ALL_POST_TYPES,
  ALL_EVENT_CATEGORIES,
  DEFAULT_MOMENT_EXPIRY_HOURS,
  DEFAULT_EVENT_EXPIRY_HOURS,
  DEFAULT_VISIBILITY_RADIUS_METERS,
  MAX_POSTS_NEARBY_LIMIT,
  MAX_POSTS_FEED_LIMIT,
  MAX_POSTS_PER_PAGE,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  DEFAULT_CURRENCY,
  MAX_MEDIA_PER_POST,
  DEFAULT_UPCOMING_DAYS
} from '../constants/index.js';

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validate coordinates
 */
const validateCoordinates = (latitude, longitude) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new AppError('Valid latitude and longitude are required', 400);
  }
  if (latitude < -90 || latitude > 90) {
    throw new AppError('Latitude must be between -90 and 90', 400);
  }
  if (longitude < -180 || longitude > 180) {
    throw new AppError('Longitude must be between -180 and 180', 400);
  }
  return true;
};

/**
 * Validate post type
 */
const validatePostType = (postType) => {
  if (!postType || !ALL_POST_TYPES.includes(postType)) {
    throw new AppError(`Invalid post type. Must be one of: ${ALL_POST_TYPES.join(', ')}`, 400);
  }
  return true;
};

/**
 * Validate event data
 */
const validateEventData = (eventData, user) => {
  if (!eventData) {
    throw new AppError('Event data is required for event posts', 400);
  }

  const { startTime, endTime, category, ticketing } = eventData;

  if (!startTime || !endTime) {
    throw new AppError('Event must have startTime and endTime', 400);
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new AppError('Invalid startTime or endTime format', 400);
  }

  if (start >= end) {
    throw new AppError('Event startTime must be before endTime', 400);
  }

  if (start < new Date()) {
    throw new AppError('Event startTime cannot be in the past', 400);
  }

  if (category && !ALL_EVENT_CATEGORIES.includes(category)) {
    throw new AppError(`Invalid event category. Must be one of: ${ALL_EVENT_CATEGORIES.join(', ')}`, 400);
  }

  // Only managers can create paid events
  if (ticketing && ticketing.enabled && ticketing.price > 0) {
    if (!isManager(user)) {
      throw new AppError('Only managers can create paid events', 403);
    }
  }

  return { start, end };
};

/**
 * Calculate post expiry time
 */
const calculateExpiryTime = (postType, eventEndTime = null) => {
  if (postType === POST_TYPE_EVENT && eventEndTime) {
    // Events expire 48 hours after end time
    return new Date(eventEndTime.getTime() + DEFAULT_EVENT_EXPIRY_HOURS * 60 * 60 * 1000);
  }
  // Moments expire in 24 hours
  return new Date(Date.now() + DEFAULT_MOMENT_EXPIRY_HOURS * 60 * 60 * 1000);
};

// ============================================================================
// CREATE OPERATIONS
// ============================================================================

/**
 * Create a new post (moment or event)
 */
export const createPost = async (userId, postData, files = []) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const {
    postType,
    title,
    description,
    tags,
    latitude,
    longitude,
    address,
    placeName,
    city,
    country,
    visibilityRadiusMeters,
    isPublic,
    event: eventData
  } = postData;

  // Validate required fields
  validatePostType(postType);
  
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  validateCoordinates(lat, lng);

  if (!title || typeof title !== 'string') {
    throw new AppError('Title is required', 400);
  }

  if (title.length > MAX_TITLE_LENGTH) {
    throw new AppError(`Title must not exceed ${MAX_TITLE_LENGTH} characters`, 400);
  }

  if (description && description.length > MAX_DESCRIPTION_LENGTH) {
    throw new AppError(`Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`, 400);
  }

  // Validate event-specific data
  let eventEndTime = null;
  if (postType === POST_TYPE_EVENT) {
    const { end } = validateEventData(eventData, user);
    eventEndTime = end;
  }

  // Upload media files to Cloudinary
  let mediaItems = [];
  if (files && files.length > 0) {
    const uploadResults = await uploadMultipleToCloudinary(
      files.map(f => f.buffer),
      'funcircle/posts'
    );
    
    mediaItems = uploadResults.map(result => ({
      mediaType: result.mediaType,
      url: result.url,
      thumbnailUrl: result.url, // Could generate actual thumbnail
      publicId: result.publicId,
      width: result.width,
      height: result.height,
      duration: result.duration
    }));
  }

  // Calculate expiry time
  const expiresAt = calculateExpiryTime(postType, eventEndTime);

  // Build post object
  const postObj = {
    authorId: userId,
    postType,
    location: {
      type: 'Point',
      coordinates: [lng, lat], // MongoDB uses [longitude, latitude]
      address: address?.trim(),
      placeName: placeName?.trim(),
      city: city?.trim(),
      country: country?.trim()
    },
    content: {
      title: title.trim(),
      description: description?.trim(),
      media: mediaItems,
      tags: Array.isArray(tags) ? tags.map(t => t.trim().toLowerCase()) : []
    },
    visibilityRadiusMeters: visibilityRadiusMeters || DEFAULT_VISIBILITY_RADIUS_METERS,
    isPublic: isPublic !== false,
    expiresAt
  };

  // Add event-specific data
  if (postType === POST_TYPE_EVENT && eventData) {
    postObj.event = {
      startTime: new Date(eventData.startTime),
      endTime: new Date(eventData.endTime),
      category: eventData.category,
      capacity: eventData.capacity ? parseInt(eventData.capacity) : undefined,
      staff: [],
      ticketing: {
        enabled: eventData.ticketing?.enabled || false,
        price: eventData.ticketing?.price || 0,
        currency: eventData.ticketing?.currency || DEFAULT_CURRENCY,
        totalTickets: eventData.ticketing?.totalTickets || eventData.capacity,
        availableTickets: eventData.ticketing?.totalTickets || eventData.capacity
      }
    };
  }

  // Create post
  const post = await Post.create(postObj);

  // Create ChatRoom for the post
  await ChatRoom.create({
    postId: post._id,
    expiresAt: post.expiresAt
  });

  // Update user stats
  user.stats.postsCount += 1;
  if (postType === POST_TYPE_EVENT) {
    user.stats.eventsCount += 1;
  }
  await user.save();

  // Populate author info
  await post.populate('authorId', 'username profile.displayName profile.avatar');

  return post;
};

// ============================================================================
// READ OPERATIONS
// ============================================================================

/**
 * Get post by ID
 */
export const getPostById = async (postId, _userId = null, _incrementView = true) => {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new AppError('Invalid post ID', 400);
  }

  const post = await Post.findById(postId)
    .populate('authorId', 'username profile.displayName profile.avatar role');

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status === POST_STATUS_DELETED) {
    throw new AppError('Post not found', 404);
  }


  return post;
};

/**
 * Discover nearby posts (Core geospatial feature)
 */
export const discoverNearbyPosts = async (userId, options = {}) => {
  const {
    latitude,
    longitude,
    radius = DEFAULT_VISIBILITY_RADIUS_METERS,
    postType,
    category,
    limit = MAX_POSTS_NEARBY_LIMIT,
    skip = 0
  } = options;

  // Get user for blocked list
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Use provided coordinates or user's location
  let coords;
  if (latitude !== undefined && longitude !== undefined) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    validateCoordinates(lat, lng);
    coords = [lng, lat];
  } else if (user.location?.coordinates && 
             (user.location.coordinates[0] !== 0 || user.location.coordinates[1] !== 0)) {
    coords = user.location.coordinates;
  } else {
    throw new AppError('Location is required. Provide latitude/longitude or update your location.', 400);
  }

  // Get blocked users
  const blockedUsers = await BlockedUser.find({ userId }).select('blockedUserId');
  const blockedIds = blockedUsers.map(b => b.blockedUserId);

  // Also get users who blocked this user
  const blockedByUsers = await BlockedUser.find({ blockedUserId: userId }).select('userId');
  const blockedByIds = blockedByUsers.map(b => b.userId);

  const excludeUserIds = [...blockedIds, ...blockedByIds];

  // Build query
  const query = {
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    authorId: { $nin: excludeUserIds },
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coords
        },
        $maxDistance: parseInt(radius)
      }
    }
  };

  // Filter by post type if specified
  if (postType && ALL_POST_TYPES.includes(postType)) {
    query.postType = postType;
  }

  // Filter by event category if specified
  if (category && ALL_EVENT_CATEGORIES.includes(category)) {
    query['event.category'] = category;
  }

  const posts = await Post.find(query)
    .populate('authorId', 'username profile.displayName profile.avatar')
    .skip(parseInt(skip))
    .limit(Math.min(parseInt(limit), MAX_POSTS_NEARBY_LIMIT))
    .sort({ createdAt: -1 });

  return {
    posts,
    count: posts.length,
    coordinates: { latitude: coords[1], longitude: coords[0] },
    radius: parseInt(radius)
  };
};

/**
 * Get posts for map view (optimized for markers)
 */
export const getPostsForMap = async (userId, options = {}) => {
  const {
    minLat,
    maxLat,
    minLng,
    maxLng,
    postType,
    limit = MAX_POSTS_NEARBY_LIMIT
  } = options;

  // Validate bounds
  if (minLat === undefined || maxLat === undefined || 
      minLng === undefined || maxLng === undefined) {
    throw new AppError('Map bounds required: minLat, maxLat, minLng, maxLng', 400);
  }

  // Get blocked users
  const blockedUsers = await BlockedUser.find({ userId }).select('blockedUserId');
  const blockedIds = blockedUsers.map(b => b.blockedUserId);
  const blockedByUsers = await BlockedUser.find({ blockedUserId: userId }).select('userId');
  const blockedByIds = blockedByUsers.map(b => b.userId);
  const excludeUserIds = [...blockedIds, ...blockedByIds];

  const query = {
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    authorId: { $nin: excludeUserIds },
    'location.coordinates': {
      $geoWithin: {
        $box: [
          [parseFloat(minLng), parseFloat(minLat)],
          [parseFloat(maxLng), parseFloat(maxLat)]
        ]
      }
    }
  };

  if (postType && ALL_POST_TYPES.includes(postType)) {
    query.postType = postType;
  }

  // Return minimal data for map markers (including first media for thumbnail)
  // Note: media is nested inside content as content.media
  const posts = await Post.find(query)
    .select('_id postType location content.title content.media metrics.interestedCount metrics.attendingCount event.startTime event.category')
    .limit(parseInt(limit));

  return posts;
};

/**
 * Get personalized feed
 */
export const getPersonalizedFeed = async (userId, options = {}) => {
  const {
    latitude,
    longitude,
    page = 1,
    limit = MAX_POSTS_FEED_LIMIT
  } = options;

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const radius = user.settings?.discoveryRadiusMeters || DEFAULT_VISIBILITY_RADIUS_METERS;

  // Use provided coordinates or user's location
  let coords;
  if (latitude !== undefined && longitude !== undefined) {
    coords = [parseFloat(longitude), parseFloat(latitude)];
  } else if (user.location?.coordinates && 
             (user.location.coordinates[0] !== 0 || user.location.coordinates[1] !== 0)) {
    coords = user.location.coordinates;
  } else {
    throw new AppError('Location is required', 400);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Get blocked users
  const blockedUsers = await BlockedUser.find({ userId }).select('blockedUserId');
  const blockedIds = blockedUsers.map(b => b.blockedUserId);
  const blockedByUsers = await BlockedUser.find({ blockedUserId: userId }).select('userId');
  const blockedByIds = blockedByUsers.map(b => b.userId);
  const excludeUserIds = [...blockedIds, ...blockedByIds];

  // Combined query: nearby + active + not expired
  const posts = await Post.find({
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    authorId: { $nin: excludeUserIds },
    'location.coordinates': {
      $near: {
        $geometry: { type: 'Point', coordinates: coords },
        $maxDistance: parseInt(radius)
      }
    }
  })
  .populate('authorId', 'username profile.displayName profile.avatar')
  .skip(skip)
  .limit(parseInt(limit));

  const totalCount = await Post.countDocuments({
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    authorId: { $nin: excludeUserIds }
  });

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
 * Get posts by user
 */
export const getPostsByUser = async (targetUserId, requesterId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE, postType } = options;

  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('User not found', 404);
  }

  // Check if blocked
  const isBlocked = await BlockedUser.findOne({
    $or: [
      { userId: requesterId, blockedUserId: targetUserId },
      { userId: targetUserId, blockedUserId: requesterId }
    ]
  });

  if (isBlocked) {
    throw new AppError('Cannot view this user\'s posts', 403);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {
    authorId: targetUserId,
    status: { $ne: POST_STATUS_DELETED }
  };

  if (postType && ALL_POST_TYPES.includes(postType)) {
    query.postType = postType;
  }

  const [posts, totalCount] = await Promise.all([
    Post.find(query)
      .populate('authorId', 'username profile.displayName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Post.countDocuments(query)
  ]);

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
 * Get trending events
 */
export const getTrendingEvents = async (userId, options = {}) => {
  const { limit = MAX_POSTS_PER_PAGE, category } = options;

  // Get blocked users for filtering
  let excludeUserIds = [];
  if (userId) {
    const blockedUsers = await BlockedUser.find({ userId }).select('blockedUserId');
    const blockedIds = blockedUsers.map(b => b.blockedUserId);
    const blockedByUsers = await BlockedUser.find({ blockedUserId: userId }).select('userId');
    const blockedByIds = blockedByUsers.map(b => b.userId);
    excludeUserIds = [...blockedIds, ...blockedByIds];
  }

  const query = {
    postType: POST_TYPE_EVENT,
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    'event.startTime': { $gt: new Date() }
  };

  // Filter out blocked users
  if (excludeUserIds.length > 0) {
    query.authorId = { $nin: excludeUserIds };
  }

  if (category && ALL_EVENT_CATEGORIES.includes(category)) {
    query['event.category'] = category;
  }

  // Sort by engagement (interested + attending + checkIns)
  const events = await Post.find(query)
    .populate('authorId', 'username profile.displayName profile.avatar')
    .sort({
      'metrics.interestedCount': -1,
      'metrics.attendingCount': -1,
      'metrics.checkInCount': -1
    })
    .limit(parseInt(limit));

  return events;
};

/**
 * Get upcoming events
 */
export const getUpcomingEvents = async (userId, options = {}) => {
  const { limit = MAX_POSTS_PER_PAGE, category, days = DEFAULT_UPCOMING_DAYS } = options;

  // Get blocked users for filtering
  let excludeUserIds = [];
  if (userId) {
    const blockedUsers = await BlockedUser.find({ userId }).select('blockedUserId');
    const blockedIds = blockedUsers.map(b => b.blockedUserId);
    const blockedByUsers = await BlockedUser.find({ blockedUserId: userId }).select('userId');
    const blockedByIds = blockedByUsers.map(b => b.userId);
    excludeUserIds = [...blockedIds, ...blockedByIds];
  }

  const endDate = new Date();
  endDate.setDate(endDate.getDate() + parseInt(days));

  const query = {
    postType: POST_TYPE_EVENT,
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    'event.startTime': { 
      $gt: new Date(),
      $lte: endDate
    }
  };

  // Filter out blocked users
  if (excludeUserIds.length > 0) {
    query.authorId = { $nin: excludeUserIds };
  }

  if (category && ALL_EVENT_CATEGORIES.includes(category)) {
    query['event.category'] = category;
  }

  const events = await Post.find(query)
    .populate('authorId', 'username profile.displayName profile.avatar')
    .sort({ 'event.startTime': 1 })
    .limit(parseInt(limit));

  return events;
};

/**
 * Get events by category
 */
export const getEventsByCategory = async (category, options = {}) => {
  const { limit = MAX_POSTS_PER_PAGE, page = 1 } = options;

  if (!ALL_EVENT_CATEGORIES.includes(category)) {
    throw new AppError(`Invalid category. Must be one of: ${ALL_EVENT_CATEGORIES.join(', ')}`, 400);
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {
    postType: POST_TYPE_EVENT,
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() },
    'event.category': category
  };

  const [events, totalCount] = await Promise.all([
    Post.find(query)
      .populate('authorId', 'username profile.displayName profile.avatar')
      .sort({ 'event.startTime': 1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Post.countDocuments(query)
  ]);

  return {
    events,
    category,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

// ============================================================================
// UPDATE OPERATIONS
// ============================================================================

/**
 * Update post
 */
export const updatePost = async (postId, userId, updateData) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status === POST_STATUS_DELETED) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Check ownership
  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to update this post', 403);
  }

  const {
    title,
    description,
    tags,
    visibilityRadiusMeters,
    isPublic,
    event: eventData
  } = updateData;

  // Update content
  if (title !== undefined) {
    if (title.length > MAX_TITLE_LENGTH) {
      throw new AppError(`Title must not exceed ${MAX_TITLE_LENGTH} characters`, 400);
    }
    post.content.title = title.trim();
  }

  if (description !== undefined) {
    if (description.length > MAX_DESCRIPTION_LENGTH) {
      throw new AppError(`Description must not exceed ${MAX_DESCRIPTION_LENGTH} characters`, 400);
    }
    post.content.description = description.trim();
  }

  if (tags !== undefined) {
    post.content.tags = Array.isArray(tags) ? tags.map(t => t.trim().toLowerCase()) : [];
  }

  if (visibilityRadiusMeters !== undefined) {
    post.visibilityRadiusMeters = parseInt(visibilityRadiusMeters);
  }

  if (isPublic !== undefined) {
    post.isPublic = Boolean(isPublic);
  }

  // Update event-specific data
  if (post.postType === POST_TYPE_EVENT && eventData) {
    if (eventData.startTime) {
      post.event.startTime = new Date(eventData.startTime);
    }
    if (eventData.endTime) {
      post.event.endTime = new Date(eventData.endTime);
    }
    if (eventData.category && ALL_EVENT_CATEGORIES.includes(eventData.category)) {
      post.event.category = eventData.category;
    }
    if (eventData.capacity !== undefined) {
      post.event.capacity = parseInt(eventData.capacity);
    }
  }

  await post.save();
  await post.populate('authorId', 'username profile.displayName profile.avatar');

  return post;
};

/**
 * Expire post manually
 */
export const expirePostManually = async (postId, userId) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to expire this post', 403);
  }

  post.status = POST_STATUS_EXPIRED;
  post.expiresAt = new Date(); // Set expiry to now
  await post.save();

  return post;
};

/**
 * Hide post (owner temporarily hides from public)
 */
export const hidePost = async (postId, userId) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status === POST_STATUS_DELETED) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to hide this post', 403);
  }

  if (post.status === POST_STATUS_HIDDEN) {
    throw new AppError('Post is already hidden', 400);
  }

  if (post.status === POST_STATUS_EXPIRED) {
    throw new AppError('Cannot hide an expired post', 400);
  }

  post.status = POST_STATUS_HIDDEN;
  await post.save();

  return {
    postId: post._id,
    status: post.status,
    message: 'Post hidden successfully'
  };
};

/**
 * Unhide post (restore hidden post to active)
 */
export const unhidePost = async (postId, userId) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to unhide this post', 403);
  }

  if (post.status !== POST_STATUS_HIDDEN) {
    throw new AppError('Post is not hidden', 400);
  }

  // Check if post should have expired while hidden
  if (post.expiresAt && post.expiresAt < new Date()) {
    post.status = POST_STATUS_EXPIRED;
    await post.save();
    throw new AppError('Post has expired while hidden and cannot be restored', 400);
  }

  post.status = POST_STATUS_ACTIVE;
  await post.save();

  return {
    postId: post._id,
    status: post.status,
    message: 'Post restored successfully'
  };
};

/**
 * Add media to post
 */
export const addMediaToPost = async (postId, userId, files) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  if (post.status === POST_STATUS_DELETED) {
    throw new AppError('Post not found', 404);
  }

  // Verify user exists
  const userExists = await User.exists({ _id: userId });
  if (!userExists) {
    throw new AppError('User not found', 404);
  }

  // Only author can add media
  if (post.authorId.toString() !== userId.toString()) {
    throw new AppError('Not authorized to add media to this post', 403);
  }

  if (!files || files.length === 0) {
    throw new AppError('No files provided', 400);
  }

  // Check media limit (max 5 total)
  if (post.content.media.length + files.length > MAX_MEDIA_PER_POST) {
    throw new AppError(`Maximum ${MAX_MEDIA_PER_POST} media items per post`, 400);
  }

  // Upload to Cloudinary
  const uploadResults = await uploadMultipleToCloudinary(
    files.map(f => f.buffer),
    'funcircle/posts'
  );

  const newMedia = uploadResults.map(result => ({
    mediaType: result.mediaType,
    url: result.url,
    thumbnailUrl: result.url,
    publicId: result.publicId,
    width: result.width,
    height: result.height,
    duration: result.duration
  }));

  post.content.media.push(...newMedia);
  await post.save();

  return post.content.media;
};

/**
 * Remove media from post
 */
export const removeMediaFromPost = async (postId, mediaId, userId) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to remove media from this post', 403);
  }

  // Find media item
  const mediaIndex = post.content.media.findIndex(m => m._id.toString() === mediaId);
  
  if (mediaIndex === -1) {
    throw new AppError('Media not found', 404);
  }

  const mediaItem = post.content.media[mediaIndex];

  // Delete from Cloudinary
  if (mediaItem.publicId) {
    try {
      await deleteFromCloudinary(mediaItem.publicId);
    } catch (error) {
      console.error('Error deleting media from Cloudinary:', error);
    }
  }

  // Remove from post
  post.content.media.splice(mediaIndex, 1);
  await post.save();

  return post.content.media;
};

// ============================================================================
// DELETE OPERATIONS
// ============================================================================

/**
 * Delete post (soft delete)
 */
export const deletePost = async (postId, userId) => {
  const post = await Post.findById(postId);
  
  if (!post) {
    throw new AppError('Post not found', 404);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!ownsOrIsAdmin(user, post)) {
    throw new AppError('Not authorized to delete this post', 403);
  }

  // Soft delete
  post.status = POST_STATUS_DELETED;
  await post.save();

  // Delete media from Cloudinary
  const publicIds = post.content.media
    .filter(m => m.publicId)
    .map(m => m.publicId);

  if (publicIds.length > 0) {
    try {
      await deleteManyFromCloudinary(publicIds);
    } catch (error) {
      console.error('Error deleting media from Cloudinary:', error);
    }
  }

  // Mark ChatRoom as inactive (it will be cleaned by TTL)
  await ChatRoom.updateOne(
    { postId: post._id },
    { isActive: false }
  );

  // Update user stats
  user.stats.postsCount = Math.max(0, user.stats.postsCount - 1);
  if (post.postType === POST_TYPE_EVENT) {
    user.stats.eventsCount = Math.max(0, user.stats.eventsCount - 1);
  }
  await user.save();

  return { success: true, message: 'Post deleted successfully' };
};

// ============================================================================
// METRIC OPERATIONS
// ============================================================================

/**
 * Increment post metric
 */
export const incrementMetric = async (postId, metricName, amount = 1) => {
  const validMetrics = ['viewCount', 'uniqueViewCount', 'interestedCount', 'attendingCount', 'checkInCount', 'chatMessageCount'];
  
  if (!validMetrics.includes(metricName)) {
    throw new AppError('Invalid metric name', 400);
  }

  const update = { $inc: { [`metrics.${metricName}`]: amount } };
  
  await Post.updateOne({ _id: postId }, update);
};

/**
 * Decrement post metric
 */
export const decrementMetric = async (postId, metricName, amount = 1) => {
  await incrementMetric(postId, metricName, -amount);
};

// ============================================================================
// SEARCH OPERATIONS
// ============================================================================

/**
 * Search posts by text
 */
export const searchPosts = async (query, options = {}) => {
  const { limit = MAX_POSTS_PER_PAGE, page = 1, postType } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const searchQuery = {
    $text: { $search: query },
    status: POST_STATUS_ACTIVE,
    expiresAt: { $gt: new Date() }
  };

  if (postType && ALL_POST_TYPES.includes(postType)) {
    searchQuery.postType = postType;
  }

  const [posts, totalCount] = await Promise.all([
    Post.find(searchQuery, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } })
      .populate('authorId', 'username profile.displayName profile.avatar')
      .skip(skip)
      .limit(parseInt(limit)),
    Post.countDocuments(searchQuery)
  ]);

  return {
    posts,
    query,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

export default {
  createPost,
  getPostById,
  updatePost,
  deletePost,
  expirePostManually,
  hidePost,
  unhidePost,
  discoverNearbyPosts,
  getPostsForMap,
  getPersonalizedFeed,
  getPostsByUser,
  getTrendingEvents,
  getUpcomingEvents,
  getEventsByCategory,
  addMediaToPost,
  removeMediaFromPost,
  incrementMetric,
  decrementMetric,
  searchPosts
};
