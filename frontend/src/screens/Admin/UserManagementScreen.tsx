import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    TextInput,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { AdminStackParamList, User, UserRole, AccountStatus } from '../../types';
import { useTheme, SPACING, RADIUS, SHADOWS, TYPOGRAPHY } from '../../theme';
import { adminService } from '../../services/adminService';
import { LoadingSpinner, EmptyState, ConfirmationModal } from '../../components';
import { useToast } from '../../store';
import { ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN } from '../../constants/enums';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'UserManagement'>;

type FilterRole = UserRole | 'all';
type FilterStatus = AccountStatus | 'all';

// ============================================================================
// USER ROW COMPONENT
// ============================================================================
interface UserRowProps {
    user: User;
    colors: ReturnType<typeof useTheme>['colors'];
    onPress: () => void;
    onAction: (action: 'suspend' | 'unsuspend' | 'ban') => void;
}

const UserRow: React.FC<UserRowProps> = ({ user, colors, onPress, onAction }) => {
    const getRoleColor = (role: UserRole) => {
        switch (role) {
            case ROLE_ADMIN: return colors.error;
            case ROLE_MANAGER: return colors.warning;
            case ROLE_STAFF: return colors.info;
            default: return colors.success;
        }
    };

    const getStatusInfo = (status?: AccountStatus) => {
        switch (status) {
            case 'suspended': return { color: colors.warning, label: 'Suspended', icon: 'pause-circle' as const };
            case 'banned': return { color: colors.error, label: 'Banned', icon: 'ban' as const };
            default: return { color: colors.success, label: 'Active', icon: 'checkmark-circle' as const };
        }
    };

    const statusInfo = getStatusInfo(user.accountStatus);
    const isBanned = user.accountStatus === 'banned';
    const isSuspended = user.accountStatus === 'suspended';

    return (
        <TouchableOpacity
            style={[styles.userRow, { backgroundColor: colors.card }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {/* Avatar */}
            <View style={styles.avatarWrapper}>
                {user.profile?.avatar?.url ? (
                    <Image source={{ uri: user.profile.avatar.url }} style={styles.avatar} />
                ) : (
                    <View style={[styles.avatarFallback, { backgroundColor: colors.primary + '15' }]}>
                        <Text style={[styles.avatarInitial, { color: colors.primary }]}>
                            {user.username?.[0]?.toUpperCase() || '?'}
                        </Text>
                    </View>
                )}
            </View>

            {/* Info */}
            <View style={styles.userContent}>
                <View style={styles.userTop}>
                    <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
                        {user.profile?.displayName || user.username}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '15' }]}>
                        <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
                        <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
                    </View>
                </View>
                <Text style={[styles.userHandle, { color: colors.textSecondary }]}>@{user.username}</Text>
                <View style={styles.userMeta}>
                    <View style={[styles.rolePill, { backgroundColor: getRoleColor(user.role) + '12' }]}>
                        <Text style={[styles.roleText, { color: getRoleColor(user.role) }]}>
                            {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                        </Text>
                    </View>
                    {user.email && (
                        <Text style={[styles.emailText, { color: colors.textTertiary }]} numberOfLines={1}>
                            {user.email}
                        </Text>
                    )}
                </View>
            </View>

            {/* Actions */}
            <View style={styles.actionButtons}>
                {!isBanned && (
                    <>
                        {isSuspended ? (
                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: colors.success + '12' }]}
                                onPress={() => onAction('unsuspend')}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Ionicons name="play-circle" size={18} color={colors.success} />
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: colors.warning + '12' }]}
                                onPress={() => onAction('suspend')}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Ionicons name="pause-circle" size={18} color={colors.warning} />
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: colors.error + '12' }]}
                            onPress={() => onAction('ban')}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="ban" size={18} color={colors.error} />
                        </TouchableOpacity>
                    </>
                )}
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const UserManagementScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();

    // =========================================================================
    // STATE
    // =========================================================================
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<FilterRole>('all');
    const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [actionType, setActionType] = useState<'suspend' | 'unsuspend' | 'ban' | null>(null);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: usersData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminUsers', roleFilter, statusFilter],
        queryFn: () => adminService.getUsers({
            role: roleFilter === 'all' ? undefined : roleFilter,
            status: statusFilter === 'all' ? undefined : statusFilter,
            limit: 100,
        }),
    });

    const users: User[] = (usersData?.data as any)?.users || [];
    const pagination = (usersData?.data as any)?.pagination;

    // Filter by search locally
    const filteredUsers = users.filter(user =>
        search === '' ||
        user.username?.toLowerCase().includes(search.toLowerCase()) ||
        user.email?.toLowerCase().includes(search.toLowerCase()) ||
        user.profile?.displayName?.toLowerCase().includes(search.toLowerCase())
    );

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const suspendMutation = useMutation({
        mutationFn: (userId: string) => adminService.suspendUser(userId, 7, 'Admin action'),
        onSuccess: () => {
            toast.success('User suspended for 7 days');
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            closeModal();
        },
        onError: () => toast.error('Failed to suspend user'),
    });

    const unsuspendMutation = useMutation({
        mutationFn: (userId: string) => adminService.unsuspendUser(userId),
        onSuccess: () => {
            toast.success('User unsuspended');
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            closeModal();
        },
        onError: () => toast.error('Failed to unsuspend user'),
    });

    const banMutation = useMutation({
        mutationFn: (userId: string) => adminService.banUser(userId, 'Admin action'),
        onSuccess: () => {
            toast.success('User banned permanently');
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
            closeModal();
        },
        onError: () => toast.error('Failed to ban user'),
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const closeModal = () => {
        setActionType(null);
        setSelectedUser(null);
    };

    const handleAction = useCallback((user: User, action: 'suspend' | 'unsuspend' | 'ban') => {
        setSelectedUser(user);
        setActionType(action);
    }, []);

    const handleConfirm = useCallback(() => {
        if (!selectedUser) return;
        if (actionType === 'suspend') suspendMutation.mutate(selectedUser._id);
        else if (actionType === 'unsuspend') unsuspendMutation.mutate(selectedUser._id);
        else if (actionType === 'ban') banMutation.mutate(selectedUser._id);
    }, [selectedUser, actionType, suspendMutation, unsuspendMutation, banMutation]);

    const getModalContent = () => {
        if (!selectedUser) return { title: '', message: '', icon: 'alert-circle' as const };
        switch (actionType) {
            case 'suspend':
                return {
                    title: 'Suspend User',
                    message: `Suspend @${selectedUser.username} for 7 days? They won't be able to access the app.`,
                    icon: 'pause-circle' as const,
                };
            case 'unsuspend':
                return {
                    title: 'Unsuspend User',
                    message: `Allow @${selectedUser.username} to access the app again?`,
                    icon: 'play-circle' as const,
                };
            case 'ban':
                return {
                    title: 'Ban User',
                    message: `Permanently ban @${selectedUser.username}? This action cannot be undone.`,
                    icon: 'ban' as const,
                };
            default:
                return { title: '', message: '', icon: 'alert-circle' as const };
        }
    };

    const modalContent = getModalContent();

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

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + SPACING.sm, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Users</Text>
                    <View style={[styles.countPill, { backgroundColor: colors.primary + '15' }]}>
                        <Text style={[styles.countText, { color: colors.primary }]}>
                            {pagination?.totalCount ?? filteredUsers.length}
                        </Text>
                    </View>
                </View>
                <View style={{ width: 32 }} />
            </View>

            {/* Search Bar */}
            <View style={[styles.searchSection, { backgroundColor: colors.card }]}>
                <View style={[styles.searchBox, { backgroundColor: colors.surface }]}>
                    <Ionicons name="search" size={18} color={colors.textTertiary} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search by name, username, or email..."
                        placeholderTextColor={colors.textTertiary}
                        value={search}
                        onChangeText={setSearch}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch('')}>
                            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Filters */}
            <View style={styles.filtersSection}>
                {/* Role Filter */}
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={['all', ROLE_USER, ROLE_STAFF, ROLE_MANAGER, ROLE_ADMIN] as FilterRole[]}
                    keyExtractor={(item) => item}
                    contentContainerStyle={styles.filterList}
                    renderItem={({ item: role }) => (
                        <TouchableOpacity
                            style={[
                                styles.filterChip,
                                { backgroundColor: roleFilter === role ? colors.primary : colors.card },
                            ]}
                            onPress={() => setRoleFilter(role)}
                        >
                            <Text style={[
                                styles.filterChipText,
                                { color: roleFilter === role ? '#fff' : colors.textSecondary },
                            ]}>
                                {role === 'all' ? 'All Roles' : role.charAt(0).toUpperCase() + role.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* User List */}
            <FlatList
                data={filteredUsers}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <UserRow
                        user={item}
                        colors={colors}
                        onPress={() => navigation.navigate('UserDetails', { userId: item._id })}
                        onAction={(action) => handleAction(item, action)}
                    />
                )}
                contentContainerStyle={[
                    styles.listContent,
                    filteredUsers.length === 0 && styles.emptyList,
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={refetch}
                        tintColor={colors.primary}
                    />
                }
                ListEmptyComponent={
                    <EmptyState
                        icon="people-outline"
                        title="No Users Found"
                        description={search ? "No users match your search." : "No users available."}
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: SPACING.md }} />}
            />

            {/* Confirmation Modal */}
            <ConfirmationModal
                visible={actionType !== null}
                onClose={closeModal}
                onConfirm={handleConfirm}
                title={modalContent.title}
                message={modalContent.message}
                confirmText={actionType === 'unsuspend' ? 'Unsuspend' : actionType === 'ban' ? 'Ban' : 'Suspend'}
                cancelText="Cancel"
                type={actionType === 'unsuspend' ? 'info' : 'danger'}
                icon={modalContent.icon}
                loading={suspendMutation.isPending || unsuspendMutation.isPending || banMutation.isPending}
            />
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
    headerCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
    },
    headerTitle: {
        ...TYPOGRAPHY.h5,
    },
    countPill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.full,
    },
    countText: {
        ...TYPOGRAPHY.labelSmall,
        fontWeight: '600',
    },

    // Search
    searchSection: {
        paddingHorizontal: SPACING.base,
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.lg,
        gap: SPACING.sm,
    },
    searchInput: {
        flex: 1,
        ...TYPOGRAPHY.body,
    },

    // Filters
    filtersSection: {
        paddingVertical: SPACING.sm,
    },
    filterList: {
        paddingHorizontal: SPACING.base,
        gap: SPACING.sm,
    },
    filterChip: {
        paddingHorizontal: SPACING.base,
        paddingVertical: SPACING.sm,
        borderRadius: RADIUS.full,
        marginRight: SPACING.sm,
    },
    filterChipText: {
        ...TYPOGRAPHY.labelSmall,
    },

    // List
    listContent: {
        padding: SPACING.base,
    },
    emptyList: {
        flex: 1,
    },

    // User Row
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.base,
        borderRadius: RADIUS.lg,
        gap: SPACING.md,
    },
    avatarWrapper: {},
    avatar: {
        width: 48,
        height: 48,
        borderRadius: RADIUS.full,
    },
    avatarFallback: {
        width: 48,
        height: 48,
        borderRadius: RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitial: {
        ...TYPOGRAPHY.h5,
    },
    userContent: {
        flex: 1,
    },
    userTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        marginBottom: 2,
    },
    userName: {
        ...TYPOGRAPHY.label,
        flex: 1,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.sm,
        gap: 4,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        ...TYPOGRAPHY.caption,
        fontWeight: '500',
    },
    userHandle: {
        ...TYPOGRAPHY.caption,
        marginBottom: SPACING.xs,
    },
    userMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    rolePill: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.xs,
    },
    roleText: {
        fontSize: 10,
        fontWeight: '600',
    },
    emailText: {
        ...TYPOGRAPHY.caption,
        flex: 1,
    },
    actionButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    actionBtn: {
        width: 32,
        height: 32,
        borderRadius: RADIUS.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default UserManagementScreen;
