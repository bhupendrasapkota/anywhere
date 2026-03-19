import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { Button, Input } from '../../components';
import { authService } from '../../services';
import { useToast } from '../../store';
import { isRequired, isValidEmail, ValidationMessages } from '../../helpers';
import { getErrorMessage } from '../../constants';

// ============================================================================
// FORGOT PASSWORD SCREEN
// ============================================================================
type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC = () => {
    const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
    const { colors, typography } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async () => {
        if (!isRequired(email)) {
            toast.error(ValidationMessages.required('Email'));
            return;
        }
        if (!isValidEmail(email)) {
            toast.error(ValidationMessages.email);
            return;
        }

        setIsSubmitting(true);

        try {
            await authService.forgotPassword(email);
            setIsSuccess(true);
            toast.success('Reset code sent to your email!');
        } catch (err: any) {
            toast.error(getErrorMessage(err?.response?.status, err?.response?.data?.message, err?.code));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={[styles.successContainer, { paddingTop: insets.top + 40 }]}>
                    <View style={[styles.successIcon, { backgroundColor: colors.successLight }]}>
                        <Ionicons name="mail-outline" size={48} color={colors.success} />
                    </View>
                    <Text style={[styles.successTitle, { color: colors.text }, typography.h3]}>
                        Check Your Email
                    </Text>
                    <Text style={[styles.successText, { color: colors.textSecondary }]}>
                        We've sent a 6-digit reset code to{'\n'}
                        <Text style={{ color: colors.primary, fontWeight: '600' }}>{email}</Text>
                    </Text>
                    <Button
                        variant="gradient"
                        size="lg"
                        style={{ marginTop: 32 }}
                        onPress={() => navigation.navigate('ResetPassword', { email })}
                    >
                        Enter Reset Code
                    </Button>
                    <TouchableOpacity style={styles.backToLogin} onPress={() => navigation.navigate('Login')}>
                        <Ionicons name="arrow-back" size={18} color={colors.primary} />
                        <Text style={[styles.backToLoginText, { color: colors.primary }]}>Back to Login</Text>
                    </TouchableOpacity>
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
                <View style={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
                    {/* Back Button */}
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
                            <Ionicons name="key-outline" size={36} color={colors.primary} />
                        </View>
                        <Text style={[styles.title, { color: colors.text }, typography.h2]}>Forgot Password?</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            No worries! Enter your email and we'll send you a reset code.
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <Input
                            label="Email"
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                            leftIcon="mail-outline"
                        />

                        <Button variant="gradient" size="lg" fullWidth loading={isSubmitting} onPress={handleSubmit}>
                            Send Reset Code
                        </Button>
                    </View>

                    {/* Back to Login */}
                    <TouchableOpacity style={styles.backToLogin} onPress={() => navigation.navigate('Login')}>
                        <Ionicons name="arrow-back" size={18} color={colors.primary} />
                        <Text style={[styles.backToLoginText, { color: colors.primary }]}>Back to Login</Text>
                    </TouchableOpacity>
                </View>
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
        flex: 1,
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
    backToLogin: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
        gap: 8,
    },
    backToLoginText: {
        fontSize: 15,
        fontWeight: '500',
    },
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
    },
});

export default ForgotPasswordScreen;
