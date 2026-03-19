import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle,
    TouchableOpacityProps,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';

// ============================================================================
// BUTTON COMPONENT
// ============================================================================

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'gradient';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<TouchableOpacityProps, 'style'> {
    children: React.ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    loading?: boolean;
    disabled?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    style,
    textStyle,
    ...props
}) => {
    const { colors, buttonHeight, radius } = useTheme();

    const isDisabled = disabled || loading;

    // Get button styles based on variant
    const getButtonStyles = (): ViewStyle => {
        const baseStyle: ViewStyle = {
            height: buttonHeight[size],
            borderRadius: radius.md,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: size === 'sm' ? 12 : size === 'md' ? 16 : 24,
            opacity: isDisabled ? 0.5 : 1,
        };

        if (fullWidth) {
            baseStyle.width = '100%';
        }

        switch (variant) {
            case 'primary':
                return {
                    ...baseStyle,
                    backgroundColor: colors.primary,
                };
            case 'secondary':
                return {
                    ...baseStyle,
                    backgroundColor: colors.secondary,
                };
            case 'tertiary':
                return {
                    ...baseStyle,
                    backgroundColor: colors.tertiary,
                };
            case 'outline':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                    borderWidth: 1.5,
                    borderColor: colors.primary,
                };
            case 'ghost':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                };
            case 'gradient':
                return {
                    ...baseStyle,
                    backgroundColor: 'transparent',
                };
            default:
                return baseStyle;
        }
    };

    // Get text styles based on variant
    const getTextStyles = (): TextStyle => {
        const baseTextStyle: TextStyle = {
            fontSize: size === 'sm' ? 14 : size === 'md' ? 16 : 18,
            fontWeight: '600',
            textAlign: 'center',
        };

        switch (variant) {
            case 'primary':
                return { ...baseTextStyle, color: colors.textOnPrimary };
            case 'secondary':
                return { ...baseTextStyle, color: colors.textOnSecondary };
            case 'tertiary':
                return { ...baseTextStyle, color: colors.textOnTertiary };
            case 'outline':
            case 'ghost':
                return { ...baseTextStyle, color: colors.primary };
            case 'gradient':
                return { ...baseTextStyle, color: '#ffffff' };
            default:
                return baseTextStyle;
        }
    };

    const buttonStyles = getButtonStyles();
    const textStyles = getTextStyles();

    const content = (
        <>
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'outline' || variant === 'ghost' ? colors.primary : '#ffffff'}
                />
            ) : (
                <>
                    {leftIcon && <>{leftIcon}</>}
                    <Text style={[textStyles, leftIcon ? { marginLeft: 8 } : undefined, rightIcon ? { marginRight: 8 } : undefined, textStyle]}>
                        {children}
                    </Text>
                    {rightIcon && <>{rightIcon}</>}
                </>
            )}
        </>
    );

    if (variant === 'gradient') {
        return (
            <TouchableOpacity disabled={isDisabled} activeOpacity={0.8} {...props}>
                <LinearGradient
                    colors={[colors.gradientPrimary[0], colors.gradientPrimary[1]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[buttonStyles, style]}
                >
                    {content}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            style={[buttonStyles, style]}
            disabled={isDisabled}
            activeOpacity={0.8}
            {...props}
        >
            {content}
        </TouchableOpacity>
    );
};
