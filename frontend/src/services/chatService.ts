import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    ChatRoom,
    Message,
    ChatParticipant,
    ApiResponse,
    PaginatedResponse,
    SendMessageRequest,
} from '../types';

// ============================================================================
// CHAT SERVICE
// ============================================================================

export const chatService = {
    /**
     * Get my chat rooms
     */
    getMyRooms: async (page?: number, limit?: number): Promise<PaginatedResponse<ChatRoom>> => {
        const response = await apiClient.get(endpoints.chat.myRooms, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get or create chat room for a post
     */
    getRoom: async (postId: string): Promise<ApiResponse<ChatRoom>> => {
        const response = await apiClient.get(endpoints.chat.room(postId));
        return response.data;
    },

    /**
     * Join a chat room
     */
    joinRoom: async (postId: string): Promise<ApiResponse<ChatRoom>> => {
        const response = await apiClient.post(endpoints.chat.join(postId));
        return response.data;
    },

    /**
     * Leave a chat room
     */
    leaveRoom: async (postId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.chat.leave(postId));
        return response.data;
    },

    /**
     * Send typing indicator
     */
    sendTyping: async (postId: string, isTyping: boolean): Promise<void> => {
        await apiClient.post(endpoints.chat.typing(postId), { isTyping });
    },

    /**
     * Get messages for a chat room
     */
    getMessages: async (
        postId: string,
        page?: number,
        limit?: number,
        before?: string
    ): Promise<PaginatedResponse<Message>> => {
        const response = await apiClient.get(endpoints.chat.messages(postId), {
            params: { page, limit, before },
        });
        return response.data;
    },

    /**
     * Send a message
     */
    sendMessage: async (postId: string, data: SendMessageRequest): Promise<ApiResponse<Message>> => {
        const response = await apiClient.post(endpoints.chat.messages(postId), data);
        return response.data;
    },

    /**
     * Send a message with media (image or video)
     */
    sendMediaMessage: async (
        postId: string,
        mediaUri: string,
        mimeType: string = 'image/jpeg'
    ): Promise<ApiResponse<Message>> => {
        const isVideo = mimeType.startsWith('video/');
        const extension = isVideo ? 'mp4' : 'jpg';
        const filename = isVideo ? `chat_video.${extension}` : `chat_image.${extension}`;

        const formData = new FormData();
        formData.append('media', {
            uri: mediaUri,
            type: mimeType,
            name: filename,
        } as unknown as Blob);

        const response = await apiClient.post(endpoints.chat.messages(postId), formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /**
     * Get participants of a chat room
     */
    getParticipants: async (
        postId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<ChatParticipant>> => {
        const response = await apiClient.get(endpoints.chat.participants(postId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Edit a message
     */
    editMessage: async (messageId: string, text: string): Promise<ApiResponse<Message>> => {
        const response = await apiClient.put(endpoints.chat.editMessage(messageId), { text });
        return response.data;
    },

    /**
     * Delete a message
     */
    deleteMessage: async (messageId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.chat.deleteMessage(messageId));
        return response.data;
    },
};
