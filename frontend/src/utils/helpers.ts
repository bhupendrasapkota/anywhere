import {
    EMAIL_REGEX,
    PASSWORD_REGEX,
    USERNAME_REGEX,
    MIN_PASSWORD_LENGTH,
} from '../constants';

// ============================================================================
// DATE & TIME UTILITIES
// ============================================================================

/**
 * Format date to relative time (e.g., "2 hours ago")
 * Handles edge cases and invalid dates
 */
export const formatRelativeTime = (date: string | Date | undefined | null): string => {
    if (!date) return '';

    try {
        const now = new Date();
        const then = new Date(date);

        // Check for invalid date
        if (isNaN(then.getTime())) return '';

        const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

        // Future date
        if (seconds < 0) {
            const absSeconds = Math.abs(seconds);
            if (absSeconds < 60) return 'In a moment';
            if (absSeconds < 3600) return `In ${Math.floor(absSeconds / 60)}m`;
            if (absSeconds < 86400) return `In ${Math.floor(absSeconds / 3600)}h`;
            if (absSeconds < 604800) return `In ${Math.floor(absSeconds / 86400)}d`;
            return then.toLocaleDateString();
        }

        // Past date
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
        if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;

        return then.toLocaleDateString();
    } catch {
        return '';
    }
};

/**
 * Format date to readable string
 */
export const formatDate = (
    date: string | Date | undefined | null,
    options?: Intl.DateTimeFormatOptions
): string => {
    if (!date) return '';

    try {
        const dateObj = new Date(date);
        if (isNaN(dateObj.getTime())) return '';

        const defaultOptions: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            ...options,
        };
        return dateObj.toLocaleDateString(undefined, defaultOptions);
    } catch {
        return '';
    }
};

/**
 * Format time (12-hour format)
 */
export const formatTime = (date: string | Date | undefined | null): string => {
    if (!date) return '';

    try {
        const dateObj = new Date(date);
        if (isNaN(dateObj.getTime())) return '';

        return dateObj.toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    } catch {
        return '';
    }
};

/**
 * Format event date range (handles same day and multi-day events)
 */
export const formatEventDateRange = (
    start: string | Date | undefined | null,
    end: string | Date | undefined | null
): string => {
    if (!start || !end) return '';

    try {
        const startDate = new Date(start);
        const endDate = new Date(end);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return '';

        const sameDay = startDate.toDateString() === endDate.toDateString();

        if (sameDay) {
            return `${formatDate(start)} • ${formatTime(start)} - ${formatTime(end)}`;
        }

        return `${formatDate(start)} ${formatTime(start)} - ${formatDate(end)} ${formatTime(end)}`;
    } catch {
        return '';
    }
};

/**
 * Check if date is in the past
 */
export const isPastDate = (date: string | Date | undefined | null): boolean => {
    if (!date) return false;
    try {
        return new Date(date).getTime() < Date.now();
    } catch {
        return false;
    }
};

/**
 * Check if date is today
 */
export const isToday = (date: string | Date | undefined | null): boolean => {
    if (!date) return false;
    try {
        return new Date(date).toDateString() === new Date().toDateString();
    } catch {
        return false;
    }
};

// ============================================================================
// NUMBER & CURRENCY UTILITIES
// ============================================================================

/**
 * Format number with K/M suffix (e.g., 1500 -> "1.5K")
 */
export const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null || isNaN(num)) return '0';

    if (num >= 1000000) {
        const formatted = (num / 1000000).toFixed(1);
        return formatted.endsWith('.0') ? `${Math.floor(num / 1000000)}M` : `${formatted}M`;
    }
    if (num >= 1000) {
        const formatted = (num / 1000).toFixed(1);
        return formatted.endsWith('.0') ? `${Math.floor(num / 1000)}K` : `${formatted}K`;
    }
    return num.toString();
};

/**
 * Format distance in meters to readable string
 */
export const formatDistance = (meters: number | undefined | null): string => {
    if (meters === undefined || meters === null || isNaN(meters)) return '';
    if (meters < 0) return '';

    if (meters < 1000) {
        return `${Math.round(meters)}m`;
    }
    const km = meters / 1000;
    return km >= 10 ? `${Math.round(km)}km` : `${km.toFixed(1)}km`;
};

/**
 * Format currency with proper symbol
 */
