// ============================================================================
// SPACING & SIZING SYSTEM
// ============================================================================

// Base spacing unit (4px)
const BASE = 4;

// Spacing Scale
export const SPACING = {
    none: 0,
    xs: BASE,           // 4
    sm: BASE * 2,       // 8
    md: BASE * 3,       // 12
    base: BASE * 4,     // 16
    lg: BASE * 5,       // 20
    xl: BASE * 6,       // 24
    '2xl': BASE * 8,    // 32
    '3xl': BASE * 10,   // 40
    '4xl': BASE * 12,   // 48
    '5xl': BASE * 16,   // 64
} as const;

// Border Radius
export const RADIUS = {
    none: 0,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
} as const;

// Icon Sizes
export const ICON_SIZE = {
    xs: 12,
    sm: 16,
    md: 20,
    base: 24,
    lg: 28,
    xl: 32,
    '2xl': 40,
    '3xl': 48,
} as const;

// Avatar Sizes
export const AVATAR_SIZE = {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
    '2xl': 80,
    '3xl': 120,
} as const;

// Button Heights
export const BUTTON_HEIGHT = {
    sm: 36,
    md: 44,
    lg: 52,
} as const;

// Input Heights
export const INPUT_HEIGHT = {
    sm: 40,
    md: 48,
    lg: 56,
} as const;

// Screen Padding
export const SCREEN_PADDING = {
    horizontal: SPACING.base,   // 16
    vertical: SPACING.lg,       // 20
} as const;

// Card Padding
export const CARD_PADDING = {
    sm: SPACING.md,      // 12
    md: SPACING.base,    // 16
    lg: SPACING.xl,      // 24
} as const;

// Shadow Presets
export const SHADOWS = {
    none: {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0,
    },
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
        elevation: 12,
    },
} as const;

// Z-Index
export const Z_INDEX = {
    base: 0,
    dropdown: 100,
    sticky: 200,
    modal: 300,
    popover: 400,
    toast: 500,
} as const;
