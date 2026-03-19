import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    User,
    UserRole,
    ApiResponse,
    PaginatedResponse,
    UserListParams,
} from '../types';

// ============================================================================
// ADMIN SERVICE
// ============================================================================

// Analytics response types (admin-specific, not in main types)
// Matches backend getOverviewAnalytics() response structure
export interface AnalyticsOverview {
    users: {
        total: number;
        activeToday: number;
        newThisWeek: number;
        newThisMonth: number;
    };
    posts: {
        total: number;
        active: number;
    };
    events: {
        total: number;
        ticketsSold: number;
        revenue: number;
    };
    timestamp: string;
}

export interface UserAnalytics {
    totalUsers: number;
    byRole: Record<string, number>;
    byStatus: Record<string, number>;
    registrationTrend: Array<{ date: string; count: number }>;
}

export interface PostAnalytics {
    totalPosts: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    creationTrend: Array<{ date: string; count: number }>;
}

export interface RevenueAnalytics {
    totalRevenue: number;
    byGateway: Record<string, number>;
    trend: Array<{ date: string; amount: number }>;
}

export interface GeoAnalytics {
    byCity: Array<{ city: string; count: number }>;
    byCountry: Array<{ country: string; count: number }>;
}

export interface ActivityLog {
    _id: string;
    userId: string;
    action: string;
    targetType?: string;
    targetId?: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
    createdAt: string;
}

export interface ActiveSession {
    _id: string;
    userId: string;
    user?: {
        username: string;
        email: string;
    };
    deviceInfo?: string;
    ipAddress?: string;
    lastActivityAt: string;
    createdAt: string;
}

export const adminService = {
    /**
     * Get all users
     */
    getUsers: async (params: UserListParams): Promise<PaginatedResponse<User>> => {
        const response = await apiClient.get(endpoints.admin.users, { params });
        return response.data;
    },

    /**
     * Get user details (admin - includes email, createdAt, etc.)
     */
    getUserDetails: async (userId: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.get(endpoints.admin.userDetails(userId));
        return response.data;
    },

    /**
     * Suspend a user
     */
    suspendUser: async (userId: string, days: number, reason?: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.admin.suspend(userId), { days, reason });
        return response.data;
    },

    /**
     * Unsuspend a user
     */
    unsuspendUser: async (userId: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.admin.unsuspend(userId));
        return response.data;
    },

    /**
     * Ban a user
     */
    banUser: async (userId: string, reason?: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.admin.ban(userId), { reason });
        return response.data;
    },

    /**
     * Change user role
     */
    changeUserRole: async (userId: string, role: UserRole): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.admin.changeRole(userId), { role });
        return response.data;
    },

    /**
     * Get analytics overview
     */
    getOverviewAnalytics: async (): Promise<ApiResponse<AnalyticsOverview>> => {
        const response = await apiClient.get(endpoints.admin.analyticsOverview);
        return response.data;
    },

    /**
     * Get user analytics
     */
    getUserAnalytics: async (days?: number): Promise<ApiResponse<UserAnalytics>> => {
        const response = await apiClient.get(endpoints.admin.analyticsUsers, {
            params: { days },
        });
        return response.data;
    },

    /**
     * Get post analytics
     */
    getPostAnalytics: async (days?: number): Promise<ApiResponse<PostAnalytics>> => {
        const response = await apiClient.get(endpoints.admin.analyticsPosts, {
            params: { days },
        });
        return response.data;
    },

    /**
     * Get revenue analytics
     */
    getRevenueAnalytics: async (days?: number): Promise<ApiResponse<RevenueAnalytics>> => {
        const response = await apiClient.get(endpoints.admin.analyticsRevenue, {
            params: { days },
        });
        return response.data;
    },

    /**
     * Get geo analytics
     */
    getGeoAnalytics: async (): Promise<ApiResponse<GeoAnalytics>> => {
        const response = await apiClient.get(endpoints.admin.analyticsGeo);
        return response.data;
    },

    /**
     * Send broadcast notification
     */
    sendBroadcast: async (
        title: string,
        message: string,
        targetRole?: UserRole
    ): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.admin.broadcast, {
            title,
            message,
            targetRole,
        });
        return response.data;
    },

    /**
     * Get activity logs
     */
    getActivityLogs: async (
        page?: number,
        limit?: number,
        action?: string
    ): Promise<PaginatedResponse<ActivityLog>> => {
        const response = await apiClient.get(endpoints.admin.activityLogs, {
            params: { page, limit, action },
        });
        return response.data;
    },

    /**
     * Get active sessions
     */
    getActiveSessions: async (page?: number, limit?: number): Promise<PaginatedResponse<ActiveSession>> => {
        const response = await apiClient.get(endpoints.admin.sessions, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Terminate a session
     */
    terminateSession: async (sessionId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.admin.terminateSession(sessionId));
        return response.data;
    },

    /**
     * Delete a post (admin)
     */
    deletePost: async (postId: string, reason?: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.admin.deletePost(postId), {
            data: { reason },
        });
        return response.data;
    },
};
