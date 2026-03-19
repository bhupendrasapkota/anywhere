import express from "express";
import { authenticate } from "../middleware/index.js";
import { ticketController } from "../controllers/index.js";

const router = express.Router();

// Apply authentication to all routes except webhook
router.use((req, res, next) => {
  if (req.path === "/payment/webhook") {
    return next();
  }
  return authenticate(req, res, next);
});

/**
 * @route   GET /api/tickets/me
 * @desc    Get user's tickets
 * @access  Private
 */
router.get("/me", ticketController.getMyTickets);

/**
 * @route   POST /api/tickets/payment/webhook
 * @desc    Handle payment gateway webhooks (Khalti/Stripe)
 * @access  Public (Webhook)
 */
router.post("/payment/webhook", ticketController.handlePaymentWebhook);

/**
 * @route   GET /api/tickets/event/:eventId
 * @desc    Get tickets for event (Manager/Admin)
 * @access  Private (Manager/Admin)
 */
router.get("/event/:eventId", ticketController.getEventTickets);

/**
 * @route   GET /api/tickets/event/:eventId/analytics
 * @desc    Get ticket sales analytics (Manager/Admin)
 * @access  Private (Manager/Admin)
 */
router.get("/event/:eventId/analytics", ticketController.getTicketAnalytics);

/**
 * @route   GET /api/tickets/event/:eventId/available
 * @desc    Check available ticket count and pricing
 * @access  Private
 */
router.get("/event/:eventId/available", ticketController.getAvailableTickets);

/**
 * @route   POST /api/tickets/:eventId/purchase
 * @desc    Purchase ticket for event
 * @access  Private
 */
router.post("/:eventId/purchase", ticketController.purchaseTicket);

/**
 * @route   GET /api/tickets/:ticketId
 * @desc    Get ticket details
 * @access  Private (Owner/Staff/Admin)
 */
router.get("/:ticketId", ticketController.getTicketById);

/**
 * @route   POST /api/tickets/:ticketId/verify
 * @desc    Verify and scan ticket (Staff/Manager/Admin)
 * @access  Private (Staff/Manager/Admin - validated in service)
 */
router.post("/:ticketId/verify", ticketController.verifyTicket);

/**
 * @route   POST /api/tickets/:ticketId/transfer
 * @desc    Transfer ticket to another user
 * @access  Private (Owner)
 */
router.post("/:ticketId/transfer", ticketController.transferTicket);

/**
 * @route   PUT /api/tickets/:ticketId/cancel
 * @desc    Cancel ticket and request refund
 * @access  Private (Owner)
 */
router.put("/:ticketId/cancel", ticketController.cancelTicket);

export default router;
