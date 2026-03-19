import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import { PostInteraction, InteractionUser, ApiResponse, PaginatedResponse } from '../types';

// ============================================================================
// INTERACTION SERVICE
// ============================================================================

export const interactionService = {
    /**
     * Get my interested posts
     */
    getMyInterested: async (page?: number, limit?: number): Promise<PaginatedResponse<PostInteraction>> => {
        const response = await apiClient.get(endpoints.interactions.myInterested, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get my attending posts
     */
    getMyAttending: async (page?: number, limit?: number): Promise<PaginatedResponse<PostInteraction>> => {
        const response = await apiClient.get(endpoints.interactions.myAttending, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Record a view on a post
     */
    recordView: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.interactions.view(postId));
        return response.data;
    },

    /**
     * Mark as interested in a post
     */
    markInterested: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.interactions.interested(postId));
        return response.data;
    },

    /**
     * Remove interested status
     */
    removeInterested: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.interactions.interested(postId));
        return response.data;
    },

    /**
     * Mark as attending a post
     */
    markAttending: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.interactions.attending(postId));
        return response.data;
    },

    /**
     * Remove attending status
     */
    removeAttending: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.interactions.attending(postId));
        return response.data;
    },

    /**
     * Get users interested in a post
     */
    getInterestedUsers: async (
        postId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<InteractionUser>> => {
        const response = await apiClient.get(endpoints.interactions.interestedUsers(postId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get users attending a post
     */
    getAttendingUsers: async (
        postId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<InteractionUser>> => {
        const response = await apiClient.get(endpoints.interactions.attendingUsers(postId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get user's interaction status for a post
     */
    getMyStatus: async (postId: string): Promise<ApiResponse<{ isInterested: boolean; isAttending: boolean; hasViewed: boolean }>> => {
        const response = await apiClient.get(endpoints.interactions.status(postId));
        return response.data;
    },
};
