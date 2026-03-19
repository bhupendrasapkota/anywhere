
import { ALL_MESSAGE_TYPES } from '../constants/enums';

// Type derived from constants
export type MessageType = (typeof ALL_MESSAGE_TYPES)[number];

// ============================================================================
// CHAT ROOM
// ============================================================================

// Last message subdocument
export interface ChatRoomLastMessage {
    content?: string;
    senderId?: string;
    senderName?: string;
    timestamp?: string;
}

// Full ChatRoom interface
export interface ChatRoom {
    _id: string;
    postId: string | ChatRoomPost;
    participantCount: number;
    maxParticipants: number;
    lastMessage?: ChatRoomLastMessage;
    isActive: boolean;
    expiresAt: string;
    createdAt: string;
}

// Populated post on chat room
export interface ChatRoomPost {
    _id: string;
    content: {
        title: string;
    };
    authorId: string;
}

// ============================================================================
// MESSAGE
// ============================================================================

// Message content subdocument
export interface MessageContent {
    text?: string;
    media?: {
        url?: string;
        publicId?: string;
        thumbnailUrl?: string;
    };
}

// Full Message interface
export interface Message {
    _id: string;
    chatRoomId: string;
    senderId: string;
    senderName: string;
    senderAvatar?: string;
    messageType: MessageType;
    content: MessageContent;
    isDeleted: boolean;
    deletedAt?: string;
    readByCount: number;
    createdAt: string;
}

// ============================================================================
// CHAT PARTICIPANT
// ============================================================================

// Full ChatParticipant interface
export interface ChatParticipant {
    _id: string;
    chatRoomId: string;
    userId: string | ChatParticipantUser;
    joinedAt: string;
    lastSeenAt?: string;
    lastMessageReadId?: string;
    unreadCount: number;
    isActive: boolean;
    leftAt?: string;
}

// Populated user on participant
export interface ChatParticipantUser {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}

// Typing indicator
export interface TypingIndicator {
    userId: string;
    username: string;
    isTyping: boolean;
}
