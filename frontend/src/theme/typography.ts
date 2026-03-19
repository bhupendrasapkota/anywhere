// ============================================================================
// TYPOGRAPHY SYSTEM
// ============================================================================

import { Platform } from 'react-native';

// Font Family
export const FONT_FAMILY = {
    regular: Platform.select({
        ios: 'System',
        android: 'Roboto',
        default: 'System',
    }),
    medium: Platform.select({
        ios: 'System',
        android: 'Roboto-Medium',
        default: 'System',
    }),
    semiBold: Platform.select({
        ios: 'System',
        android: 'Roboto-Medium',
        default: 'System',
    }),
    bold: Platform.select({
        ios: 'System',
        android: 'Roboto-Bold',
        default: 'System',
    }),
} as const;

// Font Weights
export const FONT_WEIGHT = {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
};

// Font Sizes
export const FONT_SIZE = {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
} as const;

// Line Heights (relative to font size)
export const LINE_HEIGHT = {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
} as const;

// Typography Presets
export const TYPOGRAPHY = {
    // Headings
    h1: {
        fontSize: FONT_SIZE['4xl'],
        fontWeight: FONT_WEIGHT.bold,
        lineHeight: FONT_SIZE['4xl'] * LINE_HEIGHT.tight,
    },
    h2: {
        fontSize: FONT_SIZE['3xl'],
        fontWeight: FONT_WEIGHT.bold,
        lineHeight: FONT_SIZE['3xl'] * LINE_HEIGHT.tight,
    },
    h3: {
        fontSize: FONT_SIZE['2xl'],
        fontWeight: FONT_WEIGHT.semiBold,
        lineHeight: FONT_SIZE['2xl'] * LINE_HEIGHT.tight,
    },
    h4: {
        fontSize: FONT_SIZE.xl,
        fontWeight: FONT_WEIGHT.semiBold,
        lineHeight: FONT_SIZE.xl * LINE_HEIGHT.tight,
    },
    h5: {
        fontSize: FONT_SIZE.lg,
        fontWeight: FONT_WEIGHT.medium,
        lineHeight: FONT_SIZE.lg * LINE_HEIGHT.normal,
    },

    // Body Text
    bodyLarge: {
        fontSize: FONT_SIZE.md,
        fontWeight: FONT_WEIGHT.regular,
        lineHeight: FONT_SIZE.md * LINE_HEIGHT.relaxed,
    },
    body: {
        fontSize: FONT_SIZE.base,
        fontWeight: FONT_WEIGHT.regular,
        lineHeight: FONT_SIZE.base * LINE_HEIGHT.relaxed,
    },
    bodySmall: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.regular,
        lineHeight: FONT_SIZE.sm * LINE_HEIGHT.relaxed,
    },

    // Labels & Captions
    label: {
        fontSize: FONT_SIZE.base,
        fontWeight: FONT_WEIGHT.medium,
        lineHeight: FONT_SIZE.base * LINE_HEIGHT.normal,
    },
    labelSmall: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
        lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    },
    caption: {
        fontSize: FONT_SIZE.xs,
        fontWeight: FONT_WEIGHT.regular,
        lineHeight: FONT_SIZE.xs * LINE_HEIGHT.normal,
    },

    // Button Text
    button: {
        fontSize: FONT_SIZE.md,
        fontWeight: FONT_WEIGHT.semiBold,
        lineHeight: FONT_SIZE.md * LINE_HEIGHT.normal,
    },
    buttonSmall: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
        lineHeight: FONT_SIZE.sm * LINE_HEIGHT.normal,
    },
} as const;
