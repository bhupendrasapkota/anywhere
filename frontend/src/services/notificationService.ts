import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import { Notification, UnreadNotificationCount, PushSubscription, ApiResponse, PaginatedResponse } from '../types';

// ============================================================================
// NOTIFICATION SERVICE
// ============================================================================

export const notificationService = {
    /**
     * Get notifications list
     */
    getAll: async (page?: number, limit?: number): Promise<PaginatedResponse<Notification>> => {
        const response = await apiClient.get(endpoints.notifications.list, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get unread count
     */
    getUnreadCount: async (): Promise<ApiResponse<UnreadNotificationCount>> => {
        const response = await apiClient.get(endpoints.notifications.unread);
        return response.data;
    },

    /**
     * Mark all notifications as read
     */
    markAllAsRead: async (): Promise<ApiResponse<null>> => {
        const response = await apiClient.put(endpoints.notifications.readAll);
        return response.data;
    },

    /**
     * Clear all notifications
     */
    clearAll: async (): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.notifications.clearAll);
        return response.data;
    },

    /**
     * Mark a single notification as read
     */
    markAsRead: async (notificationId: string): Promise<ApiResponse<Notification>> => {
        const response = await apiClient.put(endpoints.notifications.read(notificationId));
        return response.data;
    },

    /**
     * Delete a notification
     */
    delete: async (notificationId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.notifications.delete(notificationId));
        return response.data;
    },

    /**
     * Subscribe to push notifications
     */
    subscribe: async (subscription: PushSubscription): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.notifications.subscribe, subscription);
        return response.data;
    },

    /**
     * Unsubscribe from push notifications
     */
    unsubscribe: async (token: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.notifications.unsubscribe, { token });
        return response.data;
    },
};
