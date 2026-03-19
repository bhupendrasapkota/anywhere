import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { notificationService } from '../services';
import { useNotificationStore } from '../store';

// ============================================================================
// NOTIFICATION QUERY HOOKS
// ============================================================================

/**
 * Fetch notifications
 */
export const useNotifications = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.notifications.all(page),
        queryFn: () => notificationService.getAll(page, limit),
    });
};

/**
 * Fetch unread count
 */
export const useUnreadCount = () => {
    const setUnreadCount = useNotificationStore((state) => state.setUnreadCount);

    return useQuery({
        queryKey: queryKeys.notifications.unread,
        queryFn: async () => {
            const result = await notificationService.getUnreadCount();
            // Sync with store
            if (result.data) {
                setUnreadCount(result.data.count);
            }
            return result;
        },
        // Check for new notifications every minute
        refetchInterval: 60 * 1000,
    });
};

/**
 * Mark notification as read mutation
 */
export const useMarkAsRead = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notificationId: string) =>
            notificationService.markAsRead(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.unread,
            });
        },
    });
};

/**
 * Mark all notifications as read mutation
 */
export const useMarkAllAsRead = () => {
    const queryClient = useQueryClient();
    const clearUnreadCount = useNotificationStore((state) => state.clearUnreadCount);

    return useMutation({
        mutationFn: () => notificationService.markAllAsRead(),
        onSuccess: () => {
            clearUnreadCount();
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.all(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.unread,
            });
        },
    });
};

/**
 * Clear all notifications mutation
 */
export const useClearAllNotifications = () => {
    const queryClient = useQueryClient();
    const clearUnreadCount = useNotificationStore((state) => state.clearUnreadCount);

    return useMutation({
        mutationFn: () => notificationService.clearAll(),
        onSuccess: () => {
            clearUnreadCount();
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.all(),
            });
        },
    });
};

/**
 * Delete notification mutation
 */
export const useDeleteNotification = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (notificationId: string) =>
            notificationService.delete(notificationId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.all(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.notifications.unread,
            });
        },
    });
};
