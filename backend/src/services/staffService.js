/**
 * Staff Service
 * Business logic for staff assignments and event staff management
 */

import mongoose from 'mongoose';
import { Post, User, CheckIn, Ticket } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import { isAdmin, isManager } from '../utils/roleHelpers.js';
import {
  POST_TYPE_EVENT,
  POST_STATUS_ACTIVE,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate post is an active event
 */
const validateEvent = async (eventId) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new AppError('Invalid event ID', 400);
  }

  const event = await Post.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  if (event.postType !== POST_TYPE_EVENT) {
    throw new AppError('This post is not an event', 400);
  }

  if (event.status !== POST_STATUS_ACTIVE) {
    throw new AppError('Event is not active', 400);
  }

  return event;
};

/**
 * Check if user has permission to manage staff for an event
 */
const canManageStaff = (event, userId, user) => {
  // Admin can manage any event's staff
  if (isAdmin(user)) return true;
  
  // Manager can manage if they own the event
  if (isManager(user) && event.authorId.toString() === userId.toString()) return true;
  
  return false;
};

/**
 * Check if user is staff for an event
 */
const isEventStaff = (event, userId) => {
  if (!event.event?.staff) return false;
  return event.event.staff.some(staffId => staffId.toString() === userId.toString());
};

// ============================================================================
// MANAGER/ADMIN OPERATIONS
// ============================================================================

/**
 * Assign staff to event
 */
export const assignStaff = async (eventId, managerId, manager, assignData) => {
  const { userId, userIds = [] } = assignData;
  
  const event = await validateEvent(eventId);

  // Check permission
  if (!canManageStaff(event, managerId, manager)) {
    throw new AppError('You do not have permission to manage staff for this event', 403);
  }

  // Get all user IDs to assign (support single or batch)
  const idsToAssign = userId ? [userId] : userIds;
  
  if (idsToAssign.length === 0) {
    throw new AppError('No user ID(s) provided', 400);
  }

  // Validate all user IDs
  const validIds = idsToAssign.filter(id => mongoose.Types.ObjectId.isValid(id));
  if (validIds.length !== idsToAssign.length) {
    throw new AppError('One or more invalid user IDs', 400);
  }

  // Check all users exist
  const users = await User.find({ _id: { $in: validIds } }, '_id username');
  if (users.length !== validIds.length) {
    throw new AppError('One or more users not found', 404);
  }

  // Initialize staff array if not exists
  if (!event.event.staff) {
    event.event.staff = [];
  }

  // Filter out already assigned staff
  const existingStaffIds = event.event.staff.map(id => id.toString());
  const newStaffIds = validIds.filter(id => !existingStaffIds.includes(id.toString()));

  if (newStaffIds.length === 0) {
    throw new AppError('All specified users are already assigned as staff', 400);
  }

  // Add new staff
  event.event.staff.push(...newStaffIds);
  await event.save();

  return {
    eventId: event._id,
    assignedCount: newStaffIds.length,
    totalStaffCount: event.event.staff.length,
    message: `${newStaffIds.length} staff member(s) assigned successfully`
  };
};

/**
 * Remove staff from event
 */
export const removeStaff = async (eventId, userId, managerId, manager) => {
  const event = await validateEvent(eventId);

  // Check permission
  if (!canManageStaff(event, managerId, manager)) {
    throw new AppError('You do not have permission to manage staff for this event', 403);
  }

  // Validate user ID
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  // Check if user is actually assigned as staff
  if (!isEventStaff(event, userId)) {
    throw new AppError('User is not assigned as staff for this event', 400);
  }

  // Remove from staff array
  event.event.staff = event.event.staff.filter(
    staffId => staffId.toString() !== userId.toString()
  );
  await event.save();

  return {
    eventId: event._id,
    removedUserId: userId,
    totalStaffCount: event.event.staff.length,
    message: 'Staff member removed successfully'
  };
};

// ============================================================================
// STAFF OPERATIONS
// ============================================================================

/**
 * Get staff member's assigned events
 */
export const getMyAssignments = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE, upcoming = true } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {
    postType: POST_TYPE_EVENT,
    status: POST_STATUS_ACTIVE,
    'event.staff': userId
  };

  // Optionally filter for upcoming events only
  if (upcoming === 'true' || upcoming === true) {
    query['event.startTime'] = { $gte: new Date() };
  }

  const [events, totalCount] = await Promise.all([
    Post.find(query)
      .populate('authorId', 'username profile.displayName profile.avatar')
      .select('content.title content.media event.startTime event.endTime location.placeName metrics')
      .sort({ 'event.startTime': 1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Post.countDocuments(query)
  ]);

  return {
    assignments: events,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get staff assigned to event
 */
export const getEventStaff = async (eventId, userId, user) => {
  const event = await validateEvent(eventId);

  // Check access: event author, staff member, or admin
  const isAuthor = event.authorId.toString() === userId.toString();
  const isStaff = isEventStaff(event, userId);
  
  if (!isAuthor && !isStaff && !isAdmin(user)) {
    throw new AppError('You do not have access to this event\'s staff list', 403);
  }

  // Populate staff details
  await event.populate('event.staff', 'username email profile.displayName profile.avatar');

  return {
    eventId: event._id,
    eventTitle: event.content.title,
    staffCount: event.event.staff?.length || 0,
    staff: event.event.staff || []
  };
};

/**
 * Get check-ins for assigned event (Staff view)
 */
export const getEventCheckIns = async (eventId, userId, user, options = {}) => {
  const event = await validateEvent(eventId);

  // Check access: event author, staff member, or admin
  const isAuthor = event.authorId.toString() === userId.toString();
  const isStaff = isEventStaff(event, userId);
  
  if (!isAuthor && !isStaff && !isAdmin(user)) {
    throw new AppError('You do not have access to this event\'s check-ins', 403);
  }

  const { page = 1, limit = MAX_POSTS_PER_PAGE, status } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { postId: eventId };
  if (status) {
    query.verificationStatus = status;
  }

  const [checkIns, totalCount] = await Promise.all([
    CheckIn.find(query)
      .populate('userId', 'username profile.displayName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    CheckIn.countDocuments(query)
  ]);

  return {
    eventId: event._id,
    eventTitle: event.content.title,
    checkIns,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get tickets for assigned event (Staff view)
 */
export const getStaffEventTickets = async (eventId, userId, user, options = {}) => {
  const event = await validateEvent(eventId);

  // Check access: event author, staff member, or admin
  const isAuthor = event.authorId.toString() === userId.toString();
  const isStaff = isEventStaff(event, userId);
  
  if (!isAuthor && !isStaff && !isAdmin(user)) {
    throw new AppError('You do not have access to this event\'s tickets', 403);
  }

  const { page = 1, limit = MAX_POSTS_PER_PAGE, status } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { eventId };
  if (status) {
    query.ticketStatus = status;
  }

  const [tickets, totalCount] = await Promise.all([
    Ticket.find(query)
      .populate('userId', 'username profile.displayName profile.avatar email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Ticket.countDocuments(query)
  ]);

  return {
    eventId: event._id,
    eventTitle: event.content.title,
    tickets,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

export default {
  assignStaff,
  removeStaff,
  getMyAssignments,
  getEventStaff,
  getEventCheckIns,
  getStaffEventTickets
};
