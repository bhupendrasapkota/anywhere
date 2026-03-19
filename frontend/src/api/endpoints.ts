// API endpoint constants
export const endpoints = {
    // Auth
    auth: {
        register: '/auth/register',
        login: '/auth/login',
        logout: '/auth/logout',
        refresh: '/auth/refresh',
        forgotPassword: '/auth/forgot-password',
        resetPassword: '/auth/reset-password',
        verifyEmail: '/auth/verify-email',
        changePassword: '/auth/change-password',
        resendVerification: '/auth/resend-verification',
        me: '/auth/me',
    },

    // Users
    users: {
        me: '/users/me',
        delete: '/users/me',
        location: '/users/me/location',
        settings: '/users/me/settings',
        avatar: '/users/me/avatar',
        stats: '/users/me/stats',
        block: (userId: string) => `/users/me/block/${userId}`,
        unblock: (userId: string) => `/users/me/block/${userId}`,
        blocked: '/users/me/blocked',
        nearby: '/users/nearby',
        byUsername: (username: string) => `/users/username/${username}`,
        byId: (userId: string) => `/users/${userId}`,
    },

    // Posts
    posts: {
        create: '/posts',
        nearby: '/posts/nearby',
        search: '/posts/search',
        map: '/posts/map',
        feed: '/posts/feed',
        trending: '/posts/events/trending',
        upcoming: '/posts/events/upcoming',
        byCategory: (category: string) => `/posts/events/category/${category}`,
        byUser: (userId: string) => `/posts/user/${userId}`,
        byId: (postId: string) => `/posts/${postId}`,
        update: (postId: string) => `/posts/${postId}`,
        delete: (postId: string) => `/posts/${postId}`,
        expire: (postId: string) => `/posts/${postId}/expire`,
        hide: (postId: string) => `/posts/${postId}/hide`,
        unhide: (postId: string) => `/posts/${postId}/unhide`,
        media: (postId: string) => `/posts/${postId}/media`,
        removeMedia: (postId: string, mediaId: string) => `/posts/${postId}/media/${mediaId}`,
    },

    // Interactions
    interactions: {
        myInterested: '/interactions/me/interested',
        myAttending: '/interactions/me/attending',
        view: (postId: string) => `/interactions/${postId}/view`,
        interested: (postId: string) => `/interactions/${postId}/interested`,
        attending: (postId: string) => `/interactions/${postId}/attending`,
        interestedUsers: (postId: string) => `/interactions/${postId}/interested`,
        attendingUsers: (postId: string) => `/interactions/${postId}/attending`,
        status: (postId: string) => `/interactions/${postId}/status`,
    },

    // Check-ins
    checkIns: {
        myHistory: '/checkins/me/history',
        checkIn: (postId: string) => `/checkins/${postId}`,
        byPost: (postId: string) => `/checkins/${postId}`,
        count: (postId: string) => `/checkins/${postId}/count`,
        verify: (checkInId: string) => `/checkins/${checkInId}/verify`,
    },

    // Tickets
    tickets: {
        my: '/tickets/me',
        webhook: '/tickets/payment/webhook',
        available: (eventId: string) => `/tickets/event/${eventId}/available`,
        purchase: (eventId: string) => `/tickets/${eventId}/purchase`,
        byId: (ticketId: string) => `/tickets/${ticketId}`,
        verify: (ticketId: string) => `/tickets/${ticketId}/verify`,
        transfer: (ticketId: string) => `/tickets/${ticketId}/transfer`,
        cancel: (ticketId: string) => `/tickets/${ticketId}/cancel`,
        eventTickets: (eventId: string) => `/tickets/event/${eventId}`,
        analytics: (eventId: string) => `/tickets/event/${eventId}/analytics`,
    },

    // Chat
    chat: {
        myRooms: '/chat/me/rooms',
        room: (postId: string) => `/chat/${postId}/room`,
        join: (postId: string) => `/chat/${postId}/join`,
        leave: (postId: string) => `/chat/${postId}/leave`,
        typing: (postId: string) => `/chat/${postId}/typing`,
        messages: (postId: string) => `/chat/${postId}/messages`,
        participants: (postId: string) => `/chat/${postId}/participants`,
        editMessage: (messageId: string) => `/chat/messages/${messageId}`,
        deleteMessage: (messageId: string) => `/chat/messages/${messageId}`,
    },

    // Notifications
    notifications: {
        list: '/notifications',
        unread: '/notifications/unread',
        readAll: '/notifications/read-all',
        clearAll: '/notifications',
        read: (notificationId: string) => `/notifications/${notificationId}/read`,
        delete: (notificationId: string) => `/notifications/${notificationId}`,
        subscribe: '/notifications/subscribe',
        unsubscribe: '/notifications/unsubscribe',
    },

    // Reports
    reports: {
        create: '/reports',
        myReports: '/reports/me/submitted',
        pending: '/reports/pending',
        stats: '/reports/stats',
        list: '/reports',
        byId: (reportId: string) => `/reports/${reportId}`,
        resolve: (reportId: string) => `/reports/${reportId}/resolve`,
        dismiss: (reportId: string) => `/reports/${reportId}/dismiss`,
    },

    // Staff
    staff: {
        myAssignments: '/staff/me/assignments',
        assign: (eventId: string) => `/staff/events/${eventId}/assign`,
        remove: (eventId: string, userId: string) => `/staff/events/${eventId}/remove/${userId}`,
        eventStaff: (eventId: string) => `/staff/events/${eventId}`,
        eventCheckIns: (eventId: string) => `/staff/events/${eventId}/checkins`,
        eventTickets: (eventId: string) => `/staff/events/${eventId}/tickets`,
    },

    // Admin
    admin: {
        users: '/admin/users',
        userDetails: (userId: string) => `/admin/users/${userId}`,
        suspend: (userId: string) => `/admin/users/${userId}/suspend`,
        unsuspend: (userId: string) => `/admin/users/${userId}/unsuspend`,
        ban: (userId: string) => `/admin/users/${userId}/ban`,
        changeRole: (userId: string) => `/admin/users/${userId}/role`,
        analyticsOverview: '/admin/analytics/overview',
        analyticsUsers: '/admin/analytics/users',
        analyticsPosts: '/admin/analytics/posts',
        analyticsRevenue: '/admin/analytics/revenue',
        analyticsGeo: '/admin/analytics/geo',
        broadcast: '/admin/broadcast',
        activityLogs: '/admin/activity-logs',
        sessions: '/admin/sessions/active',
        terminateSession: (sessionId: string) => `/admin/sessions/${sessionId}`,
        deletePost: (postId: string) => `/admin/posts/${postId}`,
    },
};
