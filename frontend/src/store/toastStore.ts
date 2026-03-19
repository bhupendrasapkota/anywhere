import { create } from 'zustand';
import { DEFAULT_DURATION } from '../constants/config';

// ============================================================================
// TOAST STORE
// ============================================================================

export interface Toast {
    id: string;
    message: string;
}

interface ToastState {
    toasts: Toast[];
    show: (message: string, duration?: number) => void;
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
    warning: (message: string) => void;
    dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
    toasts: [],

    show: (message, duration = DEFAULT_DURATION) => {
        const id = Date.now().toString();
        set((state) => ({ toasts: [...state.toasts, { id, message }] }));

        if (duration > 0) {
            setTimeout(() => get().dismiss(id), duration);
        }
    },

    success: (message) => get().show(message),
    error: (message) => get().show(message),
    info: (message) => get().show(message),
    warning: (message) => get().show(message),

    dismiss: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        }));
    },
}));

// Convenience hook
export const useToast = () => {
    const { show, success, error, info, warning, dismiss } = useToastStore();
    return { show, success, error, info, warning, dismiss };
};
