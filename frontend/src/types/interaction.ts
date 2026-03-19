
import { ALL_INTERACTION_TYPES } from '../constants/enums';

// Type derived from constants
export type InteractionType = (typeof ALL_INTERACTION_TYPES)[number];

// Full PostInteraction interface
export interface PostInteraction {
    _id: string;
    userId: string;
    postId: string;
    interactionType: InteractionType;
    isFirstView: boolean;
    createdAt: string;
}

// User's interaction status on a post
export interface UserInteractionStatus {
    isViewed: boolean;
    isInterested: boolean;
    isAttending: boolean;
}

// Interaction user (for lists)
export interface InteractionUser {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}

// ============================================================================
// BLOCKED USER
// ============================================================================

// Full BlockedUser interface
export interface BlockedUser {
    _id: string;
    userId: string;
    blockedUserId: string | BlockedUserDetails;
    createdAt: string;
    updatedAt: string;
}

// Populated blocked user details
export interface BlockedUserDetails {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}
