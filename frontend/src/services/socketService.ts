/**
 * Socket Service
 * Real-time WebSocket connection for chat and notifications
 */

import { io, Socket } from 'socket.io-client';
import { API_URL } from '../constants/config';
import { getAccessToken } from '../api/client';

// ============================================================================
// SOCKET INSTANCE
// ============================================================================
let socket: Socket | null = null;

// Get socket URL from API URL (remove /api if present)
const getSocketUrl = () => {
    if (!API_URL) return '';
    return API_URL.replace('/api', '');
};

// ============================================================================
// SOCKET CONNECTION
// ============================================================================
export const connectSocket = async (): Promise<Socket | null> => {
    const token = await getAccessToken();

    if (!token) return null;
    if (socket?.connected) return socket;

    const socketUrl = getSocketUrl();
    if (!socketUrl) return null;

    socket = io(socketUrl, {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
        console.log('[Socket] Connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
        console.log('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
        console.log('[Socket] Connection error:', error.message);
    });

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getSocket = () => socket;

// ============================================================================
// CHAT ROOM OPERATIONS
// ============================================================================

// Join a chat room (uses postId as chatId)
export const joinChatRoom = (chatId: string) => {
    if (socket?.connected && chatId) {
        // Join the chat room
        socket.emit('join:chat', chatId);
        console.log('[Socket] Joining chat:', chatId);
    }
};

// Leave a chat room
export const leaveChatRoom = (chatId: string) => {
    if (socket?.connected && chatId) {
        socket.emit('leave:chat', chatId);
        console.log('[Socket] Leaving chat:', chatId);
    }
};

// ============================================================================
// TYPING INDICATORS - Using socket events
// ============================================================================

// Send typing start event
export const sendTypingStart = (chatId: string) => {
    if (socket?.connected && chatId) {
        socket.emit('typing:start', chatId);
    }
};

// Send typing stop event
export const sendTypingStop = (chatId: string) => {
    if (socket?.connected && chatId) {
        socket.emit('typing:stop', chatId);
    }
};

// Listen for typing events
export type TypingCallback = (data: { userId: string; username: string; chatId?: string }) => void;

export const onUserTyping = (callback: TypingCallback) => {
    socket?.on('user:typing', callback);
    return () => { socket?.off('user:typing', callback); };
};

export const onUserStoppedTyping = (callback: TypingCallback) => {
    socket?.on('user:stopped_typing', callback);
    return () => { socket?.off('user:stopped_typing', callback); };
};

// ============================================================================
// MESSAGE EVENTS
// ============================================================================
export type MessageCallback = (data: { message: any; roomId: string }) => void;

export const onNewMessage = (callback: MessageCallback) => {
    socket?.on('chat:message', callback);
    return () => { socket?.off('chat:message', callback); };
};

export const onMessageEdited = (callback: (data: { messageId: string; newText: string }) => void) => {
    socket?.on('chat:message_edited', callback);
    return () => { socket?.off('chat:message_edited', callback); };
};

export const onMessageDeleted = (callback: (data: { messageId: string }) => void) => {
    socket?.on('chat:message_deleted', callback);
    return () => { socket?.off('chat:message_deleted', callback); };
};

export default {
    connectSocket,
    disconnectSocket,
    getSocket,
    joinChatRoom,
    leaveChatRoom,
    sendTypingStart,
    sendTypingStop,
    onUserTyping,
    onUserStoppedTyping,
    onNewMessage,
    onMessageEdited,
    onMessageDeleted,
};
