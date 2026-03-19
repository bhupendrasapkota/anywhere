/**
 * Ticket Controller
 * Handles event ticket management and payment
 */

import { asyncHandler } from '../middleware/index.js';
import * as ticketService from '../services/index.js';
import { isAdmin, isStaff, isManager } from '../utils/roleHelpers.js';

/**
 * @desc    Get user's tickets
 * @route   GET /api/tickets/me
 * @access  Private
 */
export const getMyTickets = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;

  const result = await ticketService.getMyTickets(req.user._id, {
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
 * @desc    Handle payment gateway webhooks
 * @route   POST /api/tickets/payment/webhook
 * @access  Public (Webhook)
 */
export const handlePaymentWebhook = asyncHandler(async (req, res) => {
  // Determine gateway from headers or body
  const gateway = req.headers['x-khalti-signature'] ? 'khalti' : 
                  req.headers['stripe-signature'] ? 'stripe' : 
                  req.body.gateway;

  const result = await ticketService.handlePaymentWebhook(gateway, req.body);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get tickets for event (Manager/Admin)
 * @route   GET /api/tickets/event/:eventId
 * @access  Private (Manager/Admin)
 */
export const getEventTickets = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { page, limit, status } = req.query;

  const result = await ticketService.getEventTickets(eventId, req.user._id, {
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
 * @desc    Get ticket sales analytics
 * @route   GET /api/tickets/event/:eventId/analytics
 * @access  Private (Manager/Admin)
 */
export const getTicketAnalytics = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const result = await ticketService.getTicketAnalytics(eventId, req.user._id);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Check available ticket count and pricing
 * @route   GET /api/tickets/event/:eventId/available
 * @access  Public
 */
export const getAvailableTickets = asyncHandler(async (req, res) => {
  const { eventId } = req.params;

  const result = await ticketService.getAvailableTickets(eventId);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Purchase ticket for event
 * @route   POST /api/tickets/:eventId/purchase
 * @access  Private
 */
export const purchaseTicket = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const { paymentGateway, quantity } = req.body;

  const result = await ticketService.purchaseTicket(eventId, req.user._id, {
    paymentGateway,
    quantity
  });

  res.status(201).json({
    success: true,
    message: result.paymentRequired ? 'Ticket created, awaiting payment' : 'Ticket confirmed',
    data: result
  });
});

/**
 * @desc    Get ticket details
 * @route   GET /api/tickets/:ticketId
 * @access  Private (Owner/Staff/Admin)
 */
export const getTicketById = asyncHandler(async (req, res) => {
  const { ticketId } = req.params;
  const userIsStaff = isAdmin(req.user) || isStaff(req.user) || isManager(req.user);

  const ticket = await ticketService.getTicketById(ticketId, req.user._id, userIsStaff);

  res.json({
    success: true,
    data: { ticket }
  });
});

/**
 * @desc    Verify and scan ticket
 * @route   POST /api/tickets/:ticketId/verify
 * @access  Private (Staff/Manager/Admin)
 */
export const verifyTicket = asyncHandler(async (req, res) => {
  const { ticketId } = req.params;
  const { qrData } = req.body;

  const result = await ticketService.verifyTicket(ticketId, req.user._id, qrData);

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});

/**
 * @desc    Transfer ticket to another user
 * @route   POST /api/tickets/:ticketId/transfer
 * @access  Private (Owner)
 */
export const transferTicket = asyncHandler(async (req, res) => {
  const { ticketId } = req.params;
  const { toUserId, toUsername } = req.body;

  const result = await ticketService.transferTicket(ticketId, req.user._id, {
    toUserId,
    toUsername
  });

  res.json({
    success: true,
    message: 'Ticket transferred successfully',
    data: result
  });
});

/**
 * @desc    Cancel ticket and request refund
 * @route   PUT /api/tickets/:ticketId/cancel
 * @access  Private (Owner)
 */
export const cancelTicket = asyncHandler(async (req, res) => {
  const { ticketId } = req.params;
  const { reason } = req.body;

  const result = await ticketService.cancelTicket(ticketId, req.user._id, { reason });

  res.json({
    success: true,
    message: result.message,
    data: result
  });
});
