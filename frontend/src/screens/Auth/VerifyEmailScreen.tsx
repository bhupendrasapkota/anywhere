import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { Button } from '../../components';
import { authService } from '../../services';
import { useToast } from '../../store';
import { isValid6DigitCode, ValidationMessages } from '../../helpers';
import { getErrorMessage } from '../../constants';

// ============================================================================
// VERIFY EMAIL SCREEN
// ============================================================================
type VerifyEmailScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'VerifyEmail'>;
type VerifyEmailScreenRouteProp = RouteProp<AuthStackParamList, 'VerifyEmail'>;

const OTP_LENGTH = 6;

export const VerifyEmailScreen: React.FC = () => {
    const navigation = useNavigation<VerifyEmailScreenNavigationProp>();
    const route = useRoute<VerifyEmailScreenRouteProp>();
    const { colors, typography, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const email = route.params?.email || 'your email';

    const [otp, setOtp] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [resendTimer, setResendTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);

    const inputRefs = useRef<TextInput[]>([]);

    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
            return () => clearTimeout(timer);
        } else {
            setCanResend(true);
        }
    }, [resendTimer]);

    const handleOtpChange = (value: string, index: number) => {
        const newOtp = [...otp];

        // Handle paste
        if (value.length > 1) {
            const pastedOtp = value.slice(0, OTP_LENGTH).split('');
            pastedOtp.forEach((digit, i) => {
                if (i < OTP_LENGTH) newOtp[i] = digit;
            });
            setOtp(newOtp);
            inputRefs.current[Math.min(pastedOtp.length, OTP_LENGTH - 1)]?.focus();
            return;
        }

        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus next input
        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const code = otp.join('');

        if (!isValid6DigitCode(code)) {
            toast.error(ValidationMessages.code);
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await authService.verifyEmail(code);
            if (response.success) {
                Keyboard.dismiss();
                toast.success('Email verified successfully!');
                navigation.navigate('Login');
            }
        } catch (err: any) {
            toast.error(getErrorMessage(err?.response?.status, err?.response?.data?.message, err?.code));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        try {
            await authService.resendVerification(email);
            toast.success('Verification code sent!');
            setResendTimer(60);
            setCanResend(false);
            setOtp(new Array(OTP_LENGTH).fill(''));
        } catch (err: any) {
            toast.error(getErrorMessage(err?.response?.status, err?.response?.data?.message, err?.code));
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.content, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }]}>
                {/* Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>

                {/* Header */}
                <View style={styles.header}>
                    <View style={[styles.iconContainer, { backgroundColor: colors.secondaryLight }]}>
                        <Ionicons name="mail-open-outline" size={36} color={colors.secondary} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }, typography.h2]}>Verify Your Email</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        We've sent a 6-digit code to{'\n'}
                        <Text style={{ color: colors.primary, fontWeight: '600' }}>{email}</Text>
                    </Text>
                </View>

                {/* OTP Input */}
                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => {
                                if (ref) inputRefs.current[index] = ref;
                            }}
                            style={[
                                styles.otpInput,
                                {
                                    borderColor: digit ? colors.primary : colors.border,
                                    backgroundColor: colors.surface,
                                    color: colors.text,
                                    borderRadius: radius.md,
                                },
                            ]}
                            value={digit}
                            onChangeText={(value) => handleOtpChange(value, index)}
                            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                            keyboardType="number-pad"
                            maxLength={index === 0 ? OTP_LENGTH : 1}
                            selectTextOnFocus
                        />
                    ))}
                </View>

                {/* Verify Button */}
                <Button variant="gradient" size="lg" fullWidth loading={isSubmitting} onPress={handleVerify} style={{ marginTop: 32 }}>
                    Verify Email
                </Button>

                {/* Resend */}
                <View style={styles.resendContainer}>
                    <Text style={[styles.resendText, { color: colors.textSecondary }]}>Didn't receive the code? </Text>
                    <TouchableOpacity onPress={handleResend} disabled={!canResend}>
                        <Text style={[styles.resendLink, { color: canResend ? colors.primary : colors.textTertiary }]}>
                            {canResend ? 'Resend' : `Resend in ${resendTimer}s`}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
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
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
    },
    otpInput: {
        width: 48,
        height: 56,
        borderWidth: 2,
        textAlign: 'center',
        fontSize: 22,
        fontWeight: '700',
    },
    resendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 24,
    },
    resendText: {
        fontSize: 14,
    },
    resendLink: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default VerifyEmailScreen;
