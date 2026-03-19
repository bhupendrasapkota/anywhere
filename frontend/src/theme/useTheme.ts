// ============================================================================
// THEME HOOK - Access theme based on current mode
// ============================================================================

import { Appearance } from 'react-native';
import { useUIStore } from '../store';
import { LIGHT_THEME, DARK_THEME, ThemeColors } from './colors';
import { TYPOGRAPHY } from './typography';
import { SPACING, RADIUS, SHADOWS, ICON_SIZE, AVATAR_SIZE, BUTTON_HEIGHT, INPUT_HEIGHT, SCREEN_PADDING, CARD_PADDING } from './spacing';

export interface Theme {
    colors: ThemeColors;
    typography: typeof TYPOGRAPHY;
    spacing: typeof SPACING;
    radius: typeof RADIUS;
    shadows: typeof SHADOWS;
    iconSize: typeof ICON_SIZE;
    avatarSize: typeof AVATAR_SIZE;
    buttonHeight: typeof BUTTON_HEIGHT;
    inputHeight: typeof INPUT_HEIGHT;
    screenPadding: typeof SCREEN_PADDING;
    cardPadding: typeof CARD_PADDING;
    isDark: boolean;
}

/**
 * Get current theme based on UI store setting
 */
export const useTheme = (): Theme => {
    const themeSetting = useUIStore((state) => state.theme);

    // Determine if dark mode
    let isDark = false;
    if (themeSetting === 'system') {
        isDark = Appearance.getColorScheme() === 'dark';
    } else {
        isDark = themeSetting === 'dark';
    }

    return {
        colors: isDark ? DARK_THEME : LIGHT_THEME,
        typography: TYPOGRAPHY,
        spacing: SPACING,
        radius: RADIUS,
        shadows: SHADOWS,
        iconSize: ICON_SIZE,
        avatarSize: AVATAR_SIZE,
        buttonHeight: BUTTON_HEIGHT,
        inputHeight: INPUT_HEIGHT,
        screenPadding: SCREEN_PADDING,
        cardPadding: CARD_PADDING,
        isDark,
    };
};

/**
 * Get theme colors directly (for non-hook contexts)
 */
export const getTheme = (isDark: boolean): Theme => ({
    colors: isDark ? DARK_THEME : LIGHT_THEME,
    typography: TYPOGRAPHY,
    spacing: SPACING,
    radius: RADIUS,
    shadows: SHADOWS,
    iconSize: ICON_SIZE,
    avatarSize: AVATAR_SIZE,
    buttonHeight: BUTTON_HEIGHT,
    inputHeight: INPUT_HEIGHT,
    screenPadding: SCREEN_PADDING,
    cardPadding: CARD_PADDING,
    isDark,
});
