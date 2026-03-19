// Account status constants
export const ACCOUNT_STATUS_ACTIVE = 'active';
export const ACCOUNT_STATUS_SUSPENDED = 'suspended';
export const ACCOUNT_STATUS_BANNED = 'banned';
export const ACCOUNT_STATUS_DELETED = 'deleted';

export const ALL_ACCOUNT_STATUSES = [
  ACCOUNT_STATUS_ACTIVE,
  ACCOUNT_STATUS_SUSPENDED,
  ACCOUNT_STATUS_BANNED,
  ACCOUNT_STATUS_DELETED
];

// Post status constants
export const POST_STATUS_ACTIVE = 'active';
export const POST_STATUS_EXPIRED = 'expired';
export const POST_STATUS_DELETED = 'deleted';
export const POST_STATUS_HIDDEN = 'hidden';

export const ALL_POST_STATUSES = [
  POST_STATUS_ACTIVE,
  POST_STATUS_EXPIRED,
  POST_STATUS_DELETED,
  POST_STATUS_HIDDEN
];

// Ticket status constants
export const TICKET_STATUS_ACTIVE = 'active';
export const TICKET_STATUS_USED = 'used';
export const TICKET_STATUS_CANCELLED = 'cancelled';
export const TICKET_STATUS_EXPIRED = 'expired';

export const ALL_TICKET_STATUSES = [
  TICKET_STATUS_ACTIVE,
  TICKET_STATUS_USED,
  TICKET_STATUS_CANCELLED,
  TICKET_STATUS_EXPIRED
];

// Payment status constants
export const PAYMENT_STATUS_PENDING = 'pending';
export const PAYMENT_STATUS_COMPLETED = 'completed';
export const PAYMENT_STATUS_FAILED = 'failed';
export const PAYMENT_STATUS_REFUNDED = 'refunded';

export const ALL_PAYMENT_STATUSES = [
  PAYMENT_STATUS_PENDING,
  PAYMENT_STATUS_COMPLETED,
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_REFUNDED
];

// Report status constants
export const REPORT_STATUS_PENDING = 'pending';
export const REPORT_STATUS_REVIEWING = 'reviewing';
export const REPORT_STATUS_RESOLVED = 'resolved';
export const REPORT_STATUS_DISMISSED = 'dismissed';

export const ALL_REPORT_STATUSES = [
  REPORT_STATUS_PENDING,
  REPORT_STATUS_REVIEWING,
  REPORT_STATUS_RESOLVED,
  REPORT_STATUS_DISMISSED
];

// Verification status constants
export const VERIFICATION_STATUS_VERIFIED = 'verified';
export const VERIFICATION_STATUS_SUSPICIOUS = 'suspicious';
export const VERIFICATION_STATUS_FAILED = 'failed';

export const ALL_VERIFICATION_STATUSES = [
  VERIFICATION_STATUS_VERIFIED,
  VERIFICATION_STATUS_SUSPICIOUS,
  VERIFICATION_STATUS_FAILED
];
