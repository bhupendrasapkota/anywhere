import express from "express";
import { authenticate } from "../middleware/index.js";
import { staffController } from "../controllers/index.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/staff/me/assignments
 * @desc    Get staff member's assigned events
 * @access  Private (Staff)
 */
router.get("/me/assignments", staffController.getMyAssignments);

/**
 * @route   POST /api/staff/events/:eventId/assign
 * @desc    Assign staff to event (Manager/Admin)
 * @access  Private (Manager/Admin - validated in service)
 */
router.post("/events/:eventId/assign", staffController.assignStaff);

/**
 * @route   DELETE /api/staff/events/:eventId/remove/:userId
 * @desc    Remove staff from event (Manager/Admin)
 * @access  Private (Manager/Admin - validated in service)
 */
router.delete("/events/:eventId/remove/:userId", staffController.removeStaff);

/**
 * @route   GET /api/staff/events/:eventId
 * @desc    Get staff assigned to event
 * @access  Private (Manager/Staff/Admin)
 */
router.get("/events/:eventId", staffController.getEventStaff);

/**
 * @route   GET /api/staff/events/:eventId/checkins
 * @desc    Get check-ins for assigned event (Staff)
 * @access  Private (Staff/Manager/Admin)
 */
router.get("/events/:eventId/checkins", staffController.getEventCheckIns);

/**
 * @route   GET /api/staff/events/:eventId/tickets
 * @desc    Get tickets for assigned event (Staff)
 * @access  Private (Staff/Manager/Admin)
 */
router.get("/events/:eventId/tickets", staffController.getStaffEventTickets);

export default router;
