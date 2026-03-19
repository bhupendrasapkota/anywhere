import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    Post,
    EventCategory,
    ApiResponse,
    PaginatedResponse,
    CreatePostRequest,
    GetPostsParams,
    SearchPostsParams,
} from '../types';

// ============================================================================
// POST SERVICE
// ============================================================================

export const postService = {
    /**
     * Create a new post
     */
    create: async (data: CreatePostRequest, mediaFiles?: string[]): Promise<ApiResponse<Post>> => {
        const formData = new FormData();

        // Add post data
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined) {
                if (typeof value === 'object') {
                    formData.append(key, JSON.stringify(value));
                } else {
                    formData.append(key, String(value));
                }
            }
        });

        // Add media files
        if (mediaFiles) {
            mediaFiles.forEach((uri, index) => {
                formData.append('media', {
                    uri,
                    type: 'image/jpeg',
                    name: `media_${index}.jpg`,
                } as unknown as Blob);
            });
        }

        const response = await apiClient.post(endpoints.posts.create, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Get nearby posts
     */
    getNearby: async (params: GetPostsParams): Promise<PaginatedResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.nearby, { params });
        return response.data;
    },

    /**
     * Search posts
     */
    search: async (params: SearchPostsParams): Promise<PaginatedResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.search, { params });
        return response.data;
    },

    /**
     * Get posts for map view
     */
    getForMap: async (params: GetPostsParams): Promise<ApiResponse<Post[]>> => {
        const response = await apiClient.get(endpoints.posts.map, { params });
        return response.data;
    },

    /**
     * Get personalized feed
     */
    getFeed: async (page?: number, limit?: number): Promise<PaginatedResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.feed, { params: { page, limit } });
        return response.data;
    },

    /**
     * Get trending events
     */
    getTrending: async (page?: number, limit?: number): Promise<ApiResponse<{ events: Post[]; count: number }>> => {
        const response = await apiClient.get(endpoints.posts.trending, { params: { page, limit } });
        return response.data;
    },

    /**
     * Get upcoming events
     */
    getUpcoming: async (page?: number, limit?: number): Promise<ApiResponse<{ events: Post[]; count: number }>> => {
        const response = await apiClient.get(endpoints.posts.upcoming, { params: { page, limit } });
        return response.data;
    },

    /**
     * Get events by category
     */
    getByCategory: async (
        category: EventCategory,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.byCategory(category), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get posts by user
     */
    getByUser: async (userId: string, page?: number, limit?: number): Promise<PaginatedResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.byUser(userId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get post by ID
     */
    getById: async (postId: string): Promise<ApiResponse<Post>> => {
        const response = await apiClient.get(endpoints.posts.byId(postId));
        return response.data;
    },

    /**
     * Update post
     */
    update: async (postId: string, data: Partial<CreatePostRequest>): Promise<ApiResponse<Post>> => {
        const response = await apiClient.put(endpoints.posts.update(postId), data);
        return response.data;
    },

    /**
     * Delete post
     */
    delete: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.posts.delete(postId));
        return response.data;
    },

    /**
     * Expire post manually
     */
    expire: async (postId: string): Promise<ApiResponse<Post>> => {
        const response = await apiClient.put(endpoints.posts.expire(postId));
        return response.data;
    },

    /**
     * Hide post
     */
    hide: async (postId: string): Promise<ApiResponse<Post>> => {
        const response = await apiClient.put(endpoints.posts.hide(postId));
        return response.data;
    },

    /**
     * Unhide post
     */
    unhide: async (postId: string): Promise<ApiResponse<Post>> => {
        const response = await apiClient.put(endpoints.posts.unhide(postId));
        return response.data;
    },

    /**
     * Add media to post
     */
    addMedia: async (postId: string, mediaUri: string): Promise<ApiResponse<Post>> => {
        const formData = new FormData();
        formData.append('media', {
            uri: mediaUri,
            type: 'image/jpeg',
            name: 'media.jpg',
        } as unknown as Blob);

        const response = await apiClient.post(endpoints.posts.media(postId), formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Remove media from post
     */
    removeMedia: async (postId: string, mediaId: string): Promise<ApiResponse<Post>> => {
        const response = await apiClient.delete(endpoints.posts.removeMedia(postId, mediaId));
        return response.data;
    },
};
