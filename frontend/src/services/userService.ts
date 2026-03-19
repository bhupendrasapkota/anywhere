import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    User,
    UserSettings,
    UserStats,
    UserPreview,
    ApiResponse,
    PaginatedResponse,
    UpdateProfileRequest,
    UpdateLocationRequest,
    UpdateSettingsRequest,
} from '../types';

// ============================================================================
// USER SERVICE
// ============================================================================

export const userService = {
    /**
     * Get current user profile
     */
    getMe: async (): Promise<ApiResponse<User>> => {
        const response = await apiClient.get(endpoints.users.me);
        return response.data;
    },

    /**
     * Update current user profile
     */
    updateProfile: async (data: UpdateProfileRequest): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.users.me, data);
        return response.data;
    },

    /**
     * Delete current user account
     */
    deleteAccount: async (): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.users.delete);
        return response.data;
    },

    /**
     * Update user location
     */
    updateLocation: async (data: UpdateLocationRequest): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(endpoints.users.location, data);
        return response.data;
    },

    /**
     * Update user settings
     */
    updateSettings: async (data: UpdateSettingsRequest): Promise<ApiResponse<{ settings: UserSettings }>> => {
        const response = await apiClient.put(endpoints.users.settings, data);
        return response.data;
    },

    /**
     * Upload avatar
     */
    uploadAvatar: async (imageUri: string): Promise<ApiResponse<User>> => {
        const formData = new FormData();
        formData.append('avatar', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'avatar.jpg',
        } as unknown as Blob);

        const response = await apiClient.post(endpoints.users.avatar, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Delete avatar
     */
    deleteAvatar: async (): Promise<ApiResponse<User>> => {
        const response = await apiClient.delete(endpoints.users.avatar);
        return response.data;
    },

    /**
     * Get user stats
     */
    getStats: async (): Promise<ApiResponse<UserStats>> => {
        const response = await apiClient.get(endpoints.users.stats);
        return response.data;
    },

    /**
     * Block a user
     */
    blockUser: async (userId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.users.block(userId));
        return response.data;
    },

    /**
     * Unblock a user
     */
    unblockUser: async (userId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.users.unblock(userId));
        return response.data;
    },

    /**
     * Get blocked users list
     */
    getBlockedUsers: async (): Promise<PaginatedResponse<UserPreview>> => {
        const response = await apiClient.get(endpoints.users.blocked);
        return response.data;
    },

    /**
     * Get nearby users
     */
    getNearbyUsers: async (
        latitude: number,
        longitude: number,
        radiusMeters?: number
    ): Promise<PaginatedResponse<UserPreview>> => {
        const response = await apiClient.get(endpoints.users.nearby, {
            params: { latitude, longitude, radiusMeters },
        });
        return response.data;
    },

    /**
     * Get user by username
     */
    getUserByUsername: async (username: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.get(endpoints.users.byUsername(username));
        return response.data;
    },

    /**
     * Get user by ID
     */
    getUserById: async (userId: string): Promise<ApiResponse<User>> => {
        const response = await apiClient.get(endpoints.users.byId(userId));
        return response.data;
    },
};
