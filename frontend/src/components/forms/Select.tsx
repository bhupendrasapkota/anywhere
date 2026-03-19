import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    FlatList,
    StyleSheet,
    ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

// ============================================================================
// SELECT / DROPDOWN COMPONENT
// ============================================================================

export interface SelectOption {
    label: string;
    value: string;
    icon?: keyof typeof Ionicons.glyphMap;
}

export interface SelectProps {
    label?: string;
    options: SelectOption[];
    value?: string;
    onChange: (value: string) => void;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    containerStyle?: ViewStyle;
}

export const Select: React.FC<SelectProps> = ({
    label,
    options,
    value,
    onChange,
    placeholder = 'Select option',
    error,
    disabled = false,
    containerStyle,
}) => {
    const { colors, radius, spacing, typography, inputHeight, iconSize } = useTheme();
    const [showDropdown, setShowDropdown] = useState(false);

    const selectedOption = options.find((opt) => opt.value === value);

    const handleSelect = (optionValue: string) => {
        onChange(optionValue);
        setShowDropdown(false);
    };

    return (
        <View style={[styles.container, containerStyle]}>
            {label && (
                <Text style={[styles.label, { color: colors.text, ...typography.label }]}>
                    {label}
                </Text>
            )}

            <TouchableOpacity
                style={[
                    styles.inputContainer,
                    {
                        height: inputHeight.md,
                        borderRadius: radius.md,
                        borderColor: error ? colors.error : colors.border,
                        backgroundColor: disabled ? colors.surfaceVariant : colors.surface,
                        paddingHorizontal: spacing.md,
                    },
                ]}
                onPress={() => !disabled && setShowDropdown(true)}
                disabled={disabled}
            >
                {selectedOption?.icon && (
                    <Ionicons
                        name={selectedOption.icon}
                        size={iconSize.md}
                        color={colors.textSecondary}
                        style={{ marginRight: spacing.sm }}
                    />
                )}
                <Text
                    style={[
                        styles.valueText,
                        {
                            color: selectedOption ? colors.text : colors.textTertiary,
                            flex: 1,
                        },
                    ]}
                >
                    {selectedOption?.label || placeholder}
                </Text>
                <Ionicons name="chevron-down" size={iconSize.md} color={colors.textTertiary} />
            </TouchableOpacity>

            {error && (
                <Text style={[styles.error, { color: colors.error, ...typography.caption }]}>
                    {error}
                </Text>
            )}

            <Modal visible={showDropdown} transparent animationType="fade">
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowDropdown(false)}
                >
                    <View
                        style={[
                            styles.dropdown,
                            {
                                backgroundColor: colors.card,
                                borderRadius: radius.lg,
                                borderColor: colors.border,
                            },
                        ]}
                    >
                        <FlatList
                            data={options}
                            keyExtractor={(item) => item.value}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.option,
                                        {
                                            paddingVertical: spacing.md,
                                            paddingHorizontal: spacing.base,
                                            backgroundColor:
                                                item.value === value ? colors.primaryLight : 'transparent',
                                        },
                                    ]}
                                    onPress={() => handleSelect(item.value)}
                                >
                                    {item.icon && (
                                        <Ionicons
                                            name={item.icon}
                                            size={iconSize.md}
                                            color={item.value === value ? colors.primary : colors.textSecondary}
                                            style={{ marginRight: spacing.sm }}
                                        />
                                    )}
                                    <Text
                                        style={[
                                            styles.optionText,
                                            {
                                                color: item.value === value ? colors.primary : colors.text,
                                                fontWeight: item.value === value ? '600' : '400',
                                            },
                                        ]}
                                    >
                                        {item.label}
                                    </Text>
                                    {item.value === value && (
                                        <Ionicons name="checkmark" size={iconSize.md} color={colors.primary} />
                                    )}
                                </TouchableOpacity>
                            )}
                            ItemSeparatorComponent={() => (
                                <View style={{ height: 1, backgroundColor: colors.border }} />
                            )}
                        />
                    </View>
                </TouchableOpacity>
            </Modal>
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
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
    },
    valueText: {
        fontSize: 16,
    },
    error: {
        marginTop: 4,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    dropdown: {
        maxHeight: 300,
        borderWidth: 1,
        overflow: 'hidden',
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    optionText: {
        flex: 1,
        fontSize: 16,
    },
});
