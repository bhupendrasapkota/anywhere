/**
 * Ticket Service
 * Business logic for event ticket management and payment
 */

import mongoose from 'mongoose';
import crypto from 'crypto';
import { Ticket, Post, User } from '../models/index.js';
import { AppError } from '../middleware/index.js';
import {
  POST_TYPE_EVENT,
  POST_STATUS_ACTIVE,
  TICKET_STATUS_ACTIVE,
  TICKET_STATUS_USED,
  TICKET_STATUS_CANCELLED,
  TICKET_STATUS_EXPIRED,
  PAYMENT_STATUS_PENDING,
  PAYMENT_STATUS_COMPLETED,
  PAYMENT_STATUS_REFUNDED,
  PAYMENT_GATEWAY_KHALTI,
  PAYMENT_GATEWAY_STRIPE,
  PAYMENT_GATEWAY_MANUAL,
  MAX_POSTS_PER_PAGE
} from '../constants/index.js';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate post is a ticketed event
 */
const validateEventForTicketing = async (eventId) => {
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

  if (!event.event?.ticketing?.enabled) {
    throw new AppError('This event does not have ticketing enabled', 400);
  }

  // Check if event has started
  if (event.event.startTime && event.event.startTime < new Date()) {
    throw new AppError('Event has already started', 400);
  }

  return event;
};

/**
 * Validate ticket exists and optionally check ownership
 */
const validateTicket = async (ticketId, userId = null, requireOwnership = false) => {
  if (!mongoose.Types.ObjectId.isValid(ticketId)) {
    throw new AppError('Invalid ticket ID', 400);
  }

  const ticket = await Ticket.findById(ticketId)
    .populate('userId', 'username profile.displayName profile.avatar')
    .populate('eventId', 'content.title event.startTime event.endTime authorId');

  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  if (requireOwnership && userId && ticket.userId._id.toString() !== userId.toString()) {
    throw new AppError('You do not own this ticket', 403);
  }

  return ticket;
};

/**
 * Generate unique ticket number
 */
const generateTicketNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TKT-${timestamp}-${random}`;
};

/**
 * Generate QR code data for ticket
 */
const generateQRData = (ticketId, ticketNumber, eventId) => {
  const payload = {
    ticketId: ticketId.toString(),
    ticketNumber,
    eventId: eventId.toString(),
    timestamp: Date.now()
  };
  // Create signed hash for verification
  const hash = crypto.createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .substring(0, 16);
  
  return JSON.stringify({ ...payload, hash });
};

// ============================================================================
// USER OPERATIONS
// ============================================================================

/**
 * Get user's tickets
 */
export const getMyTickets = async (userId, options = {}) => {
  const { page = 1, limit = MAX_POSTS_PER_PAGE, status } = options;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = { userId };
  if (status && [TICKET_STATUS_ACTIVE, TICKET_STATUS_USED, TICKET_STATUS_CANCELLED].includes(status)) {
    query.ticketStatus = status;
  }

  const [tickets, totalCount] = await Promise.all([
    Ticket.find(query)
      .populate('eventId', 'content.title content.media event.startTime event.endTime location.placeName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Ticket.countDocuments(query)
  ]);

  return {
    tickets,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / parseInt(limit))
    }
  };
};

/**
 * Get available tickets for event
 */
export const getAvailableTickets = async (eventId) => {
  const event = await validateEventForTicketing(eventId);

  const ticketing = event.event.ticketing;
  const soldCount = await Ticket.countDocuments({
    eventId,
    ticketStatus: { $in: [TICKET_STATUS_ACTIVE, TICKET_STATUS_USED] },
    'payment.status': PAYMENT_STATUS_COMPLETED
  });

  const available = ticketing.totalTickets ? ticketing.totalTickets - soldCount : null;

  return {
    eventId,
    eventTitle: event.content.title,
    ticketingEnabled: true,
    price: ticketing.price || 0,
    currency: ticketing.currency || 'NPR',
    totalTickets: ticketing.totalTickets || null,
    soldCount,
    availableCount: available,
    isSoldOut: available !== null && available <= 0,
    eventStartTime: event.event.startTime
  };
};

/**
 * Purchase ticket for event
 */
export const purchaseTicket = async (eventId, userId, purchaseData) => {
  const event = await validateEventForTicketing(eventId);
  const { paymentGateway = PAYMENT_GATEWAY_MANUAL, quantity = 1 } = purchaseData;

  // Validate payment gateway
  if (![PAYMENT_GATEWAY_KHALTI, PAYMENT_GATEWAY_STRIPE, PAYMENT_GATEWAY_MANUAL].includes(paymentGateway)) {
    throw new AppError('Invalid payment gateway', 400);
  }

  // Check availability
  const availability = await getAvailableTickets(eventId);
  if (availability.isSoldOut) {
    throw new AppError('This event is sold out', 400);
  }
  if (availability.availableCount !== null && availability.availableCount < quantity) {
    throw new AppError(`Only ${availability.availableCount} tickets available`, 400);
  }

  // Check if user already has active ticket
  const existingTicket = await Ticket.findOne({
    userId,
    eventId,
    ticketStatus: TICKET_STATUS_ACTIVE,
    'payment.status': PAYMENT_STATUS_COMPLETED
  });
  if (existingTicket) {
    throw new AppError('You already have a ticket for this event', 400);
  }

  // Generate ticket details
  const ticketNumber = generateTicketNumber();
  const ticketing = event.event.ticketing;
  const amount = ticketing.price || 0;
  const fees = Math.round(amount * 0.03); // 3% processing fee

  // Generate temporary QR code data (will update with actual ticket ID after creation)
  const tempQRData = JSON.stringify({
    ticketNumber,
    eventId: eventId.toString(),
    timestamp: Date.now()
  });

  // Create ticket with pending payment
  const ticket = await Ticket.create({
    userId,
    eventId,
    ticketNumber,
    qrCodeData: tempQRData,
    pricing: {
      amount,
      currency: ticketing.currency || 'NPR',
      fees
    },
    payment: {
      gateway: paymentGateway,
      status: amount === 0 ? PAYMENT_STATUS_COMPLETED : PAYMENT_STATUS_PENDING
    },
    ticketStatus: TICKET_STATUS_ACTIVE
  });

  // Generate final QR code with ticket ID
  ticket.qrCodeData = generateQRData(ticket._id, ticketNumber, eventId);
  
  // If free event, complete immediately
  if (amount === 0) {
    ticket.payment.paidAt = new Date();
    await ticket.save();
    
    // Update available tickets
    if (ticketing.availableTickets !== undefined) {
      await Post.updateOne(
        { _id: eventId },
        { $inc: { 'event.ticketing.availableTickets': -1 } }
      );
    }

    return {
      ticket,
      paymentRequired: false,
      message: 'Free ticket confirmed!'
    };
  }

  await ticket.save();

  // Return payment initiation data
  // In production, this would integrate with Khalti/Stripe APIs
  return {
    ticket,
    paymentRequired: true,
    paymentData: {
      gateway: paymentGateway,
      amount: amount + fees,
      currency: ticketing.currency || 'NPR',
      ticketId: ticket._id,
      transactionId: `TXN-${ticket._id}`,
      // Placeholder URLs - would be actual gateway URLs in production
      paymentUrl: paymentGateway === PAYMENT_GATEWAY_KHALTI 
        ? `https://khalti.com/pay?amount=${amount + fees}&ticket=${ticket._id}`
        : `https://checkout.stripe.com/pay?amount=${amount + fees}&ticket=${ticket._id}`,
      webhookUrl: `/api/tickets/payment/webhook`
    }
  };
};

/**
 * Get ticket by ID
 */
