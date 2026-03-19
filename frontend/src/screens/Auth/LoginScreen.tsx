import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList, User } from '../../types';
import { useTheme } from '../../theme';
import { Button, Input } from '../../components';
import { authService } from '../../services';
import { useAuthStore, useToast } from '../../store';
import { isRequired, ValidationMessages } from '../../helpers';
import { isEmailVerificationRequired, getErrorMessage } from '../../constants';

// ============================================================================
// LOGIN SCREEN
// ============================================================================
type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC = () => {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const { colors, typography } = useTheme();
    const insets = useSafeAreaInsets();
    const login = useAuthStore((state) => state.login);
    const toast = useToast();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleLogin = async () => {
        // Client-side validation
        if (!isRequired(email)) {
            toast.error(ValidationMessages.required('Email or username'));
            return;
        }
        if (!isRequired(password)) {
            toast.error(ValidationMessages.required('Password'));
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await authService.login({ emailOrUsername: email, password });
            if (response.data?.user) {
                toast.success('Login successful!');
                login(response.data.user as unknown as User);
            }
        } catch (err: any) {
            const errorMessage = err?.response?.data?.message || '';
            const statusCode = err?.response?.status;

            // If email not verified, redirect to verification screen
            if (isEmailVerificationRequired(statusCode, errorMessage)) {
                toast.info('Please verify your email');
                navigation.navigate('VerifyEmail', { email });
                return;
            }

            toast.error(getErrorMessage(statusCode, errorMessage, err?.code));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSocialLogin = (provider: 'google' | 'apple') => {
        toast.info(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login coming soon!`);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Back Button */}
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <Image source={require('../../../assets/icon.png')} style={styles.logo} />
                        <Text style={[styles.title, { color: colors.text }, typography.h2]}>Welcome Back!</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Sign in to continue your journey</Text>
                    </View>

                    {/* Login Form */}
                    <View style={styles.form}>
                        <Input
                            label="Email or Username"
                            placeholder="Enter email or username"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            autoComplete="email"
                            leftIcon="mail-outline"
                        />

                        <Input
                            label="Password"
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoComplete="password"
                            leftIcon="lock-closed-outline"
                        />

                        <TouchableOpacity style={styles.forgotPassword} onPress={() => navigation.navigate('ForgotPassword')}>
                            <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <Button variant="gradient" size="lg" fullWidth loading={isSubmitting} onPress={handleLogin}>
                            Sign In
                        </Button>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                        <Text style={[styles.dividerText, { color: colors.textTertiary }]}>or</Text>
                        <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                    </View>

                    {/* Social Login */}
                    <View style={styles.socialButtons}>
                        <TouchableOpacity
                            style={[styles.socialButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => handleSocialLogin('google')}
                        >
                            <Ionicons name="logo-google" size={22} color="#DB4437" />
                            <Text style={[styles.socialText, { color: colors.text }]}>Google</Text>
                        </TouchableOpacity>

                        {Platform.OS === 'ios' && (
                            <TouchableOpacity
                                style={[styles.socialButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                                onPress={() => handleSocialLogin('apple')}
                            >
                                <Ionicons name="logo-apple" size={22} color={colors.text} />
                                <Text style={[styles.socialText, { color: colors.text }]}>Apple</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Register Link */}
                    <View style={styles.registerContainer}>
                        <Text style={[styles.registerText, { color: colors.textSecondary }]}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={[styles.registerLink, { color: colors.primary }]}>Sign Up</Text>
                        </TouchableOpacity>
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
    scrollContent: {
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
        marginBottom: 32,
    },
    logo: {
        width: 60,
        height: 60,
        borderRadius: 20,
        marginBottom: 16,
    },
    title: {
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
    },
    form: {
        marginBottom: 24,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 24,
        marginTop: -8,
    },
    forgotText: {
        fontSize: 14,
        fontWeight: '500',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
    },
    dividerText: {
        marginHorizontal: 16,
        fontSize: 14,
    },
    socialButtons: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 32,
    },
    socialButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        gap: 8,
    },
    socialText: {
        fontSize: 15,
        fontWeight: '500',
    },
    registerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    registerText: {
        fontSize: 14,
    },
    registerLink: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default LoginScreen;
