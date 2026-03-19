// Notification type constants
export const NOTIFICATION_POST_NEARBY = 'post_nearby';
export const NOTIFICATION_EVENT_STARTING_SOON = 'event_starting_soon';
export const NOTIFICATION_EVENT_TOMORROW = 'event_tomorrow';
export const NOTIFICATION_NEW_MESSAGE = 'new_message';
export const NOTIFICATION_USER_INTERESTED = 'user_interested';
export const NOTIFICATION_USER_ATTENDING = 'user_attending';
export const NOTIFICATION_CHECK_IN = 'check_in';
export const NOTIFICATION_TICKET_CONFIRMED = 'ticket_confirmed';
export const NOTIFICATION_POST_EXPIRING_SOON = 'post_expiring_soon';
export const NOTIFICATION_POST_FLAGGED = 'post_flagged';
export const NOTIFICATION_ACCOUNT_WARNING = 'account_warning';
export const NOTIFICATION_ACCOUNT_SUSPENDED = 'account_suspended';

export const ALL_NOTIFICATION_TYPES = [
  NOTIFICATION_POST_NEARBY,
  NOTIFICATION_EVENT_STARTING_SOON,
  NOTIFICATION_EVENT_TOMORROW,
  NOTIFICATION_NEW_MESSAGE,
  NOTIFICATION_USER_INTERESTED,
  NOTIFICATION_USER_ATTENDING,
  NOTIFICATION_CHECK_IN,
  NOTIFICATION_TICKET_CONFIRMED,
  NOTIFICATION_POST_EXPIRING_SOON,
  NOTIFICATION_POST_FLAGGED,
  NOTIFICATION_ACCOUNT_WARNING,
  NOTIFICATION_ACCOUNT_SUSPENDED
];

// Notification priority constants
export const PRIORITY_LOW = 'low';
export const PRIORITY_MEDIUM = 'medium';
export const PRIORITY_HIGH = 'high';
export const PRIORITY_URGENT = 'urgent';

export const ALL_PRIORITIES = [
  PRIORITY_LOW,
  PRIORITY_MEDIUM,
  PRIORITY_HIGH,
  PRIORITY_URGENT
];
