import { PostType, EventCategory, ModerationAction, UserRole, ReportTargetType, ReportReason } from './index';

// ============================================================================
// AUTH REQUESTS
// ============================================================================

export interface RegisterRequest {
    email: string;
    username: string;
    password: string;
    displayName: string;
}

export interface LoginRequest {
    emailOrUsername: string;
    password: string;
}

export interface ResetPasswordRequest {
    code: string;
    newPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

// ============================================================================
// USER REQUESTS
// ============================================================================

export interface UpdateProfileRequest {
    displayName?: string;
    bio?: string;
    phone?: string;
}

export interface UpdateLocationRequest {
    latitude: number;
    longitude: number;
}

export interface UpdateSettingsRequest {
    notificationsEnabled?: boolean;
    locationSharingEnabled?: boolean;
    discoveryRadiusMeters?: number;
}

// ============================================================================
// POST REQUESTS
// ============================================================================

export interface CreatePostRequest {
    postType: PostType;
    title: string;
    description?: string;
    latitude: number;
    longitude: number;
    address?: string;
    placeName?: string;
    tags?: string[];
    event?: {
        startTime: string;
        endTime: string;
        category?: EventCategory;
        capacity?: number;
        ticketing?: {
            enabled: boolean;
            price?: number;
            currency?: string;
            totalTickets?: number;
        };
    };
}

export interface GetPostsParams {
    page?: number;
    limit?: number;
    latitude?: number;
    longitude?: number;
    radiusMeters?: number;
    // Map view bounds
    minLat?: number;
    maxLat?: number;
    minLng?: number;
    maxLng?: number;
    postType?: string;
}

export interface SearchPostsParams {
    q: string;
    postType?: PostType;
    page?: number;
    limit?: number;
}

// ============================================================================
// CHECK-IN REQUESTS
// ============================================================================

export interface CheckInRequest {
    latitude: number;
    longitude: number;
    proofMedia?: string;
}

// ============================================================================
// TICKET REQUESTS
// ============================================================================

export interface PurchaseTicketRequest {
    quantity?: number;
    paymentMethod?: string;
}

export interface TransferTicketRequest {
    recipientEmail: string;
}

// ============================================================================
// CHAT REQUESTS
// ============================================================================

export interface SendMessageRequest {
    text?: string;
    mediaType?: 'image' | 'video';
}

// ============================================================================
// REPORT REQUESTS
// ============================================================================

export interface CreateReportRequest {
    targetType: ReportTargetType;
    targetId: string;
    reason: ReportReason;
    description?: string;
}

export interface ResolveReportRequest {
    action: ModerationAction;
    notes?: string;
}

// ============================================================================
// ADMIN REQUESTS
// ============================================================================

export interface UserListParams {
    page?: number;
    limit?: number;
    role?: UserRole;
    status?: string;
    search?: string;
}

export interface SuspendUserRequest {
    days: number;
    reason?: string;
}

export interface BroadcastRequest {
    title: string;
    message: string;
    targetRole?: UserRole;
}

// ============================================================================
// PAGINATION PARAMS
// ============================================================================

export interface PaginationParams {
    page?: number;
    limit?: number;
}
