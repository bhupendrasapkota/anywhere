
// Location (GeoJSON format)
export interface UserLocation {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
    updatedAt?: string;
}

// Profile subdocument
export interface UserProfile {
    displayName: string;
    avatar?: {
        url?: string;
        publicId?: string;
    };
    bio?: string;
    phone?: string;
}

// Settings subdocument
export interface UserSettings {
    notificationsEnabled: boolean;
    locationSharingEnabled: boolean;
    discoveryRadiusMeters: number;
}

// Stats subdocument
export interface UserStats {
    postsCount: number;
    eventsCount: number;
    checkInsCount: number;
    reputationScore: number;
}

// Role type (derived from constants)
import { ALL_ROLES, ALL_ACCOUNT_STATUSES } from '../constants/enums';
export type UserRole = (typeof ALL_ROLES)[number];
export type AccountStatus = (typeof ALL_ACCOUNT_STATUSES)[number];

// Full User interface
export interface User {
    _id: string;
    username: string;
    email: string;
    emailVerified: boolean;
    role: UserRole;
    profile: UserProfile;
    location?: UserLocation;
    settings: UserSettings;
    stats: UserStats;
    accountStatus: AccountStatus;
    suspendedUntil?: string;
    lastLoginAt?: string;
    lastActiveAt?: string;
    createdAt: string;
    updatedAt: string;
}

// User for display (populated from API)
export interface UserPreview {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}
