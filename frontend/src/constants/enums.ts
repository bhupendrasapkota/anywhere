// ============================================================================
// ROLES
// ============================================================================
export const ROLE_USER = 'user' as const;
export const ROLE_MANAGER = 'manager' as const;
export const ROLE_STAFF = 'staff' as const;
export const ROLE_ADMIN = 'admin' as const;

export const ALL_ROLES = [ROLE_USER, ROLE_MANAGER, ROLE_STAFF, ROLE_ADMIN] as const;
export const ADMIN_ROLES = [ROLE_ADMIN] as const;
export const STAFF_ROLES = [ROLE_STAFF, ROLE_ADMIN] as const;
export const MANAGER_ROLES = [ROLE_MANAGER, ROLE_ADMIN] as const;
export const PRIVILEGED_ROLES = [ROLE_MANAGER, ROLE_STAFF, ROLE_ADMIN] as const;

// ============================================================================
// ACCOUNT STATUS
// ============================================================================
export const ACCOUNT_STATUS_ACTIVE = 'active' as const;
export const ACCOUNT_STATUS_SUSPENDED = 'suspended' as const;
export const ACCOUNT_STATUS_BANNED = 'banned' as const;
export const ACCOUNT_STATUS_DELETED = 'deleted' as const;

export const ALL_ACCOUNT_STATUSES = [
    ACCOUNT_STATUS_ACTIVE,
    ACCOUNT_STATUS_SUSPENDED,
    ACCOUNT_STATUS_BANNED,
    ACCOUNT_STATUS_DELETED,
] as const;

// ============================================================================
// POST TYPES
// ============================================================================
export const POST_TYPE_MOMENT = 'moment' as const;
export const POST_TYPE_EVENT = 'event' as const;

export const ALL_POST_TYPES = [POST_TYPE_MOMENT, POST_TYPE_EVENT] as const;

// ============================================================================
// POST STATUS
// ============================================================================
export const POST_STATUS_ACTIVE = 'active' as const;
export const POST_STATUS_EXPIRED = 'expired' as const;
export const POST_STATUS_DELETED = 'deleted' as const;
export const POST_STATUS_HIDDEN = 'hidden' as const;

export const ALL_POST_STATUSES = [
    POST_STATUS_ACTIVE,
    POST_STATUS_EXPIRED,
    POST_STATUS_DELETED,
    POST_STATUS_HIDDEN,
] as const;

// ============================================================================
// EVENT CATEGORIES
// ============================================================================
export const EVENT_CATEGORY_CONCERT = 'concert' as const;
export const EVENT_CATEGORY_FESTIVAL = 'festival' as const;
export const EVENT_CATEGORY_SPORTS = 'sports' as const;
export const EVENT_CATEGORY_PARTY = 'party' as const;
export const EVENT_CATEGORY_MEETUP = 'meetup' as const;
export const EVENT_CATEGORY_FOOD = 'food' as const;
export const EVENT_CATEGORY_NIGHTLIFE = 'nightlife' as const;
export const EVENT_CATEGORY_OTHER = 'other' as const;

export const ALL_EVENT_CATEGORIES = [
    EVENT_CATEGORY_CONCERT,
    EVENT_CATEGORY_FESTIVAL,
    EVENT_CATEGORY_SPORTS,
    EVENT_CATEGORY_PARTY,
    EVENT_CATEGORY_MEETUP,
    EVENT_CATEGORY_FOOD,
    EVENT_CATEGORY_NIGHTLIFE,
    EVENT_CATEGORY_OTHER,
] as const;

// ============================================================================
// MEDIA TYPES
// ============================================================================
export const MEDIA_TYPE_IMAGE = 'image' as const;
export const MEDIA_TYPE_VIDEO = 'video' as const;

export const ALL_MEDIA_TYPES = [MEDIA_TYPE_IMAGE, MEDIA_TYPE_VIDEO] as const;

// ============================================================================
// MESSAGE TYPES
// ============================================================================
export const MESSAGE_TYPE_TEXT = 'text' as const;
export const MESSAGE_TYPE_IMAGE = 'image' as const;
export const MESSAGE_TYPE_VIDEO = 'video' as const;
export const MESSAGE_TYPE_SYSTEM = 'system' as const;

export const ALL_MESSAGE_TYPES = [
    MESSAGE_TYPE_TEXT,
    MESSAGE_TYPE_IMAGE,
    MESSAGE_TYPE_VIDEO,
    MESSAGE_TYPE_SYSTEM,
] as const;

