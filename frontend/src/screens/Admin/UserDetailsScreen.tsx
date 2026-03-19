import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { AdminStackParamList, User, UserRole } from '../../types';
import { useTheme, SPACING, RADIUS, TYPOGRAPHY } from '../../theme';
import { adminService } from '../../services/adminService';
import { userService } from '../../services';
import { LoadingSpinner, ConfirmationModal } from '../../components';
import { useToast } from '../../store';
import { ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN } from '../../constants/enums';
import { formatDate } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type RouteProps = RouteProp<AdminStackParamList, 'UserDetails'>;

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const UserDetailsScreen: React.FC = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProps>();
    const { userId } = route.params;
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();

    // =========================================================================
    // STATE
    // =========================================================================
    const [actionModal, setActionModal] = useState<'suspend' | 'ban' | 'unsuspend' | 'role' | null>(null);
    const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: userData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminUserDetails', userId],
        queryFn: () => userService.getUserById(userId),
    });

    const user: User | undefined = (userData?.data as any)?.user as User | undefined;

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const suspendMutation = useMutation({
        mutationFn: () => adminService.suspendUser(userId, 7, 'Admin action'),
        onSuccess: () => {
            toast.success('User suspended');
            queryClient.invalidateQueries({ queryKey: ['adminUserDetails', userId] });
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            setActionModal(null);
        },
        onError: () => toast.error('Failed to suspend user'),
    });

    const unsuspendMutation = useMutation({
        mutationFn: () => adminService.unsuspendUser(userId),
        onSuccess: () => {
            toast.success('User unsuspended');
            queryClient.invalidateQueries({ queryKey: ['adminUserDetails', userId] });
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            setActionModal(null);
        },
        onError: () => toast.error('Failed to unsuspend user'),
    });

    const banMutation = useMutation({
        mutationFn: () => adminService.banUser(userId, 'Admin action'),
        onSuccess: () => {
            toast.success('User banned');
            queryClient.invalidateQueries({ queryKey: ['adminUserDetails', userId] });
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            setActionModal(null);
        },
        onError: () => toast.error('Failed to ban user'),
    });

    const roleMutation = useMutation({
        mutationFn: (role: UserRole) => adminService.changeUserRole(userId, role),
        onSuccess: () => {
            toast.success('Role updated');
            queryClient.invalidateQueries({ queryKey: ['adminUserDetails', userId] });
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            setActionModal(null);
            setSelectedRole(null);
        },
        onError: () => toast.error('Failed to change role'),
    });

    // =========================================================================
    // HELPERS
    // =========================================================================
    const getRoleColor = useCallback((role: UserRole) => {
        switch (role) {
            case ROLE_ADMIN: return colors.error;
            case ROLE_MANAGER: return colors.warning;
            case ROLE_STAFF: return colors.info;
            default: return colors.success;
        }
    }, [colors]);

    const getStatusInfo = useCallback((status?: string) => {
        switch (status) {
            case 'suspended': return { color: colors.warning, label: 'Suspended', icon: 'pause-circle' as const };
            case 'banned': return { color: colors.error, label: 'Banned', icon: 'ban' as const };
            default: return { color: colors.success, label: 'Active', icon: 'checkmark-circle' as const };
        }
    }, [colors]);

    // =========================================================================
    // RENDER
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <LoadingSpinner size="lg" />
            </View>
        );
    }

    if (!user) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <Ionicons name="person-outline" size={48} color={colors.textTertiary} />
                <Text style={[styles.notFoundText, { color: colors.textSecondary }]}>User not found</Text>
            </View>
        );
    }

    const statusInfo = getStatusInfo(user.accountStatus);
    const isBanned = user.accountStatus === 'banned';
    const isSuspended = user.accountStatus === 'suspended';

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>User Details</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Profile Section */}
                <View style={styles.profileSection}>
                    {user.profile?.avatar?.url ? (
                        <Image source={{ uri: user.profile.avatar.url }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatarFallback, { backgroundColor: colors.primary + '15' }]}>
                            <Text style={[styles.avatarInitial, { color: colors.primary }]}>
                                {user.username?.[0]?.toUpperCase() || '?'}
                            </Text>
                        </View>
                    )}
                    <Text style={[styles.displayName, { color: colors.text }]}>
                        {user.profile?.displayName || user.username}
                    </Text>
                    <Text style={[styles.username, { color: colors.textSecondary }]}>@{user.username}</Text>
                </View>

                {/* Status & Role */}
                <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: statusInfo.color + '15' }]}>
                        <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
                        <Text style={[styles.badgeText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: getRoleColor(user.role) + '15' }]}>
                        <Text style={[styles.badgeText, { color: getRoleColor(user.role) }]}>
                            {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                        </Text>
                    </View>
                </View>

                {/* Info Card */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>INFORMATION</Text>
                <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                    <View style={styles.infoRow}>
                        <Ionicons name="mail-outline" size={18} color={colors.textTertiary} />
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Email</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]} numberOfLines={1}>
                            {user.email || 'Not provided'}
                        </Text>
                    </View>
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    <View style={styles.infoRow}>
                        <Ionicons name="calendar-outline" size={18} color={colors.textTertiary} />
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Joined</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]}>
                            {formatDate(user.createdAt)}
                        </Text>
                    </View>
                    {user.lastLoginAt && (
                        <>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <View style={styles.infoRow}>
                                <Ionicons name="time-outline" size={18} color={colors.textTertiary} />
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Last Login</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {formatDate(user.lastLoginAt)}
                                </Text>
                            </View>
                        </>
                    )}
                    {user.profile?.bio && (
                        <>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <View style={styles.bioRow}>
                                <Ionicons name="document-text-outline" size={18} color={colors.textTertiary} />
                                <Text style={[styles.bioText, { color: colors.textSecondary }]}>{user.profile.bio}</Text>
                            </View>
                        </>
                    )}
                </View>

                {/* Actions Card */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ACTIONS</Text>
                <View style={[styles.actionsCard, { backgroundColor: colors.card }]}>
                    <TouchableOpacity style={styles.actionRow} onPress={() => setActionModal('role')}>
                        <Ionicons name="shield-outline" size={20} color={colors.info} />
                        <Text style={[styles.actionLabel, { color: colors.text }]}>Change Role</Text>
                        <Text style={[styles.actionHint, { color: colors.textTertiary }]}>
                            {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                        </Text>
                        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                    </TouchableOpacity>

                    {!isBanned && (
                        <>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            {isSuspended ? (
                                <TouchableOpacity style={styles.actionRow} onPress={() => setActionModal('unsuspend')}>
                                    <Ionicons name="play-circle-outline" size={20} color={colors.success} />
                                    <Text style={[styles.actionLabel, { color: colors.text }]}>Unsuspend User</Text>
                                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity style={styles.actionRow} onPress={() => setActionModal('suspend')}>
                                    <Ionicons name="pause-circle-outline" size={20} color={colors.warning} />
                                    <Text style={[styles.actionLabel, { color: colors.text }]}>Suspend for 7 days</Text>
                                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                                </TouchableOpacity>
                            )}
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <TouchableOpacity style={styles.actionRow} onPress={() => setActionModal('ban')}>
                                <Ionicons name="ban-outline" size={20} color={colors.error} />
                                <Text style={[styles.actionLabel, { color: colors.error }]}>Ban Permanently</Text>
                                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>

            {/* Confirmation Modals */}
            <ConfirmationModal
                visible={actionModal === 'suspend'}
                onClose={() => setActionModal(null)}
                onConfirm={() => suspendMutation.mutate()}
                title="Suspend User"
                message={`Suspend @${user.username} for 7 days? They won't be able to access the app.`}
                confirmText="Suspend"
                cancelText="Cancel"
                type="warning"
                icon="pause-circle"
                loading={suspendMutation.isPending}
            />

            <ConfirmationModal
                visible={actionModal === 'unsuspend'}
                onClose={() => setActionModal(null)}
                onConfirm={() => unsuspendMutation.mutate()}
                title="Unsuspend User"
                message={`Allow @${user.username} to access the app again?`}
                confirmText="Unsuspend"
                cancelText="Cancel"
                type="info"
                icon="play-circle"
                loading={unsuspendMutation.isPending}
            />

            <ConfirmationModal
                visible={actionModal === 'ban'}
                onClose={() => setActionModal(null)}
                onConfirm={() => banMutation.mutate()}
                title="Ban User"
                message={`Permanently ban @${user.username}? This action cannot be undone.`}
                confirmText="Ban"
                cancelText="Cancel"
                type="danger"
                icon="ban"
                loading={banMutation.isPending}
            />

            {/* Role Change Modal */}
            {actionModal === 'role' && (
                <View style={styles.modalOverlay}>
                    <View style={[styles.roleModal, { backgroundColor: colors.card }]}>
                        <Text style={[styles.roleModalTitle, { color: colors.text }]}>Change Role</Text>
                        <Text style={[styles.roleModalSub, { color: colors.textSecondary }]}>
                            Select a new role for @{user.username}
                        </Text>

                        {([ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN] as UserRole[]).map((role) => (
                            <TouchableOpacity
                                key={role}
                                style={[
                                    styles.roleOption,
                                    { borderColor: selectedRole === role ? colors.primary : colors.border },
                                    selectedRole === role && { backgroundColor: colors.primary + '10' },
                                ]}
                                onPress={() => setSelectedRole(role)}
                            >
                                <View style={[styles.roleIndicator, { backgroundColor: getRoleColor(role) }]} />
                                <Text style={[styles.roleOptionText, { color: colors.text }]}>
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </Text>
                                {user.role === role && (
                                    <View style={[styles.currentPill, { backgroundColor: colors.textTertiary + '20' }]}>
                                        <Text style={[styles.currentText, { color: colors.textTertiary }]}>Current</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}

                        <View style={styles.roleModalButtons}>
                            <TouchableOpacity
                                style={[styles.modalBtn, { backgroundColor: colors.surface }]}
                                onPress={() => { setActionModal(null); setSelectedRole(null); }}
                            >
                                <Text style={[styles.modalBtnText, { color: colors.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.modalBtn,
                                    { backgroundColor: selectedRole ? colors.primary : colors.textTertiary },
                                ]}
                                onPress={() => selectedRole && roleMutation.mutate(selectedRole)}
                                disabled={!selectedRole || roleMutation.isPending}
                            >
                                <Text style={styles.modalBtnTextWhite}>
                                    {roleMutation.isPending ? 'Saving...' : 'Save'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.md,
    },
    notFoundText: {
        ...TYPOGRAPHY.body,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING['3xl'],
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.base,
        paddingBottom: SPACING.md,
    },
    backBtn: {
        padding: 4,
    },
    headerTitle: {
        ...TYPOGRAPHY.h5,
        flex: 1,
        textAlign: 'center',
    },

    // Profile
    profileSection: {
        alignItems: 'center',
        paddingVertical: SPACING.xl,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginBottom: SPACING.md,
    },
    avatarFallback: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    avatarInitial: {
        fontSize: 32,
        fontWeight: '600',
    },
    displayName: {
        ...TYPOGRAPHY.h4,
        marginBottom: 2,
    },
    username: {
        ...TYPOGRAPHY.body,
    },

    // Badges
    badgeRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: SPACING.sm,
        marginBottom: SPACING.xl,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xs,
        borderRadius: RADIUS.full,
        gap: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    badgeText: {
        ...TYPOGRAPHY.labelSmall,
        fontWeight: '600',
    },

    // Section Label
    sectionLabel: {
        ...TYPOGRAPHY.labelSmall,
        letterSpacing: 1,
        marginBottom: SPACING.sm,
    },

    // Info Card
    infoCard: {
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.xl,
        overflow: 'hidden',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.base,
        paddingHorizontal: SPACING.base,
        gap: SPACING.sm,
    },
    infoLabel: {
        ...TYPOGRAPHY.caption,
        width: 70,
    },
    infoValue: {
        ...TYPOGRAPHY.body,
        flex: 1,
        textAlign: 'right',
    },
    bioRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: SPACING.base,
        paddingHorizontal: SPACING.base,
        gap: SPACING.sm,
    },
    bioText: {
        ...TYPOGRAPHY.bodySmall,
        flex: 1,
    },
    divider: {
        height: 1,
        marginLeft: SPACING.base + 18 + SPACING.sm,
    },

    // Actions Card
    actionsCard: {
        borderRadius: RADIUS.lg,
        overflow: 'hidden',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.base,
        paddingHorizontal: SPACING.base,
        gap: SPACING.md,
    },
    actionLabel: {
        ...TYPOGRAPHY.body,
        flex: 1,
    },
    actionHint: {
        ...TYPOGRAPHY.caption,
    },

    // Role Modal
    modalOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.lg,
    },
    roleModal: {
        width: '100%',
        borderRadius: RADIUS.xl,
        padding: SPACING.lg,
    },
    roleModalTitle: {
        ...TYPOGRAPHY.h5,
        textAlign: 'center',
        marginBottom: SPACING.xs,
    },
    roleModalSub: {
        ...TYPOGRAPHY.caption,
        textAlign: 'center',
        marginBottom: SPACING.lg,
    },
    roleOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        padding: SPACING.base,
        borderRadius: RADIUS.lg,
        borderWidth: 1,
        marginBottom: SPACING.sm,
    },
    roleIndicator: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    roleOptionText: {
        ...TYPOGRAPHY.label,
        flex: 1,
    },
    currentPill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.full,
    },
    currentText: {
        ...TYPOGRAPHY.caption,
    },
    roleModalButtons: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginTop: SPACING.md,
    },
    modalBtn: {
        flex: 1,
        paddingVertical: SPACING.base,
        borderRadius: RADIUS.lg,
        alignItems: 'center',
    },
    modalBtnText: {
        ...TYPOGRAPHY.label,
    },
    modalBtnTextWhite: {
        ...TYPOGRAPHY.label,
        color: '#fff',
    },
});

export default UserDetailsScreen;
