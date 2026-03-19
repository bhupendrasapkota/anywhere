import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { useToast } from '../../store';
import { authService } from '../../services';
import { HeaderWithAction } from '../../components';
import { getErrorMessage, MIN_PASSWORD_LENGTH } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type ChangePasswordScreenNavigationProp = NativeStackNavigationProp<
    ProfileStackParamList,
    'ChangePassword'
>;

// ============================================================================
// COMPONENT
// ============================================================================
export const ChangePasswordScreen: React.FC = () => {
    const navigation = useNavigation<ChangePasswordScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    // =========================================================================
    // STATE
    // =========================================================================
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<{
        currentPassword?: string;
        newPassword?: string;
        confirmPassword?: string;
    }>({});

    // =========================================================================
    // VALIDATION
    // =========================================================================
    const validateForm = (): boolean => {
        const newErrors: typeof errors = {};

        if (!currentPassword) {
            newErrors.currentPassword = 'Current password is required';
        }

        if (!newPassword) {
            newErrors.newPassword = 'New password is required';
        } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
            newErrors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
        } else if (newPassword === currentPassword) {
            newErrors.newPassword = 'New password must be different from current';
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your new password';
        } else if (confirmPassword !== newPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const isFormValid =
        currentPassword.length > 0 &&
        newPassword.length >= MIN_PASSWORD_LENGTH &&
        confirmPassword === newPassword &&
        newPassword !== currentPassword;

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleSubmit = useCallback(async () => {
        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            await authService.changePassword(currentPassword, newPassword);
            toast.success('Password changed successfully');
            navigation.goBack();
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { status?: number; data?: { message?: string } };
                code?: string;
            };
            const errorMessage = getErrorMessage(
                axiosError?.response?.status,
                axiosError?.response?.data?.message,
                axiosError?.code
            );
            toast.error(errorMessage);

            // If it's a wrong current password error
            if (axiosError?.response?.status === 401) {
                setErrors({ currentPassword: 'Incorrect current password' });
            }
        } finally {
            setIsSubmitting(false);
        }
    }, [currentPassword, newPassword, confirmPassword, navigation, toast]);

    // =========================================================================
    // RENDER INPUT
    // =========================================================================
    const renderPasswordInput = (
        label: string,
        value: string,
        onChange: (text: string) => void,
        showPassword: boolean,
        toggleShow: () => void,
        error?: string,
        placeholder?: string
    ) => (
        <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor: colors.surface,
                        borderColor: error ? colors.error : colors.border,
                        borderRadius: radius.md,
                    },
                ]}
            >
                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={value}
                    onChangeText={(text) => {
                        onChange(text);
                        if (error) setErrors({});
                    }}
                    placeholder={placeholder || label}
                    placeholderTextColor={colors.textTertiary}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                />
                <TouchableOpacity
                    onPress={toggleShow}
                    style={styles.eyeButton}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={colors.textSecondary}
                    />
                </TouchableOpacity>
            </View>
            {error && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                    {error}
                </Text>
            )}
        </View>
    );

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <HeaderWithAction
                title="Change Password"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 20 },
                ]}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Info */}
                <View
                    style={[
                        styles.infoCard,
                        { backgroundColor: colors.surface, borderRadius: radius.lg },
                    ]}
                >
                    <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                        Choose a strong password with at least {MIN_PASSWORD_LENGTH} characters.
                        Use a mix of letters, numbers, and symbols.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {renderPasswordInput(
                        'Current Password',
                        currentPassword,
                        setCurrentPassword,
                        showCurrentPassword,
                        () => setShowCurrentPassword(!showCurrentPassword),
                        errors.currentPassword,
                        'Enter your current password'
                    )}

                    {renderPasswordInput(
                        'New Password',
                        newPassword,
                        setNewPassword,
                        showNewPassword,
                        () => setShowNewPassword(!showNewPassword),
                        errors.newPassword,
                        'Enter your new password'
                    )}

                    {renderPasswordInput(
                        'Confirm New Password',
                        confirmPassword,
                        setConfirmPassword,
                        showConfirmPassword,
                        () => setShowConfirmPassword(!showConfirmPassword),
                        errors.confirmPassword,
                        'Re-enter your new password'
                    )}
                </View>

                {/* Password Requirements */}
                <View style={styles.requirements}>
                    <Text style={[styles.requirementsTitle, { color: colors.textSecondary }]}>
                        Password Requirements:
                    </Text>
                    {[
                        { text: `At least ${MIN_PASSWORD_LENGTH} characters`, met: newPassword.length >= MIN_PASSWORD_LENGTH },
                        { text: 'Different from current password', met: newPassword.length > 0 && newPassword !== currentPassword },
                        { text: 'Passwords match', met: confirmPassword.length > 0 && confirmPassword === newPassword },
                    ].map((req, index) => (
                        <View key={index} style={styles.requirementRow}>
                            <Ionicons
                                name={req.met ? 'checkmark-circle' : 'ellipse-outline'}
                                size={16}
                                color={req.met ? colors.success : colors.textTertiary}
                            />
                            <Text
                                style={[
                                    styles.requirementText,
                                    { color: req.met ? colors.success : colors.textTertiary },
                                ]}
                            >
                                {req.text}
                            </Text>
                        </View>
                    ))}
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        {
                            backgroundColor: isFormValid ? colors.primary : colors.border,
                            borderRadius: radius.md,
                        },
                    ]}
                    onPress={handleSubmit}
                    disabled={!isFormValid || isSubmitting}
                    activeOpacity={0.8}
                >
                    <Text style={[styles.submitButtonText, { color: isFormValid ? '#fff' : colors.textTertiary }]}>
                        {isSubmitting ? 'Changing...' : 'Change Password'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },

    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },

    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        gap: 12,
        marginBottom: 24,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },

    form: {
        gap: 20,
        marginBottom: 24,
    },

    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        paddingHorizontal: 16,
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 14,
    },
    eyeButton: {
        padding: 4,
    },
    errorText: {
        fontSize: 12,
        marginLeft: 4,
    },

    requirements: {
        marginBottom: 24,
    },
    requirementsTitle: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 12,
        marginLeft: 4,
    },
    requirementRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
        marginLeft: 4,
    },
    requirementText: {
        fontSize: 13,
    },

    submitButton: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});

export default ChangePasswordScreen;
