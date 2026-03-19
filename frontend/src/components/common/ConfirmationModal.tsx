import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Pressable,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

const SHEET_HEIGHT = 350;

// ============================================================================
// CONFIRMATION MODAL - Smooth bottom sheet confirmation dialog
// ============================================================================

interface ConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    icon?: keyof typeof Ionicons.glyphMap;
    loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    visible,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'danger',
    icon,
    loading = false,
}) => {
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();

    // Track if modal should be shown (for animation)
    const [isVisible, setIsVisible] = useState(visible);

    // Animation values
    const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Handle visibility changes with animation
    useEffect(() => {
        if (visible) {
            setIsVisible(true);
            // Slide up and fade in - smooth, no bounce
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            // Slide down and fade out, then hide modal
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SHEET_HEIGHT,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start(() => {
                setIsVisible(false);
            });
        }
    }, [visible, slideAnim, fadeAnim]);

    // Get colors based on type
    const getTypeColors = () => {
        switch (type) {
            case 'danger':
                return { bg: colors.errorLight, color: colors.error, icon: icon || 'warning-outline' };
            case 'warning':
                return { bg: colors.warningLight, color: colors.warning, icon: icon || 'alert-circle-outline' };
            case 'info':
            default:
                return { bg: colors.primaryLight, color: colors.primary, icon: icon || 'information-circle-outline' };
        }
    };

    const typeColors = getTypeColors();

    // Don't render if not visible
    if (!isVisible) return null;

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Backdrop with fade */}
                <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
                </Animated.View>

                {/* Bottom Sheet with slide */}
                <Animated.View
                    style={[
                        styles.sheet,
                        {
                            backgroundColor: colors.background,
                            borderTopLeftRadius: radius.xl,
                            borderTopRightRadius: radius.xl,
                            paddingBottom: Math.max(insets.bottom, 24),
                            transform: [{ translateY: slideAnim }],
                        }
                    ]}
                >
                    {/* Handle Bar */}
                    <View style={styles.handleContainer}>
                        <View style={[styles.handle, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Icon */}
                    <View style={[styles.iconContainer, { backgroundColor: typeColors.bg }]}>
                        <Ionicons name={typeColors.icon} size={32} color={typeColors.color} />
                    </View>

                    {/* Title */}
                    <Text style={[styles.title, { color: colors.text }]}>
                        {title}
                    </Text>

                    {/* Message */}
                    <Text style={[styles.message, { color: colors.textSecondary }]}>
                        {message}
                    </Text>

                    {/* Buttons */}
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: colors.surface }]}
                            onPress={onClose}
                            disabled={loading}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                                {cancelText}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: typeColors.color }]}
                            onPress={onConfirm}
                            disabled={loading}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.confirmButtonText}>
                                {loading ? 'Please wait...' : confirmText}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    sheet: {
        padding: 24,
        paddingTop: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 20,
    },
    handleContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 16,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 8,
    },
    message: {
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
        paddingHorizontal: 8,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
        width: '100%',
    },
    button: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    confirmButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});

export default ConfirmationModal;
