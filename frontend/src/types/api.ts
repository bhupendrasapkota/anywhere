import { UserRole } from './user';

// ============================================================================
// GENERIC API RESPONSE TYPES
// ============================================================================

// Base response wrapper - all API responses follow this pattern
export interface ApiResponse<T = null> {
    success: boolean;
    message?: string;
    data?: T;
}

// Paginated response for list endpoints
export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasMore: boolean;
    };
}

// Feed API response (posts endpoint)
export interface FeedApiResponse<T> {
    posts: T[];
    pagination: {
        page: number;
        limit: number;
        totalCount: number;
        totalPages: number;
    };
}

// Single post API response (post details endpoint)
export interface PostApiResponse<T> {
    post: T;
}

// User profile API response (user by id endpoint)
export interface UserApiResponse<T> {
    user: T;
}

// User posts API response (posts by user endpoint)
export interface UserPostsApiResponse<T> {
    posts: T[];
    pagination: {
        page: number;
        limit: number;
        totalCount: number;
        totalPages: number;
    };
}

// ============================================================================
// AUTH USER TYPES (from API responses)
// ============================================================================

// Basic user info returned from login/register
export interface AuthUser {
    id: string;
    username: string;
    email: string;
    displayName: string;
    avatar?: { url?: string };
    role: UserRole;
    emailVerified: boolean;
}

// Full user info returned from /me endpoint
export interface FullAuthUser extends AuthUser {
    bio?: string;
    accountStatus: string;
    stats: {
        postsCount: number;
        eventsCount: number;
        checkInsCount: number;
        reputationScore: number;
    };
    settings: {
        notificationsEnabled: boolean;
        locationSharingEnabled: boolean;
        discoveryRadiusMeters: number;
    };
    lastLoginAt?: string;
    createdAt: string;
}

// ============================================================================
// AUTH RESPONSE TYPES
// ============================================================================

// Login response - has user + tokens
export interface LoginResponse {
    success: boolean;
    message?: string;
    data: {
        user: AuthUser;
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresAt: string;
        };
    };
}

// Register response - has user only (no tokens until verified)
export interface RegisterResponse {
    success: boolean;
    message?: string;
    data: {
        user: {
            id: string;
            username: string;
            email: string;
            displayName: string;
            emailVerified: boolean;
        };
    };
}

// Refresh token response
export interface RefreshTokenResponse {
    success: boolean;
    message?: string;
    data: {
        tokens: {
            accessToken: string;
            refreshToken: string;
            expiresAt: string;
        };
    };
}

// Current user response (/me)
export interface CurrentUserResponse {
    success: boolean;
    data: {
        user: FullAuthUser;
    };
}

// Verify email response
export interface VerifyEmailResponse {
    success: boolean;
    message?: string;
    data: {
        user: {
            id: string;
            username: string;
            email: string;
            emailVerified: boolean;
        };
    };
}

// Error response from API
export interface ErrorResponse {
    success: false;
    message: string;
    error?: string;
    statusCode?: number;
}

export type AuthResponse = LoginResponse;
