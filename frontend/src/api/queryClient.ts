import { QueryClient } from '@tanstack/react-query';

// ============================================================================
// QUERY CLIENT CONFIGURATION
// ============================================================================

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Data is considered fresh for 5 minutes
            staleTime: 5 * 60 * 1000,

            // Cache data for 30 minutes
            gcTime: 30 * 60 * 1000,

            // Retry failed requests 2 times
            retry: 2,

            // Retry delay doubles each attempt (1s, 2s)
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

            // Refetch when window regains focus
            refetchOnWindowFocus: true,

            // Refetch when reconnecting to network
            refetchOnReconnect: true,

            // Don't refetch on mount if data is fresh
            refetchOnMount: true,
        },
        mutations: {
            // Retry mutations once
            retry: 1,
        },
    },
});

// ============================================================================
// QUERY KEYS - Centralized for consistency
// ============================================================================

export const queryKeys = {
    // Auth
    auth: {
        me: ['auth', 'me'] as const,
    },

    // Users
    users: {
        all: ['users'] as const,
        me: ['users', 'me'] as const,
        stats: ['users', 'stats'] as const,
        blocked: ['users', 'blocked'] as const,
        nearby: (lat: number, lon: number, radius?: number) =>
            ['users', 'nearby', { lat, lon, radius }] as const,
        byId: (id: string) => ['users', id] as const,
        byUsername: (username: string) => ['users', 'username', username] as const,
    },

    // Posts
    posts: {
        all: ['posts'] as const,
        feed: (page?: number) => ['posts', 'feed', { page }] as const,
        nearby: (lat: number, lon: number, radius?: number) =>
            ['posts', 'nearby', { lat, lon, radius }] as const,
        trending: (page?: number) => ['posts', 'trending', { page }] as const,
        upcoming: (page?: number) => ['posts', 'upcoming', { page }] as const,
        byCategory: (category: string, page?: number) =>
            ['posts', 'category', category, { page }] as const,
        byUser: (userId: string, page?: number) =>
            ['posts', 'user', userId, { page }] as const,
        byId: (id: string) => ['posts', id] as const,
        search: (query: string) => ['posts', 'search', query] as const,
        map: (lat: number, lon: number) => ['posts', 'map', { lat, lon }] as const,
    },

    // Interactions
    interactions: {
        myInterested: (page?: number) => ['interactions', 'interested', { page }] as const,
        myAttending: (page?: number) => ['interactions', 'attending', { page }] as const,
        interestedUsers: (postId: string) => ['interactions', postId, 'interested'] as const,
        attendingUsers: (postId: string) => ['interactions', postId, 'attending'] as const,
    },

    // Check-ins
    checkIns: {
        myHistory: (page?: number) => ['checkins', 'history', { page }] as const,
        byPost: (postId: string) => ['checkins', 'post', postId] as const,
        count: (postId: string) => ['checkins', 'count', postId] as const,
    },

    // Tickets
    tickets: {
        my: (page?: number) => ['tickets', 'my', { page }] as const,
        byId: (id: string) => ['tickets', id] as const,
        available: (eventId: string) => ['tickets', 'available', eventId] as const,
        eventTickets: (eventId: string) => ['tickets', 'event', eventId] as const,
        analytics: (eventId: string) => ['tickets', 'analytics', eventId] as const,
    },

    // Chat
    chat: {
        myRooms: (page?: number) => ['chat', 'rooms', { page }] as const,
        room: (postId: string) => ['chat', 'room', postId] as const,
        messages: (postId: string, page?: number) =>
            ['chat', 'messages', postId, { page }] as const,
        participants: (postId: string) => ['chat', 'participants', postId] as const,
    },

    // Notifications
    notifications: {
        all: (page?: number) => ['notifications', { page }] as const,
        unread: ['notifications', 'unread'] as const,
    },

    // Reports
    reports: {
        my: (page?: number) => ['reports', 'my', { page }] as const,
        all: (status?: string, page?: number) =>
            ['reports', 'all', { status, page }] as const,
        byId: (id: string) => ['reports', id] as const,
        stats: ['reports', 'stats'] as const,
        pending: ['reports', 'pending'] as const,
    },

    // Staff
    staff: {
        myAssignments: ['staff', 'assignments'] as const,
        eventStaff: (eventId: string) => ['staff', 'event', eventId] as const,
        eventCheckIns: (eventId: string) => ['staff', 'checkins', eventId] as const,
        eventTickets: (eventId: string) => ['staff', 'tickets', eventId] as const,
    },

    // Admin
    admin: {
        users: (params?: object) => ['admin', 'users', params] as const,
        analytics: {
            overview: ['admin', 'analytics', 'overview'] as const,
            users: (days?: number) => ['admin', 'analytics', 'users', { days }] as const,
            posts: (days?: number) => ['admin', 'analytics', 'posts', { days }] as const,
            revenue: (days?: number) => ['admin', 'analytics', 'revenue', { days }] as const,
            geo: ['admin', 'analytics', 'geo'] as const,
        },
        activityLogs: (page?: number, action?: string) =>
            ['admin', 'activity', { page, action }] as const,
        sessions: (page?: number) => ['admin', 'sessions', { page }] as const,
    },
} as const;
