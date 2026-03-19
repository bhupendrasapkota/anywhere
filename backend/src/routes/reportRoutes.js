import express from "express";
import { authenticate, requireReportHandler, uploadReportEvidence } from "../middleware/index.js";
import { reportController } from "../controllers/index.js";

const router = express.Router();

// Apply authentication to all routes
router.use(authenticate);

/**
 * @route   GET /api/reports/pending
 * @desc    Get pending reports (Admin only)
 * @access  Private (Admin)
 */
router.get(
  "/pending",
  requireReportHandler,
  reportController.getPendingReports
);

/**
 * @route   GET /api/reports/stats
 * @desc    Get report statistics (Admin only)
 * @access  Private (Admin)
 */
router.get("/stats", requireReportHandler, reportController.getReportStats);

/**
 * @route   GET /api/reports/me/submitted
 * @desc    Get user's submitted reports
 * @access  Private
 */
router.get("/me/submitted", reportController.getMyReports);

/**
 * @route   POST /api/reports
 * @desc    Submit a report
 * @access  Private
 */
router.post("/", uploadReportEvidence, reportController.createReport);

/**
 * @route   GET /api/reports
 * @desc    Get all reports (Admin only)
 * @access  Private (Admin)
 */
router.get("/", requireReportHandler, reportController.getAllReports);

/**
 * @route   GET /api/reports/:reportId
 * @desc    Get report details (Admin only)
 * @access  Private (Admin)
 */
router.get("/:reportId", requireReportHandler, reportController.getReportById);

/**
 * @route   PUT /api/reports/:reportId/resolve
 * @desc    Resolve report (Admin only)
 * @access  Private (Admin)
 */
router.put(
  "/:reportId/resolve",
  requireReportHandler,
  reportController.resolveReport
);

/**
 * @route   PUT /api/reports/:reportId/dismiss
 * @desc    Dismiss report (Admin only)
 * @access  Private (Admin)
 */
router.put(
  "/:reportId/dismiss",
  requireReportHandler,
  reportController.dismissReport
);

export default router;
