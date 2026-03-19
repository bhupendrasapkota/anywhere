import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { useTheme } from '../../theme';

// ============================================================================
// CARD COMPONENT
// ============================================================================

export type CardVariant = 'elevated' | 'outlined' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends Omit<TouchableOpacityProps, 'style'> {
    children: React.ReactNode;
    variant?: CardVariant;
    padding?: CardPadding;
    style?: ViewStyle;
    pressable?: boolean;
}

export const Card: React.FC<CardProps> = ({
    children,
    variant = 'elevated',
    padding = 'md',
    style,
    pressable = false,
    onPress,
    ...props
}) => {
    const { colors, radius, shadows, cardPadding } = useTheme();

    const getCardStyles = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            borderRadius: radius.lg,
            backgroundColor: colors.card,
            padding: padding === 'none' ? 0 : cardPadding[padding],
        };

        switch (variant) {
            case 'elevated':
                return {
                    ...baseStyle,
                    ...shadows.md,
                };
            case 'outlined':
                return {
                    ...baseStyle,
                    borderWidth: 1,
                    borderColor: colors.border,
                };
            case 'filled':
                return {
                    ...baseStyle,
                    backgroundColor: colors.surfaceVariant,
                };
            default:
                return baseStyle;
        }
    };

    const cardStyles = getCardStyles();

    if (pressable || onPress) {
        return (
            <TouchableOpacity
                style={[cardStyles, style]}
                onPress={onPress}
                activeOpacity={0.9}
                {...props}
            >
                {children}
            </TouchableOpacity>
        );
    }

    return <View style={[cardStyles, style]}>{children}</View>;
};
