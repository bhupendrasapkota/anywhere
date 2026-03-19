import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { ProfileStackParamList, UserPreview } from '../../types';
import { useTheme } from '../../theme';
import { useToast } from '../../store';
import { userService } from '../../services';
import { HeaderWithAction, Avatar, ConfirmationModal } from '../../components';
import { getErrorMessage } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type BlockedUsersScreenNavigationProp = NativeStackNavigationProp<
    ProfileStackParamList,
    'BlockedUsers'
>;

// ============================================================================
// COMPONENT
// ============================================================================
export const BlockedUsersScreen: React.FC = () => {
    const navigation = useNavigation<BlockedUsersScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();

    // =========================================================================
    // STATE
    // =========================================================================
    const [selectedUser, setSelectedUser] = useState<UserPreview | null>(null);
    const [showUnblockModal, setShowUnblockModal] = useState(false);

    // =========================================================================
    // QUERIES
    // =========================================================================
    const {
        data: blockedUsersResponse,
        isLoading,
        isRefetching,
        refetch,
    } = useQuery({
        queryKey: ['blockedUsers'],
        queryFn: () => userService.getBlockedUsers(),
    });

    // Extract blocked users array from response
    const blockedUsers: UserPreview[] = blockedUsersResponse?.data || [];

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const unblockMutation = useMutation({
        mutationFn: (userId: string) => userService.unblockUser(userId),
        onSuccess: () => {
            toast.success('User unblocked');

            // Invalidate all relevant queries for instant UI update
            queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
            queryClient.invalidateQueries({ queryKey: ['feed'] });
            queryClient.invalidateQueries({ queryKey: ['trending'] });
            queryClient.invalidateQueries({ queryKey: ['upcoming'] });

            setShowUnblockModal(false);
            setSelectedUser(null);
        },
        onError: (err: unknown) => {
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
        },
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleUnblockPress = useCallback((user: UserPreview) => {
        setSelectedUser(user);
        setShowUnblockModal(true);
    }, []);

    const handleConfirmUnblock = useCallback(() => {
        if (selectedUser) {
            unblockMutation.mutate(selectedUser._id);
        }
    }, [selectedUser, unblockMutation]);

    // =========================================================================
    // RENDER ITEM
    // =========================================================================
    const renderBlockedUser = useCallback(
        ({ item }: { item: UserPreview }) => (
            <View
                style={[
                    styles.userCard,
                    { backgroundColor: colors.surface, borderRadius: radius.md },
                ]}
            >
                <View style={styles.userInfo}>
                    <Avatar
                        source={item.profile?.avatar?.url}
                        name={item.profile?.displayName || item.username}
                        size="md"
                    />
                    <View style={styles.userText}>
                        <Text style={[styles.displayName, { color: colors.text }]}>
                            {item.profile?.displayName || item.username}
                        </Text>
                        <Text style={[styles.username, { color: colors.textSecondary }]}>
                            @{item.username}
                        </Text>
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.unblockButton, { backgroundColor: colors.primary + '15' }]}
                    onPress={() => handleUnblockPress(item)}
                    activeOpacity={0.7}
                >
                    <Ionicons name="person-add-outline" size={16} color={colors.primary} />
                    <Text style={[styles.unblockText, { color: colors.primary }]}>Unblock</Text>
                </TouchableOpacity>
            </View>
        ),
        [colors, radius, handleUnblockPress]
    );

    const renderEmptyState = useCallback(
        () => (
            <View style={styles.emptyContainer}>
                <View style={[styles.emptyIcon, { backgroundColor: colors.surface }]}>
                    <Ionicons name="ban-outline" size={48} color={colors.textTertiary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    No Blocked Users
                </Text>
                <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                    You haven't blocked anyone yet. Users you block will appear here.
                </Text>
            </View>
        ),
        [colors]
    );

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <HeaderWithAction
                title="Blocked Users"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={blockedUsers}
                    renderItem={renderBlockedUser}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + 20 },
                        blockedUsers.length === 0 && styles.emptyList,
                    ]}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={renderEmptyState}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={refetch}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                    ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                />
            )}

            {/* Unblock Confirmation Modal */}
            <ConfirmationModal
                visible={showUnblockModal}
                onClose={() => {
                    setShowUnblockModal(false);
                    setSelectedUser(null);
                }}
                onConfirm={handleConfirmUnblock}
                title="Unblock User"
                message={`Are you sure you want to unblock @${selectedUser?.username}? They will be able to see your content and interact with you again.`}
                confirmText="Unblock"
                cancelText="Cancel"
                type="info"
                icon="person-add-outline"
                loading={unblockMutation.isPending}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },

    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    emptyList: {
        flex: 1,
    },

    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    userText: {
        marginLeft: 12,
        flex: 1,
    },
    displayName: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 2,
    },
    username: {
        fontSize: 13,
    },

    unblockButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 4,
    },
    unblockText: {
        fontSize: 13,
        fontWeight: '600',
    },

    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default BlockedUsersScreen;