// ============================================================================
// INTERACTION TYPES
// ============================================================================
export const INTERACTION_TYPE_VIEW = 'view' as const;
export const INTERACTION_TYPE_INTERESTED = 'interested' as const;
export const INTERACTION_TYPE_ATTENDING = 'attending' as const;

export const ALL_INTERACTION_TYPES = [
    INTERACTION_TYPE_VIEW,
    INTERACTION_TYPE_INTERESTED,
    INTERACTION_TYPE_ATTENDING,
] as const;

// ============================================================================
// TICKET STATUS
// ============================================================================
export const TICKET_STATUS_ACTIVE = 'active' as const;
export const TICKET_STATUS_USED = 'used' as const;
export const TICKET_STATUS_CANCELLED = 'cancelled' as const;
export const TICKET_STATUS_EXPIRED = 'expired' as const;
export const TICKET_STATUS_TRANSFERRED = 'transferred' as const;

export const ALL_TICKET_STATUSES = [
    TICKET_STATUS_ACTIVE,
    TICKET_STATUS_USED,
    TICKET_STATUS_CANCELLED,
    TICKET_STATUS_EXPIRED,
    TICKET_STATUS_TRANSFERRED,
] as const;

// ============================================================================
// PAYMENT STATUS
// ============================================================================
export const PAYMENT_STATUS_PENDING = 'pending' as const;
export const PAYMENT_STATUS_COMPLETED = 'completed' as const;
export const PAYMENT_STATUS_FAILED = 'failed' as const;
export const PAYMENT_STATUS_REFUNDED = 'refunded' as const;

export const ALL_PAYMENT_STATUSES = [
    PAYMENT_STATUS_PENDING,
    PAYMENT_STATUS_COMPLETED,
    PAYMENT_STATUS_FAILED,
    PAYMENT_STATUS_REFUNDED,
] as const;

// ============================================================================
// PAYMENT GATEWAYS
// ============================================================================
export const PAYMENT_GATEWAY_STRIPE = 'stripe' as const;
export const PAYMENT_GATEWAY_KHALTI = 'khalti' as const;
export const PAYMENT_GATEWAY_ESEWA = 'esewa' as const;
export const PAYMENT_GATEWAY_FREE = 'free' as const;

export const ALL_PAYMENT_GATEWAYS = [
    PAYMENT_GATEWAY_STRIPE,
    PAYMENT_GATEWAY_KHALTI,
    PAYMENT_GATEWAY_ESEWA,
    PAYMENT_GATEWAY_FREE,
] as const;

// ============================================================================
// TICKET PLATFORMS
// ============================================================================
export const TICKET_PLATFORM_INTERNAL = 'internal' as const;
export const TICKET_PLATFORM_EXTERNAL = 'external' as const;
export const TICKET_PLATFORM_KHALTI = 'khalti' as const;
export const TICKET_PLATFORM_ESEWA = 'esewa' as const;
export const TICKET_PLATFORM_STRIPE = 'stripe' as const;

export const ALL_TICKET_PLATFORMS = [
    TICKET_PLATFORM_INTERNAL,
    TICKET_PLATFORM_EXTERNAL,
    TICKET_PLATFORM_KHALTI,
    TICKET_PLATFORM_ESEWA,
    TICKET_PLATFORM_STRIPE,
] as const;

// ============================================================================
// VERIFICATION STATUS (Check-ins)
// ============================================================================
export const VERIFICATION_STATUS_PENDING = 'pending' as const;
export const VERIFICATION_STATUS_VERIFIED = 'verified' as const;
export const VERIFICATION_STATUS_REJECTED = 'rejected' as const;