export const formatCurrency = (
    amount: number | undefined | null,
    currency: string = 'NPR'
): string => {
    if (amount === undefined || amount === null || isNaN(amount)) return '';

    try {
        return new Intl.NumberFormat('en-NP', {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount);
    } catch {
        // Fallback for unsupported currencies
        return `${currency} ${amount.toFixed(2)}`;
    }
};

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Truncate text with ellipsis
 */
export const truncateText = (
    text: string | undefined | null,
    maxLength: number
): string => {
    if (!text) return '';
    if (maxLength <= 0) return '';
    if (text.length <= maxLength) return text;

    // Try to break at word boundary
    const truncated = text.substring(0, maxLength - 3);
    const lastSpace = truncated.lastIndexOf(' ');

    if (lastSpace > maxLength * 0.7) {
        return truncated.substring(0, lastSpace) + '...';
    }
    return truncated + '...';
};

/**
 * Generate initials from name (max 2 characters)
 */
export const getInitials = (name: string | undefined | null): string => {
    if (!name || typeof name !== 'string') return '?';

    const trimmed = name.trim();
    if (!trimmed) return '?';

    const words = trimmed.split(/\s+/).filter(Boolean);

    if (words.length === 0) return '?';
    if (words.length === 1) return words[0].charAt(0).toUpperCase();

    return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
};

/**
 * Capitalize first letter of each word
 */
export const capitalizeWords = (text: string | undefined | null): string => {
    if (!text) return '';
    return text
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

/**
 * Slugify text for URLs
 */
export const slugify = (text: string | undefined | null): string => {
    if (!text) return '';
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
};

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Validate email format
 */
export const isValidEmail = (email: string | undefined | null): boolean => {
    if (!email || typeof email !== 'string') return false;
    return EMAIL_REGEX.test(email.trim());
};

/**
 * Validate password strength
 * Requirements: 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
 */
export const isValidPassword = (password: string | undefined | null): boolean => {
    if (!password || typeof password !== 'string') return false;
    if (password.length < MIN_PASSWORD_LENGTH) return false;
    return PASSWORD_REGEX.test(password);
};

/**
 * Get password strength level (0-4)
 */
export const getPasswordStrength = (password: string | undefined | null): number => {
    if (!password) return 0;

    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[@$!%*?&#]/.test(password)) strength++;

    return Math.min(strength, 4);
};

/**
 * Validate username format (3-30 chars, alphanumeric + underscore)
 */
export const isValidUsername = (username: string | undefined | null): boolean => {
    if (!username || typeof username !== 'string') return false;
    return USERNAME_REGEX.test(username);
};

// ============================================================================
// FUNCTION UTILITIES
// ============================================================================

/**
 * Debounce function - delays execution until after wait period
 */
export const debounce = <T extends (...args: Parameters<T>) => ReturnType<T>>(
    func: T,
    wait: number
): ((...args: Parameters<T>) => void) => {
    let timeout: ReturnType<typeof setTimeout> | null = null;

    return (...args: Parameters<T>) => {
        if (timeout) clearTimeout(timeout);
        timeout = setTimeout(() => {
            func(...args);
        }, wait);
    };
};

/**
 * Throttle function - limits execution to once per wait period
 */
export const throttle = <T extends (...args: Parameters<T>) => ReturnType<T>>(
    func: T,
    wait: number
): ((...args: Parameters<T>) => void) => {
    let lastTime = 0;

    return (...args: Parameters<T>) => {
        const now = Date.now();
        if (now - lastTime >= wait) {
            lastTime = now;
            func(...args);
        }
    };
};

/**
 * Sleep for specified milliseconds
 */
export const sleep = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

// ============================================================================
// ID & RANDOM UTILITIES
// ============================================================================

/**
 * Generate unique ID (for temporary keys, not database IDs)
 */
export const generateId = (): string => {
    return `${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 9)}`;
};

/**
 * Generate random color from string (for avatars)
 */
export const stringToColor = (str: string | undefined | null): string => {
    if (!str) return '#6366f1'; // Default indigo

    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colors = [
        '#ef4444', '#f97316', '#f59e0b', '#eab308',
        '#84cc16', '#22c55e', '#10b981', '#14b8a6',
        '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
        '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
    ];

    return colors[Math.abs(hash) % colors.length];
};

// ============================================================================
// LOCATION UTILITIES
// ============================================================================

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in meters
 */
export const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number => {
    const R = 6371000; // Earth's radius in meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};
