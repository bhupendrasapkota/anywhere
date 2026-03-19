/**
 * useChatSocket Hook
 * Real-time socket connection for chat room
 */

import { useEffect, useState, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
    connectSocket,
    getSocket,
    joinChatRoom,
    leaveChatRoom,
    sendTypingStart,
    sendTypingStop,
    onUserTyping,
    onUserStoppedTyping,
    onNewMessage,
} from '../services/socketService';

interface TypingUser {
    userId: string;
    username: string;
}

export const useChatSocket = (chatId: string | undefined) => {
    const queryClient = useQueryClient();
    const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
    const [isConnected, setIsConnected] = useState(false);
    const typingTimeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());
    const localTypingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!chatId) return;

        let cleanup: (() => void) | undefined;

        // Connect socket (async)
        const initSocket = async () => {
            const socket = await connectSocket();
            if (!socket) return;

            setIsConnected(socket.connected);

            // Join chat room
            joinChatRoom(chatId);

            // Listen for typing events
            const unsubTyping = onUserTyping((data) => {
                setTypingUsers((prev) => {
                    if (prev.some((u) => u.userId === data.userId)) return prev;
                    return [...prev, { userId: data.userId, username: data.username }];
                });

                const prevTimeout = typingTimeoutsRef.current.get(data.userId);
                if (prevTimeout) clearTimeout(prevTimeout);

                const timeout = setTimeout(() => {
                    setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
                    typingTimeoutsRef.current.delete(data.userId);
                }, 3000);
                typingTimeoutsRef.current.set(data.userId, timeout);
            });

            const unsubStoppedTyping = onUserStoppedTyping((data) => {
                setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
                const timeout = typingTimeoutsRef.current.get(data.userId);
                if (timeout) {
                    clearTimeout(timeout);
                    typingTimeoutsRef.current.delete(data.userId);
                }
            });

            const unsubNewMessage = onNewMessage(() => {
                queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
            });

            cleanup = () => {
                leaveChatRoom(chatId);
                unsubTyping();
                unsubStoppedTyping();
                unsubNewMessage();
                typingTimeoutsRef.current.forEach((t) => clearTimeout(t));
                typingTimeoutsRef.current.clear();
            };
        };

        initSocket();

        return () => {
            if (cleanup) cleanup();
        };
    }, [chatId, queryClient]);

    // Send typing indicator via socket
    const handleTyping = useCallback(() => {
        if (!chatId) return;

        // Send typing start
        sendTypingStart(chatId);

        // Clear previous timeout
        if (localTypingTimeoutRef.current) {
            clearTimeout(localTypingTimeoutRef.current);
        }

        // Set timeout to send stop typing
        localTypingTimeoutRef.current = setTimeout(() => {
            sendTypingStop(chatId);
        }, 2000);
    }, [chatId]);

    // Format typing text
    const typingText = typingUsers.length > 0
        ? typingUsers.length === 1
            ? `${typingUsers[0].username} is typing...`
            : typingUsers.length === 2
                ? `${typingUsers[0].username} and ${typingUsers[1].username} are typing...`
                : `${typingUsers[0].username} and ${typingUsers.length - 1} others are typing...`
        : null;

    return {
        typingUsers,
        typingText,
        isConnected,
        handleTyping,
    };
};

export default useChatSocket;
