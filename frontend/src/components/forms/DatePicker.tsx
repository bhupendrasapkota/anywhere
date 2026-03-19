import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Modal,
    StyleSheet,
    ViewStyle,
    Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { formatDate, formatTime } from '../../utils';

// ============================================================================
// DATE PICKER COMPONENT
// ============================================================================

export type DatePickerMode = 'date' | 'time' | 'datetime';

export interface DatePickerProps {
    label?: string;
    value?: Date;
    onChange: (date: Date) => void;
    mode?: DatePickerMode;
    minimumDate?: Date;
    maximumDate?: Date;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
    containerStyle?: ViewStyle;
}

export const DatePicker: React.FC<DatePickerProps> = ({
    label,
    value,
    onChange,
    mode = 'date',
    minimumDate,
    maximumDate,
    placeholder = 'Select date',
    error,
    disabled = false,
    containerStyle,
}) => {
    const { colors, radius, spacing, typography, inputHeight, iconSize } = useTheme();
    const [showPicker, setShowPicker] = useState(false);
    const [tempDate, setTempDate] = useState<Date>(value || new Date());

    const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (Platform.OS === 'android') {
            setShowPicker(false);
            if (event.type === 'set' && selectedDate) {
                onChange(selectedDate);
            }
        } else {
            if (selectedDate) {
                setTempDate(selectedDate);
            }
        }
    };

    const handleConfirm = () => {
        onChange(tempDate);
        setShowPicker(false);
    };

    const handleCancel = () => {
        setTempDate(value || new Date());
        setShowPicker(false);
    };

    const getDisplayValue = () => {
        if (!value) return placeholder;
        if (mode === 'date') return formatDate(value);
        if (mode === 'time') return formatTime(value);
        return `${formatDate(value)} ${formatTime(value)}`;
    };

    const getIcon = (): keyof typeof Ionicons.glyphMap => {
        if (mode === 'time') return 'time-outline';
        return 'calendar-outline';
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
                onPress={() => !disabled && setShowPicker(true)}
                disabled={disabled}
            >
                <Ionicons name={getIcon()} size={iconSize.md} color={colors.textTertiary} />
                <Text
                    style={[
                        styles.valueText,
                        {
                            color: value ? colors.text : colors.textTertiary,
                            marginLeft: spacing.sm,
                            flex: 1,
                        },
                    ]}
                >
                    {getDisplayValue()}
                </Text>
                <Ionicons name="chevron-down" size={iconSize.md} color={colors.textTertiary} />
            </TouchableOpacity>

            {error && (
                <Text style={[styles.error, { color: colors.error, ...typography.caption }]}>
                    {error}
                </Text>
            )}

            {Platform.OS === 'ios' ? (
                <Modal visible={showPicker} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
                                <TouchableOpacity onPress={handleCancel}>
                                    <Text style={{ color: colors.textSecondary }}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleConfirm}>
                                    <Text style={{ color: colors.primary, fontWeight: '600' }}>Done</Text>
                                </TouchableOpacity>
                            </View>
                            <DateTimePicker
                                value={tempDate}
                                mode={mode === 'datetime' ? 'date' : mode}
                                display="spinner"
                                onChange={handleChange}
                                minimumDate={minimumDate}
                                maximumDate={maximumDate}
                            />
                        </View>
                    </View>
                </Modal>
            ) : (
                showPicker && (
                    <DateTimePicker
                        value={value || new Date()}
                        mode={mode === 'datetime' ? 'date' : mode}
                        display="default"
                        onChange={handleChange}
                        minimumDate={minimumDate}
                        maximumDate={maximumDate}
                    />
                )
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
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
});
