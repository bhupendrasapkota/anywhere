import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../theme';

// ============================================================================
// BADGE COMPONENT
// ============================================================================

export type BadgeVariant = 'primary' | 'secondary' | 'tertiary' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
    children: React.ReactNode;
    variant?: BadgeVariant;
    size?: BadgeSize;
    outlined?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    outlined = false,
    style,
    textStyle,
}) => {
    const { colors, radius } = useTheme();

    const getColors = () => {
        switch (variant) {
            case 'primary':
                return { bg: colors.primary, text: colors.textOnPrimary, border: colors.primary };
            case 'secondary':
                return { bg: colors.secondary, text: colors.textOnSecondary, border: colors.secondary };
            case 'tertiary':
                return { bg: colors.tertiary, text: colors.textOnTertiary, border: colors.tertiary };
            case 'success':
                return { bg: colors.successLight, text: colors.success, border: colors.success };
            case 'warning':
                return { bg: colors.warningLight, text: colors.warning, border: colors.warning };
            case 'error':
                return { bg: colors.errorLight, text: colors.error, border: colors.error };
            case 'info':
                return { bg: colors.infoLight, text: colors.info, border: colors.info };
            default:
                return { bg: colors.primary, text: colors.textOnPrimary, border: colors.primary };
        }
    };

    const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
        switch (size) {
            case 'sm':
                return {
                    container: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.xs },
                    text: { fontSize: 10 },
                };
            case 'md':
                return {
                    container: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
                    text: { fontSize: 12 },
                };
            case 'lg':
                return {
                    container: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md },
                    text: { fontSize: 14 },
                };
            default:
                return {
                    container: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
                    text: { fontSize: 12 },
                };
        }
    };

    const badgeColors = getColors();
    const sizeStyles = getSizeStyles();

    const containerStyle: ViewStyle = {
        ...sizeStyles.container,
        backgroundColor: outlined ? 'transparent' : badgeColors.bg,
        borderWidth: outlined ? 1 : 0,
        borderColor: badgeColors.border,
        alignSelf: 'flex-start',
    };

    const textColor = outlined ? badgeColors.border : badgeColors.text;

    return (
        <View style={[containerStyle, style]}>
            <Text style={[sizeStyles.text, { color: textColor, fontWeight: '600' }, textStyle]}>
                {children}
            </Text>
        </View>
    );
};

// ============================================================================
// NOTIFICATION BADGE (DOT/COUNT)
// ============================================================================

export interface NotificationBadgeProps {
    count?: number;
    showDot?: boolean;
    maxCount?: number;
    style?: ViewStyle;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
    count = 0,
    showDot = false,
    maxCount = 99,
    style,
}) => {
    const { colors } = useTheme();

    if (count === 0 && !showDot) return null;

    if (showDot) {
        return (
            <View
                style={[
                    styles.dot,
                    { backgroundColor: colors.error },
                    style,
                ]}
            />
        );
    }

    const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

    return (
        <View style={[styles.countBadge, { backgroundColor: colors.error }, style]}>
            <Text style={styles.countText}>{displayCount}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        position: 'absolute',
        top: -2,
        right: -2,
    },
    countBadge: {
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
        position: 'absolute',
        top: -6,
        right: -6,
    },
    countText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '700',
    },
});
