import { create } from 'zustand';
import { ChatRoom, Message, TypingIndicator } from '../types';

// ============================================================================
// CHAT STORE
// ============================================================================

interface ChatState {
    // Active chat room state
    activeChatRoom: ChatRoom | null;
    activePostId: string | null;

    // Messages for active chat (most recent first)
    messages: Message[];
    hasMoreMessages: boolean;
    isLoadingMessages: boolean;

    // Typing indicators
    typingUsers: TypingIndicator[];

    // Connection state
    isConnected: boolean;
    connectionError: string | null;

    // Actions - Chat Room
    setActiveChatRoom: (room: ChatRoom | null, postId?: string | null) => void;
    updateChatRoom: (updates: Partial<ChatRoom>) => void;
    clearActiveChatRoom: () => void;

    // Actions - Messages
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    prependMessages: (messages: Message[]) => void;
    updateMessage: (messageId: string, updates: Partial<Message>) => void;
    removeMessage: (messageId: string) => void;
    setHasMoreMessages: (hasMore: boolean) => void;
    setLoadingMessages: (loading: boolean) => void;
    clearMessages: () => void;

    // Actions - Typing
    setTypingUser: (indicator: TypingIndicator) => void;
    removeTypingUser: (userId: string) => void;
    clearTypingUsers: () => void;

    // Actions - Connection
    setConnected: (connected: boolean) => void;
    setConnectionError: (error: string | null) => void;

    // Getters
    getMessageById: (messageId: string) => Message | undefined;
    isUserTyping: (userId: string) => boolean;
}

export const useChatStore = create<ChatState>()((set, get) => ({
    // Initial state
    activeChatRoom: null,
    activePostId: null,
    messages: [],
    hasMoreMessages: true,
    isLoadingMessages: false,
    typingUsers: [],
    isConnected: false,
    connectionError: null,

    // Actions - Chat Room
    setActiveChatRoom: (activeChatRoom, postId = null) =>
        set({
            activeChatRoom,
            activePostId: postId ?? (activeChatRoom ? String(
                typeof activeChatRoom.postId === 'string'
                    ? activeChatRoom.postId
                    : activeChatRoom.postId._id
            ) : null),
            // Clear previous chat data when switching rooms
            messages: [],
            hasMoreMessages: true,
            typingUsers: [],
        }),

    updateChatRoom: (updates) =>
        set((state) => ({
            activeChatRoom: state.activeChatRoom
                ? { ...state.activeChatRoom, ...updates }
                : null,
        })),

    clearActiveChatRoom: () =>
        set({
            activeChatRoom: null,
            activePostId: null,
            messages: [],
            hasMoreMessages: true,
            typingUsers: [],
            isLoadingMessages: false,
        }),

    // Actions - Messages
    setMessages: (messages) => set({ messages }),

    addMessage: (message) =>
        set((state) => {
            // Prevent duplicate messages
            const exists = state.messages.some((m) => m._id === message._id);
            if (exists) return state;

            // Add to beginning (most recent first)
            return { messages: [message, ...state.messages] };
        }),

    prependMessages: (newMessages) =>
        set((state) => {
            // Filter out duplicates
            const existingIds = new Set(state.messages.map((m) => m._id));
            const uniqueMessages = newMessages.filter((m) => !existingIds.has(m._id));

            // Append to end (older messages)
            return { messages: [...state.messages, ...uniqueMessages] };
        }),

    updateMessage: (messageId, updates) =>
        set((state) => ({
            messages: state.messages.map((m) =>
                m._id === messageId ? { ...m, ...updates } : m
            ),
        })),

    removeMessage: (messageId) =>
        set((state) => ({
            messages: state.messages.filter((m) => m._id !== messageId),
        })),

    setHasMoreMessages: (hasMoreMessages) => set({ hasMoreMessages }),

    setLoadingMessages: (isLoadingMessages) => set({ isLoadingMessages }),

    clearMessages: () => set({ messages: [], hasMoreMessages: true }),

    // Actions - Typing
    setTypingUser: (indicator) =>
        set((state) => {
            // Remove existing entry for this user first
            const filtered = state.typingUsers.filter(
                (t) => t.userId !== indicator.userId
            );

            // Only add if user is typing
            if (indicator.isTyping) {
                return { typingUsers: [...filtered, indicator] };
            }
            return { typingUsers: filtered };
        }),

    removeTypingUser: (userId) =>
        set((state) => ({
            typingUsers: state.typingUsers.filter((t) => t.userId !== userId),
        })),

    clearTypingUsers: () => set({ typingUsers: [] }),

    // Actions - Connection
    setConnected: (isConnected) =>
        set({
            isConnected,
            connectionError: isConnected ? null : get().connectionError,
        }),

    setConnectionError: (connectionError) =>
        set({ connectionError, isConnected: false }),

    // Getters
    getMessageById: (messageId) => get().messages.find((m) => m._id === messageId),

    isUserTyping: (userId) => get().typingUsers.some((t) => t.userId === userId && t.isTyping),
}));
