import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

// ============================================================================
// TYPES
// ============================================================================
export interface HeaderWithActionProps {
    /** Screen title */
    title: string;
    /** Action button text (e.g., "Save", "Post", "Done") */
    actionText?: string;
    /** Text to show while loading (e.g., "...", "Saving...") */
    loadingText?: string;
    /** Callback when action button is pressed */
    onAction?: () => void;
    /** Callback when close/back button is pressed */
    onClose?: () => void;
    /** Whether action is in progress */
    isLoading?: boolean;
    /** Whether action button is disabled */
    isDisabled?: boolean;
    /** Close icon type: 'close' (X) or 'back' (←) */
    closeIcon?: 'close' | 'back';
    /** Whether to show action button */
    showAction?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================
export const HeaderWithAction: React.FC<HeaderWithActionProps> = ({
    title,
    actionText = 'Save',
    loadingText = '...',
    onAction,
    onClose,
    isLoading = false,
    isDisabled = false,
    closeIcon = 'close',
    showAction = true,
}) => {
    const { colors, spacing } = useTheme();
    const insets = useSafeAreaInsets();

    const isActionDisabled = isLoading || isDisabled;
    const iconName = closeIcon === 'close' ? 'close' : 'arrow-back';

    return (
        <View
            style={[
                styles.header,
                {
                    paddingTop: insets.top + spacing.sm,
                    borderBottomColor: colors.border,
                    backgroundColor: colors.background,
                },
            ]}
        >
            {/* Close/Back Button */}
            <TouchableOpacity
                style={styles.headerButton}
                onPress={onClose}
                disabled={isLoading}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Ionicons name={iconName} size={24} color={colors.text} />
            </TouchableOpacity>

            {/* Title */}
            <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                {title}
            </Text>

            {/* Action Button */}
            {showAction ? (
                <TouchableOpacity
                    style={styles.headerButton}
                    onPress={onAction}
                    disabled={isActionDisabled}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Text
                        style={[
                            styles.actionText,
                            {
                                color: isActionDisabled ? colors.textTertiary : colors.primary,
                            },
                        ]}
                    >
                        {isLoading ? loadingText : actionText}
                    </Text>
                </TouchableOpacity>
            ) : (
                <View style={styles.headerButton} />
            )}
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
    },
    headerButton: {
        width: 60,
        alignItems: 'flex-start',
    },
    headerTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: '600',
        textAlign: 'center',
    },
    actionText: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'right',
        width: 60,
    },
});

export default HeaderWithAction;