export const ALL_VERIFICATION_STATUSES = [
    VERIFICATION_STATUS_PENDING,
    VERIFICATION_STATUS_VERIFIED,
    VERIFICATION_STATUS_REJECTED,
] as const;

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================
export const NOTIFICATION_POST_NEARBY = 'post_nearby' as const;
export const NOTIFICATION_EVENT_STARTING_SOON = 'event_starting_soon' as const;
export const NOTIFICATION_EVENT_TOMORROW = 'event_tomorrow' as const;
export const NOTIFICATION_NEW_MESSAGE = 'new_message' as const;
export const NOTIFICATION_USER_INTERESTED = 'user_interested' as const;
export const NOTIFICATION_USER_ATTENDING = 'user_attending' as const;
export const NOTIFICATION_CHECK_IN = 'check_in' as const;
export const NOTIFICATION_TICKET_CONFIRMED = 'ticket_confirmed' as const;
export const NOTIFICATION_POST_EXPIRING_SOON = 'post_expiring_soon' as const;
export const NOTIFICATION_POST_FLAGGED = 'post_flagged' as const;
export const NOTIFICATION_ACCOUNT_WARNING = 'account_warning' as const;
export const NOTIFICATION_ACCOUNT_SUSPENDED = 'account_suspended' as const;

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
    NOTIFICATION_ACCOUNT_SUSPENDED,
] as const;

// ============================================================================
// NOTIFICATION PRIORITY
// ============================================================================
export const PRIORITY_LOW = 'low' as const;
export const PRIORITY_MEDIUM = 'medium' as const;
export const PRIORITY_HIGH = 'high' as const;
export const PRIORITY_URGENT = 'urgent' as const;

export const ALL_PRIORITIES = [
    PRIORITY_LOW,
    PRIORITY_MEDIUM,
    PRIORITY_HIGH,
    PRIORITY_URGENT,
] as const;

// ============================================================================
// REPORT REASONS
// ============================================================================
export const REPORT_REASON_SPAM = 'spam' as const;
export const REPORT_REASON_INAPPROPRIATE = 'inappropriate' as const;
export const REPORT_REASON_HARASSMENT = 'harassment' as const;
export const REPORT_REASON_VIOLENCE = 'violence' as const;
export const REPORT_REASON_HATE_SPEECH = 'hate_speech' as const;
export const REPORT_REASON_NUDITY = 'nudity' as const;
export const REPORT_REASON_MISINFORMATION = 'misinformation' as const;
export const REPORT_REASON_COPYRIGHT = 'copyright' as const;
export const REPORT_REASON_SCAM = 'scam' as const;
export const REPORT_REASON_OTHER = 'other' as const;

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
    REPORT_REASON_OTHER,
] as const;

// ============================================================================
// REPORT TARGET TYPES
// ============================================================================
export const REPORT_TARGET_POST = 'post' as const;
export const REPORT_TARGET_USER = 'user' as const;
export const REPORT_TARGET_MESSAGE = 'message' as const;
export const REPORT_TARGET_COMMENT = 'comment' as const;

export const ALL_REPORT_TARGET_TYPES = [
    REPORT_TARGET_POST,
    REPORT_TARGET_USER,
    REPORT_TARGET_MESSAGE,
    REPORT_TARGET_COMMENT,
] as const;

// ============================================================================
// REPORT STATUS
// ============================================================================
export const REPORT_STATUS_PENDING = 'pending' as const;
export const REPORT_STATUS_UNDER_REVIEW = 'under_review' as const;
export const REPORT_STATUS_RESOLVED = 'resolved' as const;
export const REPORT_STATUS_DISMISSED = 'dismissed' as const;

export const ALL_REPORT_STATUSES = [
    REPORT_STATUS_PENDING,
    REPORT_STATUS_UNDER_REVIEW,
    REPORT_STATUS_RESOLVED,
    REPORT_STATUS_DISMISSED,
] as const;

// ============================================================================
// MODERATION ACTIONS
// ============================================================================
export const ACTION_NO_ACTION = 'no_action' as const;
export const ACTION_CONTENT_REMOVED = 'content_removed' as const;
export const ACTION_WARNING_ISSUED = 'warning_issued' as const;
export const ACTION_USER_SUSPENDED = 'user_suspended' as const;
export const ACTION_USER_BANNED = 'user_banned' as const;

export const ALL_MODERATION_ACTIONS = [
    ACTION_NO_ACTION,
    ACTION_CONTENT_REMOVED,
    ACTION_WARNING_ISSUED,
    ACTION_USER_SUSPENDED,
    ACTION_USER_BANNED,
] as const;

// ============================================================================
// PLATFORMS
// ============================================================================
export const PLATFORM_IOS = 'ios' as const;
export const PLATFORM_ANDROID = 'android' as const;
export const PLATFORM_WEB = 'web' as const;

export const ALL_PLATFORMS = [PLATFORM_IOS, PLATFORM_ANDROID, PLATFORM_WEB] as const;
