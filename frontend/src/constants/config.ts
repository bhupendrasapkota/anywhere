// ============================================================================
// API CONFIGURATION
// ============================================================================
export const API_URL = process.env.EXPO_PUBLIC_API_URL;
export const WEATHER_API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
export const WEATHER_API_URL = process.env.EXPO_PUBLIC_WEATHER_API_URL;

// ============================================================================
// APP CONSTANTS
// ============================================================================
export const APP_NAME = 'FunCircle';
export const APP_VERSION = '1.0.0';
export const DEFAULT_CURRENCY = 'NPR';

// ============================================================================
// PAGINATION (matching backend)
// ============================================================================
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;
export const MAX_POSTS_NEARBY_LIMIT = 100;
export const MAX_POSTS_FEED_LIMIT = 50;
export const MAX_POSTS_PER_PAGE = 20;

// ============================================================================
// MAP & LOCATION CONFIGURATION (matching backend)
// ============================================================================
export const DEFAULT_LATITUDE = 27.7172; // Kathmandu
export const DEFAULT_LONGITUDE = 85.3240;
export const DEFAULT_ZOOM = 14;

// Discovery radius (matching backend)
export const DEFAULT_DISCOVERY_RADIUS_METERS = 5000;
export const MIN_DISCOVERY_RADIUS_METERS = 500;
export const MAX_DISCOVERY_RADIUS_METERS = 50000;

// Post visibility radius
export const DEFAULT_VISIBILITY_RADIUS_METERS = 5000;

// Map view constants
export const MAP_LATITUDE_DELTA = 0.015;
export const MAP_DEBOUNCE_MS = 600;
export const MAP_CLUSTER_RADIUS = 0.0003;
export const MAP_MAX_POSTS = 30;

// Check-in verification
export const DEFAULT_CHECK_IN_VERIFICATION_DISTANCE_METERS = 100;

// ============================================================================
// TIME CONSTANTS
// ============================================================================
export const TOKEN_REFRESH_INTERVAL = 14 * 60 * 1000; // 14 minutes
export const LOCATION_UPDATE_INTERVAL = 60 * 1000; // 1 minute
export const MESSAGE_EDIT_WINDOW = 5 * 60 * 1000; // 5 minutes

// Session & expiry (matching backend)
export const DEFAULT_SESSION_EXPIRY_MINUTES = 5;
export const DEFAULT_NOTIFICATION_EXPIRY_DAYS = 30;
export const DEFAULT_ACTIVITY_LOG_RETENTION_DAYS = 90;

// Post expiry (matching backend)
export const DEFAULT_MOMENT_EXPIRY_HOURS = 24;
export const DEFAULT_EVENT_EXPIRY_HOURS = 48;
export const DEFAULT_UPCOMING_DAYS = 7;

// ============================================================================
// VALIDATION LIMITS (matching backend exactly)
// ============================================================================

// Password
export const MIN_PASSWORD_LENGTH = 8;

// Username
export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 30;

// Display name
export const MIN_DISPLAY_NAME_LENGTH = 2;
export const MAX_DISPLAY_NAME_LENGTH = 50;

// Content lengths
export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_BIO_LENGTH = 500;
export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_REPORT_DESCRIPTION_LENGTH = 500;

// ============================================================================
// MEDIA CONFIGURATION
// ============================================================================
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime'];
export const MAX_MEDIA_PER_POST = 5;

// ============================================================================
// CHAT CONFIGURATION (matching backend)
// ============================================================================
export const DEFAULT_MAX_CHAT_PARTICIPANTS = 1000;


// ============================================================================
// TOAST CONFIGURATION
// ============================================================================
export const DEFAULT_DURATION = 3000;
