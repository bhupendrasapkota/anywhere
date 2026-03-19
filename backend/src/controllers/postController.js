/**
 * Post Controller
 * Handles post creation, retrieval, updates, and deletion
 */

import { asyncHandler, AppError } from '../middleware/index.js';
import * as postService from '../services/index.js';

/**
 * @desc    Create a new post
 * @route   POST /api/posts
 * @access  Private
 */
export const createPost = asyncHandler(async (req, res) => {
  const post = await postService.createPost(
    req.user._id,
    req.body,
    req.files || []
  );

  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: { post }
  });
});

/**
 * @desc    Get all posts with filters
 * @route   GET /api/posts
 * @access  Private
 */
export const getPosts = asyncHandler(async (req, res) => {
  // Redirect to nearby posts with default params
  const result = await postService.discoverNearbyPosts(req.user._id, req.query);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get specific post by ID
 * @route   GET /api/posts/:postId
 * @access  Private
 */
export const getPostById = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const post = await postService.getPostById(postId, req.user._id, true);

  res.json({
    success: true,
    data: { post }
  });
});

/**
 * @desc    Update a post
 * @route   PUT /api/posts/:postId
 * @access  Private (Author or Admin)
 */
export const updatePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const post = await postService.updatePost(postId, req.user._id, req.body);

  res.json({
    success: true,
    message: 'Post updated successfully',
    data: { post }
  });
});

/**
 * @desc    Delete a post
 * @route   DELETE /api/posts/:postId
 * @access  Private (Author or Admin)
 */
export const deletePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const result = await postService.deletePost(postId, req.user._id);

  res.json({
    success: true,
    message: result.message
  });
});

/**
 * @desc    Hide a post (temporarily hide from public)
 * @route   PUT /api/posts/:postId/hide
 * @access  Private (Author or Admin)
 */
export const hidePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const result = await postService.hidePost(postId, req.user._id);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Unhide a post (restore hidden post)
 * @route   PUT /api/posts/:postId/unhide
 * @access  Private (Author or Admin)
 */
export const unhidePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const result = await postService.unhidePost(postId, req.user._id);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Upload media for a post
 * @route   POST /api/posts/:postId/media
 * @access  Private (Author)
 */
export const uploadPostMedia = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const media = await postService.addMediaToPost(postId, req.user._id, req.files || []);

  res.json({
    success: true,
    message: 'Media uploaded successfully',
    data: { media }
  });
});

/**
 * @desc    Delete media from a post
 * @route   DELETE /api/posts/:postId/media/:mediaId
 * @access  Private (Author or Admin)
 */
export const deletePostMedia = asyncHandler(async (req, res) => {
  const { postId, mediaId } = req.params;
  
  const media = await postService.removeMediaFromPost(postId, mediaId, req.user._id);

  res.json({
    success: true,
    message: 'Media removed successfully',
    data: { media }
  });
});

/**
 * @desc    Get posts by user
 * @route   GET /api/posts/user/:userId
 * @access  Private
 */
export const getPostsByUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page, limit, postType } = req.query;
  
  const result = await postService.getPostsByUser(userId, req.user._id, {
    page,
    limit,
    postType
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get user's own posts
 * @route   GET /api/posts/me/posts
 * @access  Private
 */
export const getMyPosts = asyncHandler(async (req, res) => {
  const { page, limit, postType } = req.query;
  
  const result = await postService.getPostsByUser(req.user._id, req.user._id, {
    page,
    limit,
    postType
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get nearby posts
 * @route   GET /api/posts/nearby
 * @access  Private
 */
export const getNearbyPosts = asyncHandler(async (req, res) => {
  const { latitude, longitude, radius, postType, category, limit, skip } = req.query;
  
  const result = await postService.discoverNearbyPosts(req.user._id, {
    latitude: latitude ? parseFloat(latitude) : undefined,
    longitude: longitude ? parseFloat(longitude) : undefined,
    radius,
    postType,
    category,
    limit,
    skip
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get posts for map view
 * @route   GET /api/posts/map
 * @access  Private
 */
export const getPostsForMap = asyncHandler(async (req, res) => {
  const { minLat, maxLat, minLng, maxLng, postType, limit } = req.query;
  
  const posts = await postService.getPostsForMap(req.user._id, {
    minLat,
    maxLat,
    minLng,
    maxLng,
    postType,
    limit
  });

  res.json({
    success: true,
    data: {
      posts,
      count: posts.length
    }
  });
});

/**
 * @desc    Get personalized feed
 * @route   GET /api/posts/feed
 * @access  Private
 */
export const getPersonalizedFeed = asyncHandler(async (req, res) => {
  const { latitude, longitude, page, limit } = req.query;
  
  const result = await postService.getPersonalizedFeed(req.user._id, {
    latitude: latitude ? parseFloat(latitude) : undefined,
    longitude: longitude ? parseFloat(longitude) : undefined,
    page,
    limit
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get trending events
 * @route   GET /api/posts/events/trending
 * @access  Private
 */
export const getTrendingEvents = asyncHandler(async (req, res) => {
  const { limit, category } = req.query;
  
  const events = await postService.getTrendingEvents(req.user._id, { limit, category });

  res.json({
    success: true,
    data: {
      events,
      count: events.length
    }
  });
});

/**
 * @desc    Get upcoming events
 * @route   GET /api/posts/events/upcoming
 * @access  Private
 */
export const getUpcomingEvents = asyncHandler(async (req, res) => {
  const { limit, category, days } = req.query;
  
  const events = await postService.getUpcomingEvents(req.user._id, { limit, category, days });

  res.json({
    success: true,
    data: {
      events,
      count: events.length
    }
  });
});

/**
 * @desc    Get events by category
 * @route   GET /api/posts/events/category/:category
 * @access  Private
 */
export const getEventsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  const { limit, page } = req.query;
  
  const result = await postService.getEventsByCategory(category, { limit, page });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Expire a post manually
 * @route   PUT /api/posts/:postId/expire
 * @access  Private (Author or Admin)
 */
export const expirePost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  const post = await postService.expirePostManually(postId, req.user._id);

  res.json({
    success: true,
    message: 'Post expired successfully',
    data: { post }
  });
});

/**
 * @desc    Add media to post
 * @route   POST /api/posts/:postId/media
 * @access  Private (Author)
 */
export const addMedia = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  
  if (!req.files || req.files.length === 0) {
    throw new AppError('No files uploaded', 400);
  }

  const media = await postService.addMediaToPost(postId, req.user._id, req.files);

  res.json({
    success: true,
    message: 'Media added successfully',
    data: { media }
  });
});

/**
 * @desc    Remove media from post
 * @route   DELETE /api/posts/:postId/media/:mediaId
 * @access  Private (Author or Admin)
 */
export const removeMedia = asyncHandler(async (req, res) => {
  const { postId, mediaId } = req.params;
  
  const media = await postService.removeMediaFromPost(postId, mediaId, req.user._id);

  res.json({
    success: true,
    message: 'Media removed successfully',
    data: { media }
  });
});

/**
 * @desc    Search posts
 * @route   GET /api/posts/search
 * @access  Private
 */
export const searchPosts = asyncHandler(async (req, res) => {
  const { q, postType, page, limit } = req.query;
  
  if (!q || q.trim().length === 0) {
    throw new AppError('Search query is required', 400);
  }

  const result = await postService.searchPosts(q.trim(), { postType, page, limit });

  res.json({
    success: true,
    data: result
  });
});
