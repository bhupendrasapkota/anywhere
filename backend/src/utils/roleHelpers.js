import {
  ROLE_USER,
  ROLE_MANAGER,
  ROLE_STAFF,
  ROLE_ADMIN,
  ADMIN_ROLES,
  STAFF_ROLES,
  MANAGER_ROLES,
  PRIVILEGED_ROLES
} from '../constants/index.js';

/**
 * Role Helpers - Authorization and Permission Utilities
 */

// ============================================================================
// ROLE CHECKS
// ============================================================================

/**
 * Check if user is admin
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  return user?.role && ADMIN_ROLES.includes(user.role);
};

/**
 * Check if user is staff (staff or admin)
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const isStaff = (user) => {
  return user?.role && STAFF_ROLES.includes(user.role);
};

/**
 * Check if user is manager (manager or admin)
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const isManager = (user) => {
  return user?.role && MANAGER_ROLES.includes(user.role);
};

/**
 * Check if user has privileged role (manager, staff, or admin)
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const isPrivileged = (user) => {
  return user?.role && PRIVILEGED_ROLES.includes(user.role);
};

/**
 * Check if user is regular user (no elevated permissions)
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const isRegularUser = (user) => {
  return user?.role === ROLE_USER;
};

// ============================================================================
// EVENT-SPECIFIC CHECKS
// ============================================================================

/**
 * Check if user is assigned as staff to event
 * @param {Object} user - User object with _id property
 * @param {Object} post - Post object with event.staff array
 * @returns {boolean}
 */
export const isAssignedToEvent = (user, post) => {
  if (!user?._id || !post?.event?.staff?.length) return false;
  const userId = user._id.toString();
  return post.event.staff.some(staffId => staffId.toString() === userId);
};

/**
 * Check if user is author of post/event
 * @param {Object} user - User object with _id property
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const isAuthor = (user, post) => {
  if (!user?._id || !post?.authorId) return false;
  return post.authorId.toString() === user._id.toString();
};

/**
 * Check if user owns or is admin
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const ownsOrIsAdmin = (user, post) => {
  return isAuthor(user, post) || isAdmin(user);
};

// ============================================================================
// PERMISSION CHECKS - EVENT MANAGEMENT
// ============================================================================

/**
 * Check if user can create paid events
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canCreatePaidEvents = (user) => {
  return isManager(user);
};

/**
 * Check if user can manage event (edit/delete)
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const canManageEvent = (user, post) => {
  return ownsOrIsAdmin(user, post);
};

/**
 * Check if user can assign staff to event
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const canAssignStaff = (user, post) => {
  return isManager(user) && ownsOrIsAdmin(user, post);
};

/**
 * Check if user can remove staff from event
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const canRemoveStaff = (user, post) => {
  return canAssignStaff(user, post);
};

// ============================================================================
// PERMISSION CHECKS - OPERATIONS
// ============================================================================

/**
 * Check if user can scan tickets for event
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with event.staff array
 * @returns {boolean}
 */
export const canScanTickets = (user, post) => {
  if (isAdmin(user)) return true;
  if (isAuthor(user, post)) return true;
  return isStaff(user) && isAssignedToEvent(user, post);
};

/**
 * Check if user can verify check-ins for event
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with event.staff array
 * @returns {boolean}
 */
export const canVerifyCheckIns = (user, post) => {
  if (isAdmin(user)) return true;
  if (isAuthor(user, post)) return true;
  return isStaff(user) && isAssignedToEvent(user, post);
};

/**
 * Check if user can moderate event chat/content
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with event.staff array
 * @returns {boolean}
 */
export const canModerateEvent = (user, post) => {
  if (isAdmin(user)) return true;
  if (isAuthor(user, post)) return true;
  return isStaff(user) && isAssignedToEvent(user, post);
};

/**
 * Check if user can view event analytics
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const canViewEventAnalytics = (user, post) => {
  return ownsOrIsAdmin(user, post);
};

/**
 * Check if user can export attendee list
 * @param {Object} user - User object with _id and role properties
 * @param {Object} post - Post object with authorId property
 * @returns {boolean}
 */
export const canExportAttendees = (user, post) => {
  return isManager(user) && ownsOrIsAdmin(user, post);
};

// ============================================================================
// PERMISSION CHECKS - MODERATION
// ============================================================================

