import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { interactionService } from '../services';

// ============================================================================
// INTERACTION QUERY HOOKS
// ============================================================================

/**
 * Fetch posts I'm interested in
 */
export const useMyInterestedPosts = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.interactions.myInterested(page),
        queryFn: () => interactionService.getMyInterested(page, limit),
    });
};

/**
 * Fetch posts I'm attending
 */
export const useMyAttendingPosts = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.interactions.myAttending(page),
        queryFn: () => interactionService.getMyAttending(page, limit),
    });
};

/**
 * Fetch users interested in a post
 */
export const useInterestedUsers = (postId: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.interactions.interestedUsers(postId),
        queryFn: () => interactionService.getInterestedUsers(postId, page, limit),
        enabled: !!postId,
    });
};

/**
 * Fetch users attending a post
 */
export const useAttendingUsers = (postId: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.interactions.attendingUsers(postId),
        queryFn: () => interactionService.getAttendingUsers(postId, page, limit),
        enabled: !!postId,
    });
};

/**
 * Record view mutation
 */
export const useRecordView = () => {
    return useMutation({
        mutationFn: (postId: string) => interactionService.recordView(postId),
    });
};

/**
 * Toggle interested mutation
 */
export const useToggleInterested = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ postId, interested }: { postId: string; interested: boolean }) =>
            interested
                ? interactionService.markInterested(postId)
                : interactionService.removeInterested(postId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.posts.byId(variables.postId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.interactions.myInterested(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.interactions.interestedUsers(variables.postId),
            });
        },
    });
};

/**
 * Toggle attending mutation
 */
export const useToggleAttending = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ postId, attending }: { postId: string; attending: boolean }) =>
            attending
                ? interactionService.markAttending(postId)
                : interactionService.removeAttending(postId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.posts.byId(variables.postId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.interactions.myAttending(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.interactions.attendingUsers(variables.postId),
            });
        },
    });
};
