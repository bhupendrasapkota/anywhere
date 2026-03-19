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
import { AuthStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { Button, Input, Checkbox } from '../../components';
import { authService } from '../../services';
import { useToast } from '../../store';
import { isRequired, isValidEmail, isValidUsername, isValidPassword, ValidationMessages } from '../../helpers';
import { getErrorMessage } from '../../constants';

// ============================================================================
// REGISTER SCREEN
// ============================================================================
type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC = () => {
    const navigation = useNavigation<RegisterScreenNavigationProp>();
    const { colors, typography } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const [displayName, setDisplayName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRegister = async () => {
        // Validate all fields
        if (!isRequired(displayName)) {
            toast.error(ValidationMessages.required('Display name'));
            return;
        }
        if (!isRequired(username)) {
            toast.error(ValidationMessages.required('Username'));
            return;
        }
        if (!isValidUsername(username)) {
            toast.error(ValidationMessages.username);
            return;
        }
        if (!isRequired(email)) {
            toast.error(ValidationMessages.required('Email'));
            return;
        }
        if (!isValidEmail(email)) {
            toast.error(ValidationMessages.email);
            return;
        }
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
        if (!acceptTerms) {
            toast.error(ValidationMessages.terms);
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await authService.register({
                displayName,
                username,
                email,
                password,
            });

            if (response.success) {
                toast.success('Account created! Please verify your email.');
                navigation.navigate('VerifyEmail', { email });
            }
        } catch (err: any) {
            toast.error(getErrorMessage(err?.response?.status, err?.response?.data?.message, err?.code));
        } finally {
            setIsSubmitting(false);
        }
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
                        <Text style={[styles.title, { color: colors.text }, typography.h2]}>Create Account</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Join FunCircle and start exploring</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <Input
                            label="Display Name"
                            placeholder="Enter your name"
                            value={displayName}
                            onChangeText={setDisplayName}
                            autoComplete="name"
                            leftIcon="person-outline"
                        />

                        <Input
                            label="Username"
                            placeholder="Choose a username"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            leftIcon="at-outline"
                        />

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

                        <Input
                            label="Password"
                            placeholder="Create a password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            leftIcon="lock-closed-outline"
                            hint="8+ chars, uppercase, lowercase, number, special"
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            leftIcon="lock-closed-outline"
                        />

                        <View style={styles.termsContainer}>
                            <Checkbox checked={acceptTerms} onChange={setAcceptTerms} />
                            <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                                I agree to the{' '}
                                <Text style={{ color: colors.primary }}>Terms of Service</Text>
                                {' '}and{' '}
                                <Text style={{ color: colors.primary }}>Privacy Policy</Text>
                            </Text>
                        </View>

                        <Button variant="gradient" size="lg" fullWidth loading={isSubmitting} onPress={handleRegister}>
                            Create Account
                        </Button>
                    </View>

                    {/* Login Link */}
                    <View style={styles.loginContainer}>
                        <Text style={[styles.loginText, { color: colors.textSecondary }]}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={[styles.loginLink, { color: colors.primary }]}>Sign In</Text>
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
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 24,
        gap: 12,
    },
    termsText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
    loginContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginText: {
        fontSize: 14,
    },
    loginLink: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default RegisterScreen;
