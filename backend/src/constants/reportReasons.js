// Report reason constants
export const REPORT_REASON_SPAM = 'spam';
export const REPORT_REASON_INAPPROPRIATE = 'inappropriate';
export const REPORT_REASON_HARASSMENT = 'harassment';
export const REPORT_REASON_VIOLENCE = 'violence';
export const REPORT_REASON_HATE_SPEECH = 'hate_speech';
export const REPORT_REASON_NUDITY = 'nudity';
export const REPORT_REASON_MISINFORMATION = 'misinformation';
export const REPORT_REASON_COPYRIGHT = 'copyright';
export const REPORT_REASON_SCAM = 'scam';
export const REPORT_REASON_OTHER = 'other';

export const ALL_REPORT_REASONS = [
  REPORT_REASON_SPAM,
  REPORT_REASON_INAPPROPRIATE,
  REPORT_REASON_HARASSMENT,
  REPORT_REASON_VIOLENCE,
  REPORT_REASON_HATE_SPEECH,
  REPORT_REASON_NUDITY,
  REPORT_REASON_MISINFORMATION,
  REPORT_REASON_COPYRIGHT,
  REPORT_REASON_SCAM,
  REPORT_REASON_OTHER
];

// Report target type constants
export const REPORT_TARGET_POST = 'post';
export const REPORT_TARGET_USER = 'user';
export const REPORT_TARGET_MESSAGE = 'message';

export const ALL_REPORT_TARGET_TYPES = [
  REPORT_TARGET_POST,
  REPORT_TARGET_USER,
  REPORT_TARGET_MESSAGE
];

// Moderation action constants
export const ACTION_NO_ACTION = 'no_action';
export const ACTION_WARNING_SENT = 'warning_sent';
export const ACTION_CONTENT_DELETED = 'content_deleted';
export const ACTION_USER_SUSPENDED = 'user_suspended';
export const ACTION_USER_BANNED = 'user_banned';

export const ALL_MODERATION_ACTIONS = [
  ACTION_NO_ACTION,
  ACTION_WARNING_SENT,
  ACTION_CONTENT_DELETED,
  ACTION_USER_SUSPENDED,
  ACTION_USER_BANNED
];
