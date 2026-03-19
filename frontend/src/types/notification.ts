
import {
    ALL_NOTIFICATION_TYPES,
    ALL_PRIORITIES,
} from '../constants/enums';

// Types derived from constants
export type NotificationType = (typeof ALL_NOTIFICATION_TYPES)[number];
export type NotificationPriority = (typeof ALL_PRIORITIES)[number];

// Notification data subdocument
export interface NotificationData {
    title: string;
    message: string;
    actorId?: string;
    actorName?: string;
    actorAvatar?: string;
    postId?: string;
    actionUrl?: string;
}

// Full Notification interface
export interface Notification {
    _id: string;
    recipientId: string;
    notificationType: NotificationType;
    data: NotificationData;
    priority: NotificationPriority;
    isRead: boolean;
    readAt?: string;
    pushSent: boolean;
    pushSentAt?: string;
    expiresAt: string;
    createdAt: string;
}

// Unread count response
export interface UnreadNotificationCount {
    count: number;
}

// Push notification subscription
export interface PushSubscription {
    token: string;
    platform: 'ios' | 'android' | 'web';
}
