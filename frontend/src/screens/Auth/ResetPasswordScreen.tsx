import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { Button, Input } from '../../components';
import { authService } from '../../services';
import { useToast } from '../../store';
import { isRequired, isValidPassword, isValid6DigitCode, ValidationMessages } from '../../helpers';
import { getErrorMessage } from '../../constants';

// ============================================================================
// RESET PASSWORD SCREEN
// ============================================================================
type ResetPasswordScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ResetPassword'>;
type ResetPasswordScreenRouteProp = RouteProp<AuthStackParamList, 'ResetPassword'>;

export const ResetPasswordScreen: React.FC = () => {
    const navigation = useNavigation<ResetPasswordScreenNavigationProp>();
    const route = useRoute<ResetPasswordScreenRouteProp>();
    const { colors, typography } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const email = route.params?.email || '';

    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async () => {
        // Validate code
        if (!isRequired(code)) {
            toast.error(ValidationMessages.required('Reset code'));
            return;
        }
        if (!isValid6DigitCode(code)) {
            toast.error(ValidationMessages.code);
            return;
        }

        // Validate password
        if (!isRequired(password)) {
            toast.error(ValidationMessages.required('Password'));
            return;
        }
        if (!isValidPassword(password)) {
            toast.error(ValidationMessages.password);
            return;
        }
        if (password !== confirmPassword) {
            toast.error(ValidationMessages.passwordMatch);
            return;
        }

        setIsSubmitting(true);

        try {
            await authService.resetPassword({ code, newPassword: password });
            setIsSuccess(true);
            toast.success('Password reset successfully!');
        } catch (err: any) {
            toast.error(getErrorMessage(err?.response?.status, err?.response?.data?.message, err?.code));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.successContainer, { paddingTop: insets.top + 60 }]}>
                    <View style={[styles.successIcon, { backgroundColor: colors.successLight }]}>
                        <Ionicons name="checkmark-circle" size={56} color={colors.success} />
                    </View>
                    <Text style={[styles.successTitle, { color: colors.text }, typography.h2]}>Password Reset!</Text>
                    <Text style={[styles.successText, { color: colors.textSecondary }]}>
                        Your password has been successfully reset. You can now sign in with your new password.
                    </Text>
                    <Button variant="gradient" size="lg" style={{ marginTop: 40 }} onPress={() => navigation.navigate('Login')}>
                        Sign In
                    </Button>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Back Button */}
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                            <Ionicons name="lock-open-outline" size={36} color={colors.primary} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }, typography.h2]}>Reset Password</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Enter the 6-digit code sent to{'\n'}
                            <Text style={{ color: colors.primary, fontWeight: '600' }}>{email}</Text>
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <Input
                            label="Reset Code"
                            placeholder="Enter 6-digit code"
                            value={code}
                            onChangeText={setCode}
                            keyboardType="number-pad"
                            maxLength={6}
                            leftIcon="key-outline"
                        />

                        <Input
                            label="New Password"
                            placeholder="Enter new password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            leftIcon="lock-closed-outline"
                            hint="8+ chars, uppercase, lowercase, number, special"
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            leftIcon="lock-closed-outline"
                        />

                        <Button variant="gradient" size="lg" fullWidth loading={isSubmitting} onPress={handleSubmit} style={{ marginTop: 8 }}>
                            Reset Password
                        </Button>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: 24,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    title: {
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    form: {},
    successContainer: {
        flex: 1,
        paddingHorizontal: 24,
        alignItems: 'center',
    },
    successIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    successTitle: {
        marginBottom: 12,
        textAlign: 'center',
    },
    successText: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
});

export default ResetPasswordScreen;
