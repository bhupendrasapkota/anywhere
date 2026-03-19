/**
 * Staff Controller
 * Handles staff-specific operations and event management
 */

import { asyncHandler } from '../middleware/index.js';
import * as staffService from '../services/index.js';

/**
 * @desc    Assign staff to event (Manager/Admin)
 * @route   POST /api/staff/events/:eventId/assign
 * @access  Private (Manager/Admin)
 */
export const assignStaff = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { userId, userIds } = req.body;

  const result = await staffService.assignStaff(eventId, req.user._id, req.user, {
    userId,
    userIds
  });

  res.status(201).json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Remove staff from event (Manager/Admin)
 * @route   DELETE /api/staff/events/:eventId/remove/:userId
 * @access  Private (Manager/Admin)
 */
export const removeStaff = asyncHandler(async (req, res) => {
  const { eventId, userId } = req.params;

  const result = await staffService.removeStaff(eventId, userId, req.user._id, req.user);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Get staff member's assigned events
 * @route   GET /api/staff/me/assignments
 * @access  Private (Staff)
 */
export const getMyAssignments = asyncHandler(async (req, res) => {
  const { page, limit, upcoming } = req.query;

  const result = await staffService.getMyAssignments(req.user._id, {
    page,
    limit,
    upcoming
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get staff assigned to event
 * @route   GET /api/staff/events/:eventId
 * @access  Private (Manager/Staff/Admin)
 */
export const getEventStaff = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const result = await staffService.getEventStaff(eventId, req.user._id, req.user);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get check-ins for assigned event (Staff)
 * @route   GET /api/staff/events/:eventId/checkins
 * @access  Private (Staff/Manager/Admin)
 */
export const getEventCheckIns = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { page, limit, status } = req.query;

  const result = await staffService.getEventCheckIns(eventId, req.user._id, req.user, {
    page,
    limit,
    status
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get tickets for assigned event (Staff)
 * @route   GET /api/staff/events/:eventId/tickets
 * @access  Private (Staff/Manager/Admin)
 */
export const getStaffEventTickets = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { page, limit, status } = req.query;

  const result = await staffService.getStaffEventTickets(eventId, req.user._id, req.user, {
    page,
    limit,
    status
  });

  res.json({
    success: true,
    data: result
  });
});
