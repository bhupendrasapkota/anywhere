/**
 * Report Controller
 * Handles content and user reporting
 */

import { asyncHandler, AppError } from '../middleware/index.js';
import * as reportService from '../services/index.js';

/**
 * @desc    Get pending reports (Admin only)
 * @route   GET /api/reports/pending
 * @access  Private (Admin)
 */
export const getPendingReports = asyncHandler(async (req, res) => {
  const { page, limit, targetType, reason, priority } = req.query;

  const result = await reportService.getPendingReports({
    page,
    limit,
    targetType,
    reason,
    priority
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get report statistics (Admin only)
 * @route   GET /api/reports/stats
 * @access  Private (Admin)
 */
export const getReportStats = asyncHandler(async (req, res) => {
  const stats = await reportService.getReportStats();

  res.json({
    success: true,
    data: { stats }
  });
});

/**
 * @desc    Get user's submitted reports
 * @route   GET /api/reports/me/submitted
 * @access  Private
 */
export const getMyReports = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;

  const result = await reportService.getMyReports(req.user._id, { page, limit });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Submit a report
 * @route   POST /api/reports
 * @access  Private
 */
export const createReport = asyncHandler(async (req, res) => {
  const report = await reportService.createReport(
    req.user._id,
    req.body,
    req.files || []
  );

  res.status(201).json({
    success: true,
    message: 'Report submitted successfully',
    data: { report }
  });
});

/**
 * @desc    Get all reports (Admin only)
 * @route   GET /api/reports
 * @access  Private (Admin)
 */
export const getAllReports = asyncHandler(async (req, res) => {
  const { status, targetType, reason, priority, page, limit, sortBy, sortOrder } = req.query;

  const result = await reportService.getAllReports({
    status,
    targetType,
    reason,
    priority,
    page,
    limit,
    sortBy,
    sortOrder
  });

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Get report details (Admin only)
 * @route   GET /api/reports/:reportId
 * @access  Private (Admin)
 */
export const getReportById = asyncHandler(async (req, res) => {
  const { reportId } = req.params;

  const report = await reportService.getReportById(reportId);

  res.json({
    success: true,
    data: { report }
  });
});

/**
 * @desc    Resolve report (Admin only)
 * @route   PUT /api/reports/:reportId/resolve
 * @access  Private (Admin)
 */
export const resolveReport = asyncHandler(async (req, res) => {
  const { reportId } = req.params;
  const { action, notes } = req.body;

  if (!action) {
    throw new AppError('Action is required', 400);
  }

  const report = await reportService.resolveReport(reportId, req.user._id, {
    action,
    notes
  });

  res.json({
    success: true,
    message: 'Report resolved successfully',
    data: { report }
  });
});

/**
 * @desc    Dismiss report (Admin only)
 * @route   PUT /api/reports/:reportId/dismiss
 * @access  Private (Admin)
 */
export const dismissReport = asyncHandler(async (req, res) => {
  const { reportId } = req.params;
  const { notes } = req.body;

  const report = await reportService.dismissReport(reportId, req.user._id, notes);

  res.json({
    success: true,
    message: 'Report dismissed successfully',
    data: { report }
  });
});
