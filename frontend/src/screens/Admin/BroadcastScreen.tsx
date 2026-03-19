import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { adminService } from '../../services/adminService';
import { useToast } from '../../store';
import { UserRole } from '../../types';
import { ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN } from '../../constants/enums';

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const BroadcastScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    // =========================================================================
    // STATE
    // =========================================================================
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [targetRole, setTargetRole] = useState<UserRole | 'all'>('all');

    // =========================================================================
    // MUTATION
    // =========================================================================
    const broadcastMutation = useMutation({
        mutationFn: () => adminService.sendBroadcast(
            title,
            message,
            targetRole === 'all' ? undefined : targetRole
        ),
        onSuccess: () => {
            toast.success('Broadcast sent successfully!');
            setTitle('');
            setMessage('');
            navigation.goBack();
        },
        onError: () => toast.error('Failed to send broadcast'),
    });

    // =========================================================================
    // VALIDATION
    // =========================================================================
    const isValid = title.trim().length > 0 && message.trim().length > 0;

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Send Broadcast</Text>
                <TouchableOpacity
                    onPress={() => broadcastMutation.mutate()}
                    disabled={!isValid || broadcastMutation.isPending}
                    style={[
                        styles.sendBtn,
                        { backgroundColor: isValid ? colors.primary : colors.surface },
                    ]}
                >
                    <Ionicons
                        name="send"
                        size={18}
                        color={isValid ? '#fff' : colors.textTertiary}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Target Audience */}
                <Text style={[styles.label, { color: colors.textSecondary }]}>Target Audience</Text>
                <View style={styles.roleContainer}>
                    {(['all', ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN] as const).map((role) => (
                        <TouchableOpacity
                            key={role}
                            style={[
                                styles.roleChip,
                                {
                                    backgroundColor: targetRole === role ? colors.primary : colors.card,
                                    borderColor: targetRole === role ? colors.primary : colors.border,
                                },
                            ]}
                            onPress={() => setTargetRole(role)}
                        >
                            <Text
                                style={[
                                    styles.roleChipText,
                                    { color: targetRole === role ? '#fff' : colors.text },
                                ]}
                            >
                                {role === 'all' ? 'All Users' : role.charAt(0).toUpperCase() + role.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Title */}
                <Text style={[styles.label, { color: colors.textSecondary }]}>Title</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.card }]}>
                    <TextInput
                        style={[styles.titleInput, { color: colors.text }]}
                        placeholder="Notification title"
                        placeholderTextColor={colors.textTertiary}
                        value={title}
                        onChangeText={setTitle}
                        maxLength={100}
                    />
                </View>

                {/* Message */}
                <Text style={[styles.label, { color: colors.textSecondary }]}>Message</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.card }]}>
                    <TextInput
                        style={[styles.messageInput, { color: colors.text }]}
                        placeholder="Write your message..."
                        placeholderTextColor={colors.textTertiary}
                        value={message}
                        onChangeText={setMessage}
                        multiline
                        numberOfLines={6}
                        textAlignVertical="top"
                        maxLength={500}
                    />
                </View>
                <Text style={[styles.charCount, { color: colors.textTertiary }]}>
                    {message.length}/500
                </Text>

                {/* Preview */}
                <Text style={[styles.label, { color: colors.textSecondary }]}>Preview</Text>
                <View style={[styles.previewCard, { backgroundColor: colors.card }]}>
                    <View style={[styles.previewIcon, { backgroundColor: colors.primary + '20' }]}>
                        <Ionicons name="megaphone" size={20} color={colors.primary} />
                    </View>
                    <View style={styles.previewContent}>
                        <Text style={[styles.previewTitle, { color: colors.text }]}>
                            {title || 'Notification Title'}
                        </Text>
                        <Text style={[styles.previewMessage, { color: colors.textSecondary }]} numberOfLines={2}>
                            {message || 'Your message will appear here...'}
                        </Text>
                    </View>
                </View>

                {/* Info */}
                <View style={[styles.infoCard, { backgroundColor: colors.primary + '10' }]}>
                    <Ionicons name="information-circle" size={20} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                        This notification will be sent to {targetRole === 'all' ? 'all users' : `all ${targetRole}s`} immediately.
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1 },
    scrollContent: { padding: 20 },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    sendBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Form
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        marginTop: 16,
    },

    // Roles
    roleContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    roleChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
    },
    roleChipText: {
        fontSize: 13,
        fontWeight: '500',
    },

    // Inputs
    inputContainer: {
        borderRadius: 14,
        padding: 14,
    },
    titleInput: {
        fontSize: 16,
    },
    messageInput: {
        fontSize: 15,
        minHeight: 120,
    },
    charCount: {
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
    },

    // Preview
    previewCard: {
        flexDirection: 'row',
        padding: 14,
        borderRadius: 14,
        gap: 12,
    },
    previewIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewContent: {
        flex: 1,
    },
    previewTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    previewMessage: {
        fontSize: 13,
        lineHeight: 18,
    },

    // Info
    infoCard: {
        flexDirection: 'row',
        padding: 14,
        borderRadius: 12,
        marginTop: 20,
        gap: 10,
        alignItems: 'center',
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
});

export default BroadcastScreen;
