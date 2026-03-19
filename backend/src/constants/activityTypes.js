// Activity log action constants
export const ACTIVITY_USER_REGISTERED = 'user_registered';
export const ACTIVITY_USER_LOGIN = 'user_login';
export const ACTIVITY_POST_CREATED = 'post_created';
export const ACTIVITY_POST_DELETED = 'post_deleted';
export const ACTIVITY_EVENT_CREATED = 'event_created';
export const ACTIVITY_CHECK_IN = 'check_in';
export const ACTIVITY_TICKET_PURCHASED = 'ticket_purchased';
export const ACTIVITY_MESSAGE_SENT = 'message_sent';
export const ACTIVITY_USER_REPORTED = 'user_reported';
export const ACTIVITY_USER_SUSPENDED = 'user_suspended';
export const ACTIVITY_USER_UNSUSPENDED = 'user_unsuspended';
export const ACTIVITY_USER_BANNED = 'user_banned';
export const ACTIVITY_ROLE_CHANGED = 'role_changed';
export const ACTIVITY_SESSION_TERMINATED = 'session_terminated';

export const ALL_ACTIVITY_TYPES = [
  ACTIVITY_USER_REGISTERED,
  ACTIVITY_USER_LOGIN,
  ACTIVITY_POST_CREATED,
  ACTIVITY_POST_DELETED,
  ACTIVITY_EVENT_CREATED,
  ACTIVITY_CHECK_IN,
  ACTIVITY_TICKET_PURCHASED,
  ACTIVITY_MESSAGE_SENT,
  ACTIVITY_USER_REPORTED,
  ACTIVITY_USER_SUSPENDED,
  ACTIVITY_USER_UNSUSPENDED,
  ACTIVITY_USER_BANNED,
  ACTIVITY_ROLE_CHANGED,
  ACTIVITY_SESSION_TERMINATED
];
