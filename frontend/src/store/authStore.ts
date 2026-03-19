import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole } from '../types';

// ============================================================================
// AUTH STORE
// ============================================================================

interface AuthState {
    // State
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isEmailVerified: boolean;

    // Actions
    setUser: (user: User | null) => void;
    setLoading: (loading: boolean) => void;
    login: (user: User) => void;
    logout: () => void;
    updateUser: (updates: Partial<User>) => void;

    // Getters
    getUserRole: () => UserRole | null;
    isAdmin: () => boolean;
    isManager: () => boolean;
    isStaff: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            isAuthenticated: false,
            isLoading: true,
            isEmailVerified: false,

            // Actions
            setUser: (user) =>
                set({
                    user,
                    isAuthenticated: !!user,
                    isEmailVerified: user?.emailVerified ?? false,
                }),

            setLoading: (isLoading) => set({ isLoading }),

            login: (user) =>
                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    isEmailVerified: user.emailVerified,
                }),

            logout: () =>
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                    isEmailVerified: false,
                }),

            updateUser: (updates) =>
                set((state) => ({
                    user: state.user ? { ...state.user, ...updates } : null,
                    isEmailVerified: updates.emailVerified ?? state.isEmailVerified,
                })),

            // Getters
            getUserRole: () => get().user?.role ?? null,

            isAdmin: () => get().user?.role === 'admin',

            isManager: () => {
                const role = get().user?.role;
                return role === 'manager' || role === 'admin';
            },

            isStaff: () => {
                const role = get().user?.role;
                return role === 'staff' || role === 'admin';
            },
        }),
        {
            name: '@funcircle/auth',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
                isEmailVerified: state.isEmailVerified,
            }),
            // Set isLoading to false after store hydrates
            onRehydrateStorage: () => (state) => {
                if (state) {
                    state.setLoading(false);
                }
            },
        }
    )
);
