// ============================================================================
// FUNCIRCLE COLOR THEME
// Based on logo colors: Pink, Teal, Purple with Black/White
// ============================================================================

// Primary Brand Colors (from logo)
export const BRAND_COLORS = {
    pink: '#ff9bd5',
    teal: '#95ece0',
    purple: '#b88ef2',
} as const;

// Theme Colors Interface
export interface ThemeColors {
    // Primary
    primary: string;
    primaryLight: string;
    primaryDark: string;

    // Secondary
    secondary: string;
    secondaryLight: string;
    secondaryDark: string;

    // Tertiary
    tertiary: string;
    tertiaryLight: string;
    tertiaryDark: string;

    // Backgrounds
    background: string;
    surface: string;
    surfaceVariant: string;
    card: string;

    // Text
    text: string;
    textSecondary: string;
    textTertiary: string;
    textOnPrimary: string;
    textOnSecondary: string;
    textOnTertiary: string;

    // Borders
    border: string;
    borderLight: string;
    borderFocused: string;

    // Status Colors
    success: string;
    successLight: string;
    warning: string;
    warningLight: string;
    error: string;
    errorLight: string;
    info: string;
    infoLight: string;

    // Overlay
    overlay: string;
    overlayLight: string;

    // Gradients
    gradientPrimary: readonly [string, string];
    gradientSecondary: readonly [string, string];
    gradientAccent: readonly [string, string];
}

// Light Theme Colors
export const LIGHT_THEME: ThemeColors = {
    // Primary (Pink - main action color)
    primary: '#ff9bd5',
    primaryLight: '#ffcce8',
    primaryDark: '#e87abc',

    // Secondary (Teal - accent color)
    secondary: '#95ece0',
    secondaryLight: '#c5f5ef',
    secondaryDark: '#6dd4c7',

    // Tertiary (Purple - highlights)
    tertiary: '#b88ef2',
    tertiaryLight: '#d4bff7',
    tertiaryDark: '#9a6de0',

    // Backgrounds
    background: '#ffffff',
    surface: '#f8f9fa',
    surfaceVariant: '#f0f2f5',
    card: '#ffffff',

    // Text
    text: '#1a1a1a',
    textSecondary: '#6b7280',
    textTertiary: '#9ca3af',
    textOnPrimary: '#ffffff',
    textOnSecondary: '#1a1a1a',
    textOnTertiary: '#ffffff',

    // Borders
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    borderFocused: '#ff9bd5',

    // Status Colors
    success: '#22c55e',
    successLight: '#dcfce7',
    warning: '#f59e0b',
    warningLight: '#fef3c7',
    error: '#ef4444',
    errorLight: '#fee2e2',
    info: '#3b82f6',
    infoLight: '#dbeafe',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',

    // Gradients
    gradientPrimary: ['#ff9bd5', '#b88ef2'],
    gradientSecondary: ['#95ece0', '#b88ef2'],
    gradientAccent: ['#ff9bd5', '#95ece0'],
};

// Dark Theme Colors
export const DARK_THEME: ThemeColors = {
    // Primary (Pink - slightly desaturated for dark mode)
    primary: '#ff9bd5',
    primaryLight: '#ffcce8',
    primaryDark: '#cc7cab',

    // Secondary (Teal)
    secondary: '#95ece0',
    secondaryLight: '#b8f2ea',
    secondaryDark: '#6dd4c7',

    // Tertiary (Purple)
    tertiary: '#b88ef2',
    tertiaryLight: '#cba8f5',
    tertiaryDark: '#9a6de0',

    // Backgrounds
    background: '#0a0a0a',
    surface: '#1a1a1a',
    surfaceVariant: '#262626',
    card: '#1f1f1f',

    // Text
    text: '#f9fafb',
    textSecondary: '#9ca3af',
    textTertiary: '#6b7280',
    textOnPrimary: '#1a1a1a',
    textOnSecondary: '#1a1a1a',
    textOnTertiary: '#ffffff',

    // Borders
    border: '#374151',
    borderLight: '#4b5563',
    borderFocused: '#ff9bd5',

    // Status Colors
    success: '#4ade80',
    successLight: '#166534',
    warning: '#fbbf24',
    warningLight: '#854d0e',
    error: '#f87171',
    errorLight: '#991b1b',
    info: '#60a5fa',
    infoLight: '#1e40af',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.7)',
    overlayLight: 'rgba(0, 0, 0, 0.5)',

    // Gradients
    gradientPrimary: ['#ff9bd5', '#b88ef2'],
    gradientSecondary: ['#95ece0', '#b88ef2'],
    gradientAccent: ['#ff9bd5', '#95ece0'],
};

