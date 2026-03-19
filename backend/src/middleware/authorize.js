import {
  isAdmin,
  isStaff,
  isManager,
  isPrivileged,
  canCreatePaidEvents,
  canManageEvent,
  canAssignStaff,
  canScanTickets,
  canVerifyCheckIns,
  canModerateEvent,
  canViewEventAnalytics,
  canHandleReports,
  canSuspendUsers,
  canBanUsers,
  canDeleteAnyContent,
  canViewSystemAnalytics,
  ownsOrIsAdmin,
  isAuthor
} from '../utils/roleHelpers.js';

/**
 * Authorization Middleware - Role-based access control
 */

/**
 * Require Admin Role
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!isAdmin(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }

  next();
};

/**
 * Require Staff Role (Staff or Admin)
 */
export const requireStaff = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!isStaff(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Staff privileges required.'
    });
  }

  next();
};

/**
 * Require Manager Role (Manager or Admin)
 */
export const requireManager = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!isManager(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Manager privileges required.'
    });
  }

  next();
};

/**
 * Require Privileged Role (Manager, Staff, or Admin)
 */
export const requirePrivileged = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!isPrivileged(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Elevated privileges required.'
    });
  }

  next();
};

/**
 * Check if user can create paid events
 */
export const requirePaidEventCreator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canCreatePaidEvents(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only managers can create paid events.'
    });
  }

  next();
};

/**
 * Check if user can manage event (requires post in req)
 * Use after loading post in controller
 */
export const requireEventManager = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Post data not loaded.'
    });
  }

  if (!canManageEvent(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only event owner or admin can manage this event.'
    });
  }

  next();
};

/**
 * Check if user can assign staff to event
 */
export const requireStaffAssigner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Post data not loaded.'
    });
  }

  if (!canAssignStaff(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only event owner/manager can assign staff.'
    });
  }

  next();
};

/**
 * Check if user can scan tickets
 */
export const requireTicketScanner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Event data not loaded.'
    });
  }

  if (!canScanTickets(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You are not authorized to scan tickets for this event.'
    });
  }

  next();
};

/**
 * Check if user can verify check-ins
 */
export const requireCheckInVerifier = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Event data not loaded.'
    });
  }

  if (!canVerifyCheckIns(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You are not authorized to verify check-ins for this event.'
    });
  }

  next();
};

/**
 * Check if user can moderate event
 */
export const requireEventModerator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Event data not loaded.'
    });
  }

  if (!canModerateEvent(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You are not authorized to moderate this event.'
    });
  }

  next();
};

/**
 * Check if user can view event analytics
 */
export const requireAnalyticsViewer = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Event data not loaded.'
    });
  }

  if (!canViewEventAnalytics(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only event owner or admin can view analytics.'
    });
  }

  next();
};

/**
 * Check if user can handle reports
 */
export const requireReportHandler = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canHandleReports(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required to handle reports.'
    });
  }

  next();
};

/**
 * Check if user can suspend other users
 */
export const requireUserSuspender = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canSuspendUsers(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required to suspend users.'
    });
  }

  next();
};

/**
 * Check if user can ban other users
 */
export const requireUserBanner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canBanUsers(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required to ban users.'
    });
  }

  next();
};

/**
 * Check if user can delete any content
 */
export const requireContentDeleter = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canDeleteAnyContent(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required to delete content.'
    });
  }

  next();
};

/**
 * Check if user can view system analytics
 */
export const requireSystemAnalyticsViewer = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!canViewSystemAnalytics(req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required to view system analytics.'
    });
  }

  next();
};

/**
 * Check if user owns resource or is admin
 */
export const requireOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Resource data not loaded.'
    });
  }

  if (!ownsOrIsAdmin(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only resource owner or admin can perform this action.'
    });
  }

  next();
};

/**
 * Check if user is the author
 */
export const requireAuthor = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.post) {
    return res.status(400).json({
      success: false,
      message: 'Resource data not loaded.'
    });
  }

  if (!isAuthor(req.user, req.post)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only the author can perform this action.'
    });
  }

  next();
};

/**
 * Check if user owns ticket or is staff
 */
export const requireTicketOwnerOrStaff = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.ticket) {
    return res.status(400).json({
      success: false,
      message: 'Ticket data not loaded.'
    });
  }

  const isOwner = req.ticket.userId.toString() === req.user._id.toString();
  const hasStaffAccess = isStaff(req.user);

  if (!isOwner && !hasStaffAccess) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only ticket owner or staff can access this ticket.'
    });
  }

  next();
};

/**
 * Check if user is message sender or moderator
 */
export const requireMessageSenderOrModerator = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }

  if (!req.message) {
    return res.status(400).json({
      success: false,
      message: 'Message data not loaded.'
    });
  }

  const isSender = req.message.senderId.toString() === req.user._id.toString();
  const isModerator = isStaff(req.user);

  if (!isSender && !isModerator) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only message sender or moderator can perform this action.'
    });
  }

  next();
};

export default {
  requireAdmin,
  requireStaff,
  requireManager,
  requirePrivileged,
  requirePaidEventCreator,
  requireEventManager,
  requireStaffAssigner,
  requireTicketScanner,
  requireCheckInVerifier,
  requireEventModerator,
  requireAnalyticsViewer,
  requireReportHandler,
  requireUserSuspender,
  requireUserBanner,
  requireContentDeleter,
  requireSystemAnalyticsViewer,
  requireOwnerOrAdmin,
  requireAuthor,
  requireTicketOwnerOrStaff,
  requireMessageSenderOrModerator
};
