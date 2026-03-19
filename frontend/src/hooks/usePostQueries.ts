import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { postService } from '../services';
import { EventCategory, CreatePostRequest } from '../types';

// ============================================================================
// POST QUERY HOOKS
// ============================================================================

/**
 * Fetch feed posts
 */
export const useFeed = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.posts.feed(page),
        queryFn: () => postService.getFeed(page, limit),
    });
};

/**
 * Fetch nearby posts
 */
export const useNearbyPosts = (
    latitude: number,
    longitude: number,
    radiusMeters?: number,
    enabled = true
) => {
    return useQuery({
        queryKey: queryKeys.posts.nearby(latitude, longitude, radiusMeters),
        queryFn: () =>
            postService.getNearby({ latitude, longitude, radiusMeters }),
        enabled: enabled && !!latitude && !!longitude,
    });
};

/**
 * Fetch trending events
 */
export const useTrendingPosts = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.posts.trending(page),
        queryFn: () => postService.getTrending(page, limit),
    });
};

/**
 * Fetch upcoming events
 */
export const useUpcomingPosts = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.posts.upcoming(page),
        queryFn: () => postService.getUpcoming(page, limit),
    });
};

/**
 * Fetch posts by category
 */
export const usePostsByCategory = (
    category: EventCategory,
    page?: number,
    limit?: number
) => {
    return useQuery({
        queryKey: queryKeys.posts.byCategory(category, page),
        queryFn: () => postService.getByCategory(category, page, limit),
        enabled: !!category,
    });
};

/**
 * Fetch posts by user
 */
export const usePostsByUser = (userId: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.posts.byUser(userId, page),
        queryFn: () => postService.getByUser(userId, page, limit),
        enabled: !!userId,
    });
};

/**
 * Fetch single post by ID
 */
export const usePost = (postId: string) => {
    return useQuery({
        queryKey: queryKeys.posts.byId(postId),
        queryFn: () => postService.getById(postId),
        enabled: !!postId,
    });
};

/**
 * Search posts
 */
export const useSearchPosts = (query: string, enabled = true) => {
    return useQuery({
        queryKey: queryKeys.posts.search(query),
        queryFn: () => postService.search({ q: query }),
        enabled: enabled && query.length >= 2,
    });
};

/**
 * Create post mutation
 */
export const useCreatePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            data,
            mediaFiles,
        }: {
            data: CreatePostRequest;
            mediaFiles?: string[];
        }) => postService.create(data, mediaFiles),
        onSuccess: () => {
            // Invalidate feed and nearby posts
            queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
        },
    });
};

/**
 * Update post mutation
 */
export const useUpdatePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            postId,
            data,
        }: {
            postId: string;
            data: Partial<CreatePostRequest>;
        }) => postService.update(postId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.posts.byId(variables.postId),
            });
            queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
        },
    });
};

/**
 * Delete post mutation
 */
export const useDeletePost = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (postId: string) => postService.delete(postId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
        },
    });
};

/**
 * Hide/Unhide post mutation
 */
export const useTogglePostVisibility = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ postId, hide }: { postId: string; hide: boolean }) =>
            hide ? postService.hide(postId) : postService.unhide(postId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.posts.byId(variables.postId),
            });
        },
    });
};
