import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    ViewStyle,
    TextStyle,
    TextInputProps,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

// ============================================================================
// INPUT COMPONENT
// ============================================================================

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    error?: string;
    hint?: string;
    size?: InputSize;
    leftIcon?: keyof typeof Ionicons.glyphMap;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    onRightIconPress?: () => void;
    containerStyle?: ViewStyle;
    inputStyle?: TextStyle;
    disabled?: boolean;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    hint,
    size = 'md',
    leftIcon,
    rightIcon,
    onRightIconPress,
    containerStyle,
    inputStyle,
    disabled = false,
    secureTextEntry,
    ...props
}) => {
    const { colors, inputHeight, radius, spacing, typography, iconSize } = useTheme();
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isPassword = secureTextEntry !== undefined;
    const showPassword = isPassword && !isPasswordVisible;

    const getBorderColor = () => {
        if (error) return colors.error;
        if (isFocused) return colors.borderFocused;
        return colors.border;
    };

    const inputContainerStyle: ViewStyle = {
        height: inputHeight[size],
        borderWidth: 1.5,
        borderColor: getBorderColor(),
        borderRadius: radius.md,
        backgroundColor: disabled ? colors.surfaceVariant : colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && (
                <Text style={[styles.label, { color: colors.text, ...typography.label }]}>
                    {label}
                </Text>
            )}

            <View style={inputContainerStyle}>
                {leftIcon && (
                    <Ionicons
                        name={leftIcon}
                        size={iconSize.md}
                        color={colors.textTertiary}
                        style={styles.leftIcon}
                    />
                )}

                <TextInput
                    style={[
                        styles.input,
                        {
                            color: colors.text,
                            fontSize: size === 'sm' ? 14 : 16,
                        },
                        inputStyle,
                    ]}
                    placeholderTextColor={colors.textTertiary}
                    editable={!disabled}
                    secureTextEntry={showPassword}
                    onFocus={(e) => {
                        setIsFocused(true);
                        props.onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setIsFocused(false);
                        props.onBlur?.(e);
                    }}
                    {...props}
                />

                {isPassword && (
                    <TouchableOpacity
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                        style={styles.rightIcon}
                    >
                        <Ionicons
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={iconSize.md}
                            color={colors.textTertiary}
                        />
                    </TouchableOpacity>
                )}

                {!isPassword && rightIcon && (
                    <TouchableOpacity
                        onPress={onRightIconPress}
                        disabled={!onRightIconPress}
                        style={styles.rightIcon}
                    >
                        <Ionicons
                            name={rightIcon}
                            size={iconSize.md}
                            color={colors.textTertiary}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {(error || hint) && (
                <Text
                    style={[
                        styles.helperText,
                        {
                            color: error ? colors.error : colors.textSecondary,
                            ...typography.caption,
                        },
                    ]}
                >
                    {error || hint}
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        marginBottom: 6,
    },
    input: {
        flex: 1,
        height: '100%',
    },
    leftIcon: {
        marginRight: 10,
    },
    rightIcon: {
        marginLeft: 10,
        padding: 4,
    },
    helperText: {
        marginTop: 4,
    },
});
