import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Animated,
    Dimensions,
    Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

// ============================================================================
// TYPES
// ============================================================================
export interface ActionSheetOption {
    /** Option label */
    label: string;
    /** Option icon */
    icon?: keyof typeof Ionicons.glyphMap;
    /** Callback when option is selected */
    onPress: () => void;
    /** Whether this is a destructive action (red text) */
    destructive?: boolean;
}

export interface ActionSheetProps {
    /** Whether the action sheet is visible */
    visible: boolean;
    /** Callback when action sheet is closed */
    onClose: () => void;
    /** Title of the action sheet */
    title?: string;
    /** List of options */
    options: ActionSheetOption[];
    /** Cancel button text */
    cancelText?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================
const SCREEN_HEIGHT = Dimensions.get('window').height;
const ANIMATION_DURATION = 250;

// ============================================================================
// COMPONENT
// ============================================================================
export const ActionSheet: React.FC<ActionSheetProps> = ({
    visible,
    onClose,
    title,
    options,
    cancelText = 'Cancel',
}) => {
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const [isVisible, setIsVisible] = useState(visible);

    useEffect(() => {
        if (visible) {
            setIsVisible(true);
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: ANIMATION_DURATION,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                setIsVisible(false);
            });
        }
    }, [visible, slideAnim, fadeAnim]);

    const handleOptionPress = (option: ActionSheetOption) => {
        onClose();
        // Small delay to allow animation to complete
        setTimeout(() => option.onPress(), 150);
    };

    if (!isVisible) return null;

    return (
        <Modal
            transparent
            visible={isVisible}
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                <Pressable style={styles.backdropPress} onPress={onClose} />
            </Animated.View>

            {/* Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    {
                        transform: [{ translateY: slideAnim }],
                        paddingBottom: insets.bottom + 16,
                        backgroundColor: colors.background,
                        borderTopLeftRadius: radius.xl,
                        borderTopRightRadius: radius.xl,
                    },
                ]}
            >
                {/* Handle */}
                <View style={styles.handleContainer}>
                    <View style={[styles.handle, { backgroundColor: colors.border }]} />
                </View>

                {/* Title */}
                {title && (
                    <Text style={[styles.title, { color: colors.textSecondary }]}>
                        {title}
                    </Text>
                )}

                {/* Options */}
                <View style={styles.optionsContainer}>
                    {options.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.option,
                                {
                                    backgroundColor: colors.surface,
                                    borderTopLeftRadius: index === 0 ? radius.lg : 0,
                                    borderTopRightRadius: index === 0 ? radius.lg : 0,
                                    borderBottomLeftRadius: index === options.length - 1 ? radius.lg : 0,
                                    borderBottomRightRadius: index === options.length - 1 ? radius.lg : 0,
                                },
                                index < options.length - 1 && {
                                    borderBottomWidth: 1,
                                    borderBottomColor: colors.border,
                                },
                            ]}
                            onPress={() => handleOptionPress(option)}
                            activeOpacity={0.7}
                        >
                            {option.icon && (
                                <Ionicons
                                    name={option.icon}
                                    size={22}
                                    color={option.destructive ? colors.error : colors.text}
                                    style={styles.optionIcon}
                                />
                            )}
                            <Text
                                style={[
                                    styles.optionText,
                                    { color: option.destructive ? colors.error : colors.text },
                                ]}
                            >
                                {option.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Cancel Button */}
                <TouchableOpacity
                    style={[
                        styles.cancelButton,
                        {
                            backgroundColor: colors.surface,
                            borderRadius: radius.lg,
                        },
                    ]}
                    onPress={onClose}
                    activeOpacity={0.7}
                >
                    <Text style={[styles.cancelText, { color: colors.primary }]}>
                        {cancelText}
                    </Text>
                </TouchableOpacity>
            </Animated.View>
        </Modal>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    backdropPress: {
        flex: 1,
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 12,
        paddingTop: 8,
    },
    handleContainer: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
    },
    title: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    optionsContainer: {
        marginBottom: 8,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
    },
    optionIcon: {
        marginRight: 12,
    },
    optionText: {
        fontSize: 18,
        fontWeight: '500',
    },
    cancelButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    cancelText: {
        fontSize: 18,
        fontWeight: '600',
    },
});

export default ActionSheet;
