
import {
    ALL_POST_TYPES,
    ALL_POST_STATUSES,
    ALL_EVENT_CATEGORIES,
    ALL_MEDIA_TYPES,
    ALL_TICKET_PLATFORMS,
} from '../constants/enums';

// Types derived from constants
export type PostType = (typeof ALL_POST_TYPES)[number];
export type PostStatus = (typeof ALL_POST_STATUSES)[number];
export type EventCategory = (typeof ALL_EVENT_CATEGORIES)[number];
export type MediaType = (typeof ALL_MEDIA_TYPES)[number];
export type TicketPlatform = (typeof ALL_TICKET_PLATFORMS)[number];

// Location (GeoJSON format)
export interface PostLocation {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
    address?: string;
    placeName?: string;
    city?: string;
    country?: string;
}

// Media subdocument
export interface PostMedia {
    _id?: string;
    mediaType: MediaType;
    url: string;
    thumbnailUrl?: string;
    publicId?: string;
    width?: number;
    height?: number;
    duration?: number; // for videos
}

// Ticketing subdocument
export interface EventTicketing {
    enabled: boolean;
    price?: number;
    currency?: string;
    totalTickets?: number;
    availableTickets?: number;
    ticketPlatformUrl?: string;
    ticketPlatformType?: TicketPlatform;
}

// Event subdocument
export interface EventDetails {
    startTime: string;
    endTime: string;
    category?: EventCategory;
    capacity?: number;
    staff?: string[];
    ticketing?: EventTicketing;
}

// Content subdocument
export interface PostContent {
    title: string;
    description?: string;
    media: PostMedia[];
    tags?: string[];
}

// Metrics subdocument (matching backend field names)
export interface PostMetrics {
    viewCount: number;
    uniqueViewCount: number;
    interestedCount: number;
    attendingCount: number;
    checkInCount: number;
    chatMessageCount: number;
}

// Full Post interface
export interface Post {
    _id: string;
    authorId: string | PostAuthor;
    postType: PostType;
    location: PostLocation;
    content: PostContent;
    event?: EventDetails;
    visibilityRadiusMeters: number;
    isPublic: boolean;
    metrics: PostMetrics;
    status: PostStatus;
    expiresAt: string;
    flagCount: number;
    isFlagged: boolean;
    createdAt: string;
    updatedAt: string;
}

// Author when populated
export interface PostAuthor {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}

// Interaction status for current user
export interface PostInteractionStatus {
    isViewed: boolean;
    isInterested: boolean;
    isAttending: boolean;
    hasCheckedIn: boolean;
}

// ============================================================================
// MAP-RELATED POST TYPES
// ============================================================================

// Lightweight post data for map markers
export interface MapPost {
    _id: string;
    postType: 'event' | 'moment';
    location: {
        coordinates: [number, number]; // [longitude, latitude]
    };
    content?: {
        title?: string;
        media?: Array<{
            url?: string;
            thumbnailUrl?: string;
            mediaType?: string;
        }>;
    };
    metrics?: {
        interestedCount?: number;
    };
    event?: {
        category?: string;
    };
}

// Map viewport bounds for querying posts
export interface MapBounds {
    minLat: number;
    maxLat: number;
    minLng: number;
    maxLng: number;
}
