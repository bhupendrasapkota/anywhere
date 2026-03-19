import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { chatService } from '../services';
import { useChatStore } from '../store';
import { SendMessageRequest } from '../types';

// ============================================================================
// CHAT QUERY HOOKS
// ============================================================================

/**
 * Fetch my chat rooms
 */
export const useMyChatRooms = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.chat.myRooms(page),
        queryFn: () => chatService.getMyRooms(page, limit),
    });
};

/**
 * Fetch chat room for a post
 */
export const useChatRoom = (postId: string, enabled = true) => {
    const setActiveChatRoom = useChatStore((state) => state.setActiveChatRoom);

    return useQuery({
        queryKey: queryKeys.chat.room(postId),
        queryFn: async () => {
            const result = await chatService.getRoom(postId);
            if (result.data) {
                setActiveChatRoom(result.data, postId);
            }
            return result;
        },
        enabled: enabled && !!postId,
    });
};

/**
 * Fetch messages for a chat
 */
export const useChatMessages = (postId: string, page?: number, limit?: number) => {
    const { setMessages, prependMessages } = useChatStore();

    return useQuery({
        queryKey: queryKeys.chat.messages(postId, page),
        queryFn: async () => {
            const result = await chatService.getMessages(postId, page, limit);
            if (result.data) {
                if (page === 1 || page === undefined) {
                    setMessages(result.data);
                } else {
                    prependMessages(result.data);
                }
            }
            return result;
        },
        enabled: !!postId,
    });
};

/**
 * Fetch chat participants
 */
export const useChatParticipants = (postId: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.chat.participants(postId),
        queryFn: () => chatService.getParticipants(postId, page, limit),
        enabled: !!postId,
    });
};

/**
 * Join chat room mutation
 */
export const useJoinChatRoom = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (postId: string) => chatService.joinRoom(postId),
        onSuccess: (_, postId) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.chat.room(postId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.chat.myRooms(),
            });
        },
    });
};

/**
 * Leave chat room mutation
 */
export const useLeaveChatRoom = () => {
    const queryClient = useQueryClient();
    const clearActiveChatRoom = useChatStore((state) => state.clearActiveChatRoom);

    return useMutation({
        mutationFn: (postId: string) => chatService.leaveRoom(postId),
        onSuccess: () => {
            clearActiveChatRoom();
            queryClient.invalidateQueries({
                queryKey: queryKeys.chat.myRooms(),
            });
        },
    });
};

/**
 * Send message mutation
 */
export const useSendMessage = () => {
    const addMessage = useChatStore((state) => state.addMessage);

    return useMutation({
        mutationFn: ({ postId, data }: { postId: string; data: SendMessageRequest }) =>
            chatService.sendMessage(postId, data),
        onSuccess: (result) => {
            if (result.data) {
                addMessage(result.data);
            }
        },
    });
};

/**
 * Send media message mutation
 */
export const useSendMediaMessage = () => {
    const addMessage = useChatStore((state) => state.addMessage);

    return useMutation({
        mutationFn: ({ postId, mediaUri }: { postId: string; mediaUri: string }) =>
            chatService.sendMediaMessage(postId, mediaUri),
        onSuccess: (result) => {
            if (result.data) {
                addMessage(result.data);
            }
        },
    });
};

/**
 * Edit message mutation
 */
export const useEditMessage = () => {
    const updateMessage = useChatStore((state) => state.updateMessage);

    return useMutation({
        mutationFn: ({ messageId, text }: { messageId: string; text: string }) =>
            chatService.editMessage(messageId, text),
        onSuccess: (result, variables) => {
            if (result.data) {
                updateMessage(variables.messageId, result.data);
            }
        },
    });
};

/**
 * Delete message mutation
 */
export const useDeleteMessage = () => {
    const removeMessage = useChatStore((state) => state.removeMessage);

    return useMutation({
        mutationFn: (messageId: string) => chatService.deleteMessage(messageId),
        onSuccess: (_, messageId) => {
            removeMessage(messageId);
        },
    });
};