export const getTicketById = async (ticketId, userId, isStaff = false) => {
  const ticket = await validateTicket(ticketId);

  // Check access: owner, event author, or staff
  const isOwner = ticket.userId._id.toString() === userId.toString();
  const isEventAuthor = ticket.eventId.authorId?.toString() === userId.toString();

  if (!isOwner && !isEventAuthor && !isStaff) {
    throw new AppError('You do not have access to this ticket', 403);
  }

  return ticket;
};

/**
 * Verify and use ticket (staff scans QR)
 */
export const verifyTicket = async (ticketId, staffId, qrData = null) => {
  const ticket = await validateTicket(ticketId);

  // Validate QR data if provided
  if (qrData) {
    try {
      const parsed = JSON.parse(qrData);
      if (parsed.ticketId !== ticketId.toString()) {
        throw new AppError('QR code does not match ticket', 400);
      }
    } catch (e) {
      if (e instanceof AppError) throw e;
      throw new AppError('Invalid QR code data', 400);
    }
  }

  // Check ticket status
  if (ticket.ticketStatus === TICKET_STATUS_USED) {
    throw new AppError('Ticket has already been used', 400);
  }
  if (ticket.ticketStatus === TICKET_STATUS_CANCELLED) {
    throw new AppError('Ticket has been cancelled', 400);
  }

  // Check payment status
  if (ticket.payment.status !== PAYMENT_STATUS_COMPLETED) {
    throw new AppError('Payment not completed for this ticket', 400);
  }

  // Mark as used
  ticket.ticketStatus = TICKET_STATUS_USED;
  ticket.usedAt = new Date();
  ticket.usedBy = staffId;
  await ticket.save();

  // Increment check-in count on event
  await Post.updateOne(
    { _id: ticket.eventId._id },
    { $inc: { 'metrics.checkInCount': 1 } }
  );

  return {
    verified: true,
    ticket,
    message: 'Ticket verified and marked as used'
  };
};

/**
 * Transfer ticket to another user
 */
export const transferTicket = async (ticketId, currentUserId, transferData) => {
  const { toUserId, toUsername } = transferData;

  const ticket = await validateTicket(ticketId, currentUserId, true);

  // Cannot transfer used or cancelled tickets
  if (ticket.ticketStatus !== TICKET_STATUS_ACTIVE) {
    throw new AppError('Only active tickets can be transferred', 400);
  }

  // Find target user
  let targetUser;
  if (toUserId) {
    if (!mongoose.Types.ObjectId.isValid(toUserId)) {
      throw new AppError('Invalid user ID', 400);
    }
    targetUser = await User.findById(toUserId);
  } else if (toUsername) {
    targetUser = await User.findOne({ username: toUsername.toLowerCase() });
  } else {
    throw new AppError('Target user ID or username is required', 400);
  }

  if (!targetUser) {
    throw new AppError('Target user not found', 404);
  }

  if (targetUser._id.toString() === currentUserId.toString()) {
    throw new AppError('Cannot transfer ticket to yourself', 400);
  }

  // Check if target already has ticket for this event
  const existingTicket = await Ticket.findOne({
    userId: targetUser._id,
    eventId: ticket.eventId._id,
    ticketStatus: TICKET_STATUS_ACTIVE
  });
  if (existingTicket) {
    throw new AppError('Target user already has a ticket for this event', 400);
  }

  // Transfer ticket
  const previousOwner = ticket.userId;
  ticket.userId = targetUser._id;
  await ticket.save();

  // TODO: Send notifications to both users

  return {
    transferred: true,
    ticketId: ticket._id,
    ticketNumber: ticket.ticketNumber,
    previousOwner: previousOwner.username || previousOwner._id,
    newOwner: targetUser.username
  };
};

/**
 * Cancel ticket and request refund
 */
