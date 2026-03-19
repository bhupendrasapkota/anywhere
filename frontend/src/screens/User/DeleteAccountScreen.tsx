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
import { useAuthStore, useToast } from '../../store';
import { userService } from '../../services';
import { HeaderWithAction, ConfirmationModal } from '../../components';
import { getErrorMessage } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type DeleteAccountScreenNavigationProp = NativeStackNavigationProp<
    ProfileStackParamList,
    'DeleteAccount'
>;

// ============================================================================
// COMPONENT
// ============================================================================
export const DeleteAccountScreen: React.FC = () => {
    const navigation = useNavigation<DeleteAccountScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const { logout, user } = useAuthStore();

    // =========================================================================
    // STATE
    // =========================================================================
    const [confirmText, setConfirmText] = useState('');
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const CONFIRM_PHRASE = 'DELETE';
    const isConfirmValid = confirmText.toUpperCase() === CONFIRM_PHRASE;

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleDeleteRequest = useCallback(() => {
        if (!isConfirmValid) return;
        setShowConfirmModal(true);
    }, [isConfirmValid]);

    const handleConfirmDelete = useCallback(async () => {
        setIsDeleting(true);
        setShowConfirmModal(false);

        try {
            await userService.deleteAccount();
            toast.success('Account deleted successfully');
            // Logout and navigate to auth
            logout();
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { status?: number; data?: { message?: string } };
                code?: string;
            };
            toast.error(
                getErrorMessage(
                    axiosError?.response?.status,
                    axiosError?.response?.data?.message,
                    axiosError?.code
                )
            );
        } finally {
            setIsDeleting(false);
        }
    }, [logout, toast]);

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
                title="Delete Account"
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
                {/* Warning Icon */}
                <View style={styles.iconContainer}>
                    <View style={[styles.iconCircle, { backgroundColor: colors.error + '20' }]}>
                        <Ionicons name="warning" size={48} color={colors.error} />
                    </View>
                </View>

                {/* Warning Title */}
                <Text style={[styles.warningTitle, { color: colors.error }]}>
                    Delete Your Account?
                </Text>

                {/* Warning Description */}
                <Text style={[styles.warningDescription, { color: colors.textSecondary }]}>
                    This action is permanent and cannot be undone. All your data will be deleted.
                </Text>

                {/* What Will Be Deleted */}
                <View
                    style={[
                        styles.infoCard,
                        { backgroundColor: colors.error + '10', borderRadius: radius.lg },
                    ]}
                >
                    <Text style={[styles.infoTitle, { color: colors.error }]}>
                        What will be deleted:
                    </Text>
                    {[
                        'Your profile and personal information',
                        'All your posts and events',
                        'Your check-ins and activity history',
                        'Your tickets and bookings',
                        'Chat messages and conversations',
                    ].map((item, index) => (
                        <View key={index} style={styles.infoRow}>
                            <Ionicons name="close-circle" size={16} color={colors.error} />
                            <Text style={[styles.infoText, { color: colors.text }]}>{item}</Text>
                        </View>
                    ))}
                </View>

                {/* Confirmation Input */}
                <View style={styles.confirmSection}>
                    <Text style={[styles.confirmLabel, { color: colors.text }]}>
                        Type <Text style={{ fontWeight: '700' }}>DELETE</Text> to confirm:
                    </Text>
                    <TextInput
                        style={[
                            styles.confirmInput,
                            {
                                backgroundColor: colors.surface,
                                borderColor: isConfirmValid ? colors.error : colors.border,
                                borderRadius: radius.md,
                                color: colors.text,
                            },
                        ]}
                        value={confirmText}
                        onChangeText={setConfirmText}
                        placeholder="Type DELETE to confirm"
                        placeholderTextColor={colors.textTertiary}
                        autoCapitalize="characters"
                        autoCorrect={false}
                    />
                </View>

                {/* Delete Button */}
                <TouchableOpacity
                    style={[
                        styles.deleteButton,
                        {
                            backgroundColor: isConfirmValid ? colors.error : colors.border,
                            borderRadius: radius.md,
                        },
                    ]}
                    onPress={handleDeleteRequest}
                    disabled={!isConfirmValid || isDeleting}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name="trash-outline"
                        size={20}
                        color={isConfirmValid ? '#fff' : colors.textTertiary}
                    />
                    <Text
                        style={[
                            styles.deleteButtonText,
                            { color: isConfirmValid ? '#fff' : colors.textTertiary },
                        ]}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete My Account'}
                    </Text>
                </TouchableOpacity>

                {/* Cancel Link */}
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={[styles.cancelText, { color: colors.primary }]}>
                        Cancel and go back
                    </Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Confirmation Modal */}
            <ConfirmationModal
                visible={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                onConfirm={handleConfirmDelete}
                title="Final Confirmation"
                message={`Are you absolutely sure you want to delete @${user?.username}'s account? This cannot be undone.`}
                confirmText="Yes, Delete Forever"
                cancelText="No, Keep Account"
                type="danger"
                icon="skull-outline"
                loading={isDeleting}
            />
        </KeyboardAvoidingView>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },

    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },

    iconContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },

    warningTitle: {
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 12,
    },
    warningDescription: {
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },

    infoCard: {
        padding: 16,
        marginBottom: 24,
    },
    infoTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        flex: 1,
    },

    confirmSection: {
        marginBottom: 20,
    },
    confirmLabel: {
        fontSize: 14,
        marginBottom: 8,
        marginLeft: 4,
    },
    confirmInput: {
        fontSize: 16,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderWidth: 1,
        textAlign: 'center',
        letterSpacing: 2,
        fontWeight: '600',
    },

    deleteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
        marginBottom: 16,
    },
    deleteButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },

    cancelButton: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    cancelText: {
        fontSize: 15,
        fontWeight: '500',
    },
});

export default DeleteAccountScreen;
