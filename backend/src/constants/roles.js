// User role constants
export const ROLE_USER = 'user';
export const ROLE_MANAGER = 'manager';
export const ROLE_STAFF = 'staff';
export const ROLE_ADMIN = 'admin';

// Array of all roles
export const ALL_ROLES = [ROLE_USER, ROLE_MANAGER, ROLE_STAFF, ROLE_ADMIN];

// Role hierarchy for permission checks
export const ADMIN_ROLES = [ROLE_ADMIN];
export const STAFF_ROLES = [ROLE_STAFF, ROLE_ADMIN];
export const MANAGER_ROLES = [ROLE_MANAGER, ROLE_ADMIN];
export const PRIVILEGED_ROLES = [ROLE_MANAGER, ROLE_STAFF, ROLE_ADMIN];