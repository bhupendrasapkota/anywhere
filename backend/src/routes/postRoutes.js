import express from 'express';
import { authenticate, requireAuthor, uploadPostMedia, parseJsonFields } from '../middleware/index.js';
import { postController } from '../controllers/index.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   POST /api/posts
 * @desc    Create a new post (moment or event)
 * @access  Private
 */
router.post('/', uploadPostMedia, parseJsonFields(['event', 'tags']), postController.createPost);

/**
 * @route   GET /api/posts/nearby
 * @desc    Get posts within user's discovery radius
 * @access  Private
 */
router.get('/nearby', postController.getNearbyPosts);

/**
 * @route   GET /api/posts/search
 * @desc    Search posts by text
 * @access  Private
 */
router.get('/search', postController.searchPosts);

/**
 * @route   GET /api/posts/map
 * @desc    Get posts for map view with bounds
 * @access  Private
 */
router.get('/map', postController.getPostsForMap);

/**
 * @route   GET /api/posts/feed
 * @desc    Get personalized content feed based on user interests
 * @access  Private
 */
router.get('/feed', postController.getPersonalizedFeed);

/**
 * @route   GET /api/posts/events/trending
 * @desc    Get trending events by interaction count
 * @access  Private
 */
router.get('/events/trending', postController.getTrendingEvents);

/**
 * @route   GET /api/posts/events/upcoming
 * @desc    Get upcoming events
 * @access  Private
 */
router.get('/events/upcoming', postController.getUpcomingEvents);

/**
 * @route   GET /api/posts/events/category/:category
 * @desc    Get events by category
 * @access  Private
 */
router.get('/events/category/:category', postController.getEventsByCategory);

/**
 * @route   GET /api/posts/user/:userId
 * @desc    Get posts by user
 * @access  Private
 */
router.get('/user/:userId', postController.getPostsByUser);

/**
 * @route   GET /api/posts/:postId
 * @desc    Get post by ID
 * @access  Private
 */
router.get('/:postId', postController.getPostById);

/**
 * @route   PUT /api/posts/:postId
 * @desc    Update post
 * @access  Private (Author or Admin)
 */
router.put('/:postId', postController.updatePost);

/**
 * @route   PUT /api/posts/:postId/expire
 * @desc    Manually expire a post before TTL
 * @access  Private (Author or Admin)
 */
router.put('/:postId/expire', postController.expirePost);

/**
 * @route   PUT /api/posts/:postId/hide
 * @desc    Hide post (temporarily hide from public)
 * @access  Private (Author or Admin)
 */
router.put('/:postId/hide', postController.hidePost);

/**
 * @route   PUT /api/posts/:postId/unhide
 * @desc    Unhide post (restore hidden post)
 * @access  Private (Author or Admin)
 */
router.put('/:postId/unhide', postController.unhidePost);

/**
 * @route   DELETE /api/posts/:postId
 * @desc    Delete post
 * @access  Private (Author or Admin)
 */
router.delete('/:postId', postController.deletePost);

/**
 * @route   POST /api/posts/:postId/media
 * @desc    Add media to post
 * @access  Private (Author)
 */
router.post('/:postId/media', requireAuthor, uploadPostMedia, postController.addMedia);

/**
 * @route   DELETE /api/posts/:postId/media/:mediaId
 * @desc    Remove media from post
 * @access  Private (Author or Admin)
 */
router.delete('/:postId/media/:mediaId', postController.removeMedia);

export default router;
