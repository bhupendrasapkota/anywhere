import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

// ============================================================================
// CHECKBOX COMPONENT
// ============================================================================

export interface CheckboxProps {
    label?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
    error?: string;
    style?: ViewStyle;
}

export const Checkbox: React.FC<CheckboxProps> = ({
    label,
    checked,
    onChange,
    disabled = false,
    error,
    style,
}) => {
    const { colors, radius, spacing, typography } = useTheme();

    return (
        <View style={[styles.container, style]}>
            <TouchableOpacity
                style={styles.row}
                onPress={() => !disabled && onChange(!checked)}
                disabled={disabled}
                activeOpacity={0.7}
            >
                <View
                    style={[
                        styles.checkbox,
                        {
                            borderRadius: radius.xs,
                            borderColor: error ? colors.error : checked ? colors.primary : colors.border,
                            backgroundColor: checked ? colors.primary : 'transparent',
                            opacity: disabled ? 0.5 : 1,
                        },
                    ]}
                >
                    {checked && (
                        <Text style={styles.checkmark}>✓</Text>
                    )}
                </View>
                {label && (
                    <Text
                        style={[
                            styles.label,
                            {
                                color: disabled ? colors.textTertiary : colors.text,
                                marginLeft: spacing.sm,
                                ...typography.body,
                            },
                        ]}
                    >
                        {label}
                    </Text>
                )}
            </TouchableOpacity>
            {error && (
                <Text style={[styles.error, { color: colors.error, ...typography.caption }]}>
                    {error}
                </Text>
            )}
        </View>
    );
};

// ============================================================================
// RADIO BUTTON COMPONENT
// ============================================================================

export interface RadioOption {
    label: string;
    value: string;
}

export interface RadioGroupProps {
    label?: string;
    options: RadioOption[];
    value?: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    error?: string;
    horizontal?: boolean;
    style?: ViewStyle;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
    label,
    options,
    value,
    onChange,
    disabled = false,
    error,
    horizontal = false,
    style,
}) => {
    const { colors, spacing, typography } = useTheme();

    return (
        <View style={[styles.container, style]}>
            {label && (
                <Text style={[styles.groupLabel, { color: colors.text, ...typography.label }]}>
                    {label}
                </Text>
            )}
            <View style={[styles.optionsContainer, horizontal && styles.horizontal]}>
                {options.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        style={[styles.radioRow, { marginVertical: spacing.xs }]}
                        onPress={() => !disabled && onChange(option.value)}
                        disabled={disabled}
                        activeOpacity={0.7}
                    >
                        <View
                            style={[
                                styles.radio,
                                {
                                    borderColor:
                                        error
                                            ? colors.error
                                            : option.value === value
                                                ? colors.primary
                                                : colors.border,
                                    opacity: disabled ? 0.5 : 1,
                                },
                            ]}
                        >
                            {option.value === value && (
                                <View
                                    style={[
                                        styles.radioInner,
                                        { backgroundColor: colors.primary },
                                    ]}
                                />
                            )}
                        </View>
                        <Text
                            style={[
                                styles.radioLabel,
                                {
                                    color: disabled ? colors.textTertiary : colors.text,
                                    marginLeft: spacing.sm,
                                    marginRight: horizontal ? spacing.lg : 0,
                                    ...typography.body,
                                },
                            ]}
                        >
                            {option.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
            {error && (
                <Text style={[styles.error, { color: colors.error, ...typography.caption }]}>
                    {error}
                </Text>
            )}
        </View>
    );
};

// ============================================================================
// SWITCH / TOGGLE COMPONENT
// ============================================================================

export interface SwitchProps {
    label?: string;
    value: boolean;
    onChange: (value: boolean) => void;
    disabled?: boolean;
    style?: ViewStyle;
}

export const Switch: React.FC<SwitchProps> = ({
    label,
    value,
    onChange,
    disabled = false,
    style,
}) => {
    const { colors, spacing, typography, radius } = useTheme();

    return (
        <TouchableOpacity
            style={[styles.switchContainer, style]}
            onPress={() => !disabled && onChange(!value)}
            disabled={disabled}
            activeOpacity={0.7}
        >
            {label && (
                <Text
                    style={[
                        styles.switchLabel,
                        {
                            color: disabled ? colors.textTertiary : colors.text,
                            ...typography.body,
                        },
                    ]}
                >
                    {label}
                </Text>
            )}
            <View
                style={[
                    styles.track,
                    {
                        backgroundColor: value ? colors.primary : colors.border,
                        borderRadius: radius.full,
                        opacity: disabled ? 0.5 : 1,
                    },
                ]}
            >
                <View
                    style={[
                        styles.thumb,
                        {
                            backgroundColor: '#ffffff',
                            borderRadius: radius.full,
                            transform: [{ translateX: value ? 20 : 0 }],
                        },
                    ]}
                />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 22,
        height: 22,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkmark: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
    label: {},
    error: {
        marginTop: 4,
    },
    groupLabel: {
        marginBottom: 8,
    },
    optionsContainer: {},
    horizontal: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    radioRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    radio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    radioLabel: {},
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    switchLabel: {
        flex: 1,
    },
    track: {
        width: 50,
        height: 30,
        padding: 3,
    },
    thumb: {
        width: 24,
        height: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
});