/**
 * Check if user can handle reports
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canHandleReports = (user) => {
  return isAdmin(user);
};

/**
 * Check if user can suspend other users
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canSuspendUsers = (user) => {
  return isAdmin(user);
};

/**
 * Check if user can ban other users
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canBanUsers = (user) => {
  return isAdmin(user);
};

/**
 * Check if user can delete any content
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canDeleteAnyContent = (user) => {
  return isAdmin(user);
};

// ============================================================================
// PERMISSION CHECKS - SYSTEM
// ============================================================================

/**
 * Check if user can view system analytics
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canViewSystemAnalytics = (user) => {
  return isAdmin(user);
};

/**
 * Check if user can manage platform settings
 * @param {Object} user - User object with role property
 * @returns {boolean}
 */
export const canManageSettings = (user) => {
  return isAdmin(user);
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get human-readable role name
 * @param {string} role - Role constant
 * @returns {string}
 */
export const getRoleName = (role) => {
  const roleMap = {
    [ROLE_USER]: 'User',
    [ROLE_MANAGER]: 'Manager',
    [ROLE_STAFF]: 'Staff',
    [ROLE_ADMIN]: 'Admin'
  };
  return roleMap[role] || 'Unknown';
};

/**
 * Get role hierarchy level (higher = more permissions)
 * @param {string} role - Role constant
 * @returns {number}
 */
export const getRoleLevel = (role) => {
  const levels = {
    [ROLE_USER]: 1,
    [ROLE_MANAGER]: 2,
    [ROLE_STAFF]: 3,
    [ROLE_ADMIN]: 4
  };
  return levels[role] || 0;
};

/**
 * Compare if user1 has higher or equal role level than user2
 * @param {Object} user1 - First user object with role property
 * @param {Object} user2 - Second user object with role property
 * @returns {boolean}
 */
export const hasHigherOrEqualRole = (user1, user2) => {
  return getRoleLevel(user1?.role) >= getRoleLevel(user2?.role);
};

/**
 * Get complete permissions object for role
 * @param {string} role - Role constant
 * @returns {Object}
 */
export const getRolePermissions = (role) => {
  const base = {
    createPosts: true,
    createMoments: true,
    purchaseTickets: true,
    checkIn: true,
    joinChats: true,
    sendMessages: true,
    interactWithPosts: true,
    reportContent: true,
    updateProfile: true
  };

  const manager = {
    ...base,
    createPaidEvents: true,
    assignStaff: true,
    removeStaff: true,
    viewEventAnalytics: true,
    exportAttendees: true
  };

  const staff = {
    ...base,
    scanTickets: true,
    verifyCheckIns: true,
    moderateAssignedEvents: true,
    viewAssignedEventDetails: true
  };

  const admin = {
    ...base,
    ...manager,
    ...staff,
    handleReports: true,
    suspendUsers: true,
    banUsers: true,
    deleteAnyContent: true,
    viewSystemAnalytics: true,
    manageSettings: true,
    scanAllTickets: true,
    moderateAllContent: true
  };

  switch (role) {
    case ROLE_ADMIN:
      return admin;
    case ROLE_MANAGER:
      return manager;
    case ROLE_STAFF:
      return staff;
    case ROLE_USER:
    default:
      return base;
  }
};

/**
 * Check if user has specific permission
 * @param {Object} user - User object with role property
 * @param {string} permission - Permission key to check
 * @returns {boolean}
 */
export const hasPermission = (user, permission) => {
  if (!user?.role) return false;
  const permissions = getRolePermissions(user.role);
  return permissions[permission] === true;
};

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  // Role checks
  isAdmin,
  isStaff,
  isManager,
  isPrivileged,
  isRegularUser,
  
  // Event-specific checks
  isAssignedToEvent,
  isAuthor,
  ownsOrIsAdmin,
  
  // Event management permissions
  canCreatePaidEvents,
  canManageEvent,
  canAssignStaff,
  canRemoveStaff,
  
  // Operation permissions
  canScanTickets,
  canVerifyCheckIns,
  canModerateEvent,
  canViewEventAnalytics,
  canExportAttendees,
  
  // Moderation permissions
  canHandleReports,
  canSuspendUsers,
  canBanUsers,
  canDeleteAnyContent,
  
  // System permissions
  canViewSystemAnalytics,
  canManageSettings,
  
  // Utilities
  getRoleName,
  getRoleLevel,
  hasHigherOrEqualRole,
  getRolePermissions,
  hasPermission
};
