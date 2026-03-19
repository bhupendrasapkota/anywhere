import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// UI STORE
// ============================================================================

type ThemeMode = 'light' | 'dark' | 'system';

interface UIState {
    // State
    theme: ThemeMode;
    isOnboardingComplete: boolean;
    isFirstLaunch: boolean;
    activeTab: string;

    // Loading states
    globalLoading: boolean;
    loadingMessage: string | null;

    // Modal states
    isReportModalVisible: boolean;
    reportTarget: { type: 'post' | 'user' | 'message'; id: string } | null;

    // Actions
    setTheme: (theme: ThemeMode) => void;
    setOnboardingComplete: (complete: boolean) => void;
    setFirstLaunch: (isFirst: boolean) => void;
    setActiveTab: (tab: string) => void;
    setGlobalLoading: (loading: boolean, message?: string | null) => void;
    showReportModal: (type: 'post' | 'user' | 'message', id: string) => void;
    hideReportModal: () => void;
}

export const useUIStore = create<UIState>()(
    persist(
        (set) => ({
            // Initial state
            theme: 'system',
            isOnboardingComplete: false,
            isFirstLaunch: true,
            activeTab: 'HomeTab',
            globalLoading: false,
            loadingMessage: null,
            isReportModalVisible: false,
            reportTarget: null,

            // Actions
            setTheme: (theme) => set({ theme }),

            setOnboardingComplete: (isOnboardingComplete) => set({ isOnboardingComplete }),

            setFirstLaunch: (isFirstLaunch) => set({ isFirstLaunch }),

            setActiveTab: (activeTab) => set({ activeTab }),

            setGlobalLoading: (globalLoading, loadingMessage = null) =>
                set({ globalLoading, loadingMessage }),

            showReportModal: (type, id) =>
                set({
                    isReportModalVisible: true,
                    reportTarget: { type, id },
                }),

            hideReportModal: () =>
                set({
                    isReportModalVisible: false,
                    reportTarget: null,
                }),
        }),
        {
            name: '@funcircle/ui',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                theme: state.theme,
                isOnboardingComplete: state.isOnboardingComplete,
                isFirstLaunch: state.isFirstLaunch,
            }),
        }
    )
);
