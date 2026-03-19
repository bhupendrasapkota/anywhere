import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { userService } from '../services';
import { UpdateProfileRequest, UpdateLocationRequest, UpdateSettingsRequest } from '../types';

// ============================================================================
// USER QUERY HOOKS
// ============================================================================

/**
 * Fetch current user profile
 */
export const useCurrentUser = () => {
    return useQuery({
        queryKey: queryKeys.users.me,
        queryFn: () => userService.getMe(),
    });
};

/**
 * Fetch user stats
 */
export const useUserStats = () => {
    return useQuery({
        queryKey: queryKeys.users.stats,
        queryFn: () => userService.getStats(),
    });
};

/**
 * Fetch user by ID
 */
export const useUser = (userId: string) => {
    return useQuery({
        queryKey: queryKeys.users.byId(userId),
        queryFn: () => userService.getUserById(userId),
        enabled: !!userId,
    });
};

/**
 * Fetch user by username
 */
export const useUserByUsername = (username: string) => {
    return useQuery({
        queryKey: queryKeys.users.byUsername(username),
        queryFn: () => userService.getUserByUsername(username),
        enabled: !!username,
    });
};

/**
 * Fetch blocked users
 */
export const useBlockedUsers = () => {
    return useQuery({
        queryKey: queryKeys.users.blocked,
        queryFn: () => userService.getBlockedUsers(),
    });
};

/**
 * Fetch nearby users
 */
export const useNearbyUsers = (
    latitude: number,
    longitude: number,
    radiusMeters?: number,
    enabled = true
) => {
    return useQuery({
        queryKey: queryKeys.users.nearby(latitude, longitude, radiusMeters),
        queryFn: () => userService.getNearbyUsers(latitude, longitude, radiusMeters),
        enabled: enabled && !!latitude && !!longitude,
    });
};

/**
 * Update profile mutation
 */
export const useUpdateProfile = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateProfileRequest) => userService.updateProfile(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
        },
    });
};

/**
 * Update location mutation
 */
export const useUpdateLocation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateLocationRequest) => userService.updateLocation(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
        },
    });
};

/**
 * Update settings mutation
 */
export const useUpdateSettings = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: UpdateSettingsRequest) => userService.updateSettings(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
        },
    });
};

/**
 * Upload avatar mutation
 */
export const useUploadAvatar = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (imageUri: string) => userService.uploadAvatar(imageUri),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
        },
    });
};

/**
 * Delete avatar mutation
 */
export const useDeleteAvatar = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => userService.deleteAvatar(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
        },
    });
};

/**
 * Block user mutation
 */
export const useBlockUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: string) => userService.blockUser(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.blocked });
        },
    });
};

/**
 * Unblock user mutation
 */
export const useUnblockUser = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (userId: string) => userService.unblockUser(userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.users.blocked });
        },
    });
};

/**
 * Delete account mutation
 */
export const useDeleteAccount = () => {
    return useMutation({
        mutationFn: () => userService.deleteAccount(),
    });
};