export const cancelTicket = async (ticketId, userId, cancellationData = {}) => {
  const { reason = 'User requested cancellation' } = cancellationData;

  const ticket = await validateTicket(ticketId, userId, true);

  // Cannot cancel used tickets
  if (ticket.ticketStatus === TICKET_STATUS_USED) {
    throw new AppError('Cannot cancel a ticket that has been used', 400);
  }
  if (ticket.ticketStatus === TICKET_STATUS_CANCELLED) {
    throw new AppError('Ticket is already cancelled', 400);
  }

  // Check cancellation window (e.g., at least 24 hours before event)
  const event = ticket.eventId;
  const eventStartTime = event.event?.startTime;
  
  if (eventStartTime) {
    const hoursUntilEvent = (new Date(eventStartTime) - new Date()) / (1000 * 60 * 60);
    if (hoursUntilEvent < 24) {
      throw new AppError('Tickets cannot be cancelled within 24 hours of the event', 400);
    }
  }

  // Cancel ticket
  ticket.ticketStatus = TICKET_STATUS_CANCELLED;
  ticket.cancelledAt = new Date();
  ticket.cancellationReason = reason;
  await ticket.save();

  // Process refund if payment was completed
  let refundStatus = null;
  if (ticket.payment.status === PAYMENT_STATUS_COMPLETED && ticket.pricing.amount > 0) {
    // TODO: Integrate with payment gateway for actual refund
    ticket.payment.status = PAYMENT_STATUS_REFUNDED;
    await ticket.save();
    refundStatus = 'Refund initiated';
  }

  // Update available tickets
  await Post.updateOne(
    { _id: ticket.eventId._id },
    { $inc: { 'event.ticketing.availableTickets': 1 } }
  );

  return {
    cancelled: true,
    ticketId: ticket._id,
    refundStatus,
    message: 'Ticket cancelled successfully'
  };
};

// ============================================================================
// MANAGER/ADMIN OPERATIONS
// ============================================================================

/**
 * Get all tickets for an event (Manager/Admin)
 */
