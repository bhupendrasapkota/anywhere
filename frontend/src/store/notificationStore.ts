import { create } from 'zustand';

// ============================================================================
// NOTIFICATION STORE
// ============================================================================

interface NotificationState {
    // State
    unreadCount: number;
    hasNewNotifications: boolean;
    pushToken: string | null;
    pushEnabled: boolean;

    // Actions
    setUnreadCount: (count: number) => void;
    incrementUnreadCount: () => void;
    decrementUnreadCount: () => void;
    clearUnreadCount: () => void;
    setHasNewNotifications: (hasNew: boolean) => void;
    setPushToken: (token: string | null) => void;
    setPushEnabled: (enabled: boolean) => void;
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
    // Initial state
    unreadCount: 0,
    hasNewNotifications: false,
    pushToken: null,
    pushEnabled: true,

    // Actions
    setUnreadCount: (unreadCount) =>
        set({
            unreadCount,
            hasNewNotifications: unreadCount > 0,
        }),

    incrementUnreadCount: () =>
        set((state) => ({
            unreadCount: state.unreadCount + 1,
            hasNewNotifications: true,
        })),

    decrementUnreadCount: () =>
        set((state) => ({
            unreadCount: Math.max(0, state.unreadCount - 1),
            hasNewNotifications: state.unreadCount - 1 > 0,
        })),

    clearUnreadCount: () =>
        set({
            unreadCount: 0,
            hasNewNotifications: false,
        }),

    setHasNewNotifications: (hasNewNotifications) => set({ hasNewNotifications }),

    setPushToken: (pushToken) => set({ pushToken }),

    setPushEnabled: (pushEnabled) => set({ pushEnabled }),
}));
