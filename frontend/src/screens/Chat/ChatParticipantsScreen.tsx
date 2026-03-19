import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { ChatStackParamList, ChatParticipant, ChatParticipantUser } from '../../types';
import { useTheme } from '../../theme';
import { chatService } from '../../services';
import { LoadingSpinner, EmptyState } from '../../components';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<ChatStackParamList, 'ChatParticipants'>;
type ScreenRouteProp = RouteProp<ChatStackParamList, 'ChatParticipants'>;

// ============================================================================
// COMPONENT
// ============================================================================
export const ChatParticipantsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ScreenRouteProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();

    const { postId } = route.params;

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['chatParticipants', postId],
        queryFn: () => chatService.getParticipants(postId),
    });

    const participants = (data?.data as any)?.participants || [];

    // =========================================================================
    // RENDER ITEM
    // =========================================================================
    const renderParticipant = useCallback(({ item, index }: { item: any; index: number }) => {
        // Backend returns { user: {...}, joinedAt, lastSeenAt }
        const user = item.user || item.userId;
        const userId = user?._id;
        const displayName = user?.profile?.displayName || user?.username || 'Unknown User';
        const avatarUrl = user?.profile?.avatar?.url;
        const joinedAt = item.joinedAt;

        const handlePress = () => {
            if (userId) {
                // Navigate to user profile within ChatStack (so back works correctly)
                navigation.navigate('UserProfile', { userId });
            }
        };

        return (
            <TouchableOpacity
                style={[styles.participantItem, { backgroundColor: colors.surface }]}
                onPress={handlePress}
                activeOpacity={0.7}
            >
                {/* Avatar */}
                <View style={styles.avatarContainer}>
                    {avatarUrl ? (
                        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                    ) : (
                        <View style={[styles.avatar, styles.avatarPlaceholder, { backgroundColor: colors.primary + '20' }]}>
                            <Ionicons name="person" size={20} color={colors.primary} />
                        </View>
                    )}
                    <View style={[styles.activeIndicator, { backgroundColor: '#34C759' }]} />
                </View>

                {/* Info */}
                <View style={styles.participantInfo}>
                    <Text style={[styles.participantName, { color: colors.text }]}>
                        {displayName}
                    </Text>
                    {joinedAt && (
                        <Text style={[styles.participantMeta, { color: colors.textSecondary }]}>
                            Joined {formatRelativeTime(joinedAt)}
                        </Text>
                    )}
                </View>

                {/* Arrow indicator */}
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
        );
    }, [colors, navigation]);

    // =========================================================================
    // RENDER
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.background }]}>
                <LoadingSpinner size="lg" />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        Participants
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                        {participants.length} {participants.length === 1 ? 'member' : 'members'}
                    </Text>
                </View>
            </View>

            {/* Participants List */}
            <FlatList
                data={participants}
                keyExtractor={(item, index) => item._id || item.user?._id || `participant-${index}`}
                renderItem={renderParticipant}
                contentContainerStyle={[
                    styles.listContent,
                    participants.length === 0 && styles.emptyList,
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
                        title="No Participants"
                        description="Be the first to join this chat!"
                    />
                }
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backBtn: { padding: 4 },
    headerContent: { flex: 1 },
    headerTitle: { fontSize: 20, fontWeight: '700' },
    headerSubtitle: { fontSize: 13, marginTop: 2 },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },
    separator: { height: 10 },

    // Participant Item
    participantItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 14,
        gap: 14,
    },
    avatarContainer: { position: 'relative' },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarPlaceholder: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeIndicator: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#fff',
    },
    participantInfo: { flex: 1 },
    participantName: { fontSize: 16, fontWeight: '600' },
    participantMeta: { fontSize: 13, marginTop: 2 },
    leftBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    leftText: { fontSize: 12, fontWeight: '500' },
});

export default ChatParticipantsScreen;