export const getEventTickets = async (eventId, userId, options = {}) => {
  const event = await validateEventForTicketing(eventId);

  // Only event author or admin can access
  if (event.authorId.toString() !== userId.toString()) {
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
    eventId,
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

/**
 * Get ticket analytics for event
 */
export const getTicketAnalytics = async (eventId, userId) => {
  const event = await validateEventForTicketing(eventId);

  // Only event author can access
  if (event.authorId.toString() !== userId.toString()) {
    throw new AppError('You do not have access to this event\'s analytics', 403);
  }

  const ticketing = event.event.ticketing;

  // Aggregate ticket stats
  const stats = await Ticket.aggregate([
    { $match: { eventId: new mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: null,
        totalTickets: { $sum: 1 },
        activeTickets: {
          $sum: { $cond: [{ $eq: ['$ticketStatus', TICKET_STATUS_ACTIVE] }, 1, 0] }
        },
        usedTickets: {
          $sum: { $cond: [{ $eq: ['$ticketStatus', TICKET_STATUS_USED] }, 1, 0] }
        },
        cancelledTickets: {
          $sum: { $cond: [{ $eq: ['$ticketStatus', TICKET_STATUS_CANCELLED] }, 1, 0] }
        },
        totalRevenue: {
          $sum: {
            $cond: [
              { $eq: ['$payment.status', PAYMENT_STATUS_COMPLETED] },
              '$pricing.amount',
              0
            ]
          }
        },
        totalFees: {
          $sum: {
            $cond: [
              { $eq: ['$payment.status', PAYMENT_STATUS_COMPLETED] },
              '$pricing.fees',
              0
            ]
          }
        }
      }
    }
  ]);

  const data = stats[0] || {
    totalTickets: 0,
    activeTickets: 0,
    usedTickets: 0,
    cancelledTickets: 0,
    totalRevenue: 0,
    totalFees: 0
  };

  return {
    eventId,
    eventTitle: event.content.title,
    ticketCapacity: ticketing.totalTickets || null,
    ticketPrice: ticketing.price || 0,
    currency: ticketing.currency || 'NPR',
    ...data,
    checkInRate: data.totalTickets > 0 
      ? Math.round((data.usedTickets / data.totalTickets) * 100) 
      : 0,
    soldPercentage: ticketing.totalTickets 
      ? Math.round(((data.activeTickets + data.usedTickets) / ticketing.totalTickets) * 100)
      : null
  };
};

// ============================================================================
// PAYMENT WEBHOOK
// ============================================================================

/**
 * Handle payment gateway webhook
 */
export const handlePaymentWebhook = async (gateway, webhookData) => {
  // Validate gateway
  if (![PAYMENT_GATEWAY_KHALTI, PAYMENT_GATEWAY_STRIPE].includes(gateway)) {
    throw new AppError('Invalid payment gateway', 400);
  }

  // Extract ticket ID and transaction ID based on gateway
  let ticketId, transactionId, status;

  if (gateway === PAYMENT_GATEWAY_KHALTI) {
    // Khalti webhook format
    ticketId = webhookData.product_identity || webhookData.ticketId;
    transactionId = webhookData.idx || webhookData.transactionId;
    status = webhookData.state === 'Complete' ? PAYMENT_STATUS_COMPLETED : PAYMENT_STATUS_PENDING;
  } else {
    // Stripe webhook format
    ticketId = webhookData.metadata?.ticketId;
    transactionId = webhookData.id || webhookData.payment_intent;
    status = webhookData.status === 'succeeded' ? PAYMENT_STATUS_COMPLETED : PAYMENT_STATUS_PENDING;
  }

  if (!ticketId) {
    throw new AppError('Ticket ID not found in webhook data', 400);
  }

  // Validate ticketId is valid ObjectId
  if (!mongoose.Types.ObjectId.isValid(ticketId)) {
    throw new AppError('Invalid ticket ID in webhook data', 400);
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new AppError('Ticket not found', 404);
  }

  // Update payment status
  ticket.payment.transactionId = transactionId;
  ticket.payment.status = status;

  if (status === PAYMENT_STATUS_COMPLETED) {
    ticket.payment.paidAt = new Date();
    
    // Update available tickets on event
    await Post.updateOne(
      { _id: ticket.eventId },
      { $inc: { 'event.ticketing.availableTickets': -1 } }
    );
  }

  await ticket.save();

  return {
    success: true,
    ticketId: ticket._id,
    status: ticket.payment.status
  };
};

// ============================================================================
// SCHEDULED JOB FUNCTIONS
// ============================================================================

/**
 * Expire tickets for events that have ended
 * This should be called by a scheduled job (cron)
 */
export const expireTicketsForEndedEvents = async () => {
  try {
    // Find all events that have ended
    const endedEvents = await Post.find({
      postType: POST_TYPE_EVENT,
      'event.endTime': { $lt: new Date() }
    }).select('_id event.endTime');

    if (endedEvents.length === 0) {
      return { processed: 0, message: 'No ended events found' };
    }

    const eventIds = endedEvents.map(e => e._id);

    // Update all active tickets for these events to expired
    const result = await Ticket.updateMany(
      {
        eventId: { $in: eventIds },
        ticketStatus: TICKET_STATUS_ACTIVE // Only expire active tickets (not used/cancelled)
      },
      {
        $set: { ticketStatus: TICKET_STATUS_EXPIRED }
      }
    );

    console.log(`[Ticket Expiration] Expired ${result.modifiedCount} tickets for ${eventIds.length} ended events`);

    return {
      processed: result.modifiedCount,
      eventsChecked: eventIds.length,
      message: `Expired ${result.modifiedCount} tickets for ended events`
    };
  } catch (error) {
    console.error('[Ticket Expiration] Error:', error);
    throw error;
  }
};

export default {
  getMyTickets,
  getAvailableTickets,
  purchaseTicket,
  getTicketById,
  verifyTicket,
  transferTicket,
  cancelTicket,
  getEventTickets,
  getTicketAnalytics,
  handlePaymentWebhook,
  expireTicketsForEndedEvents
};
