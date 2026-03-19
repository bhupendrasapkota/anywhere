import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    CheckIn,
    CheckInCount,
    ApiResponse,
    PaginatedResponse,
    CheckInRequest,
} from '../types';

// ============================================================================
// CHECK-IN SERVICE
// ============================================================================

export const checkInService = {
    /**
     * Get my check-in history
     */
    getMyHistory: async (page?: number, limit?: number): Promise<PaginatedResponse<CheckIn>> => {
        const response = await apiClient.get(endpoints.checkIns.myHistory, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Check in to a post/event
     */
    checkIn: async (postId: string, data: CheckInRequest): Promise<ApiResponse<CheckIn>> => {
        if (data.proofMedia) {
            const formData = new FormData();
            formData.append('latitude', String(data.latitude));
            formData.append('longitude', String(data.longitude));
            formData.append('proofMedia', {
                uri: data.proofMedia,
                type: 'image/jpeg',
                name: 'proof.jpg',
            } as unknown as Blob);

            const response = await apiClient.post(endpoints.checkIns.checkIn(postId), formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        }

        const response = await apiClient.post(endpoints.checkIns.checkIn(postId), {
            latitude: data.latitude,
            longitude: data.longitude,
        });
        return response.data;
    },

    /**
     * Get check-ins for a post
     */
    getByPost: async (postId: string, page?: number, limit?: number): Promise<PaginatedResponse<CheckIn>> => {
        const response = await apiClient.get(endpoints.checkIns.byPost(postId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get check-in count for a post
     */
    getCount: async (postId: string): Promise<ApiResponse<CheckInCount>> => {
        const response = await apiClient.get(endpoints.checkIns.count(postId));
        return response.data;
    },

    /**
     * Verify a check-in (staff only)
     */
    verify: async (checkInId: string): Promise<ApiResponse<CheckIn>> => {
        const response = await apiClient.post(endpoints.checkIns.verify(checkInId));
        return response.data;
    },
};
