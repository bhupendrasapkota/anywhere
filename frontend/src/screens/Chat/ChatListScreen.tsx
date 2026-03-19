import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { ChatStackParamList, ChatRoom, ChatRoomPost } from '../../types';
import { useTheme } from '../../theme';
import { chatService } from '../../services';
import { LoadingSpinner, EmptyState, AppHeader } from '../../components';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<ChatStackParamList, 'ChatList'>;

// ============================================================================
// COMPONENT
// ============================================================================
export const ChatListScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { colors } = useTheme();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['chatRooms'],
        queryFn: () => chatService.getMyRooms(),
        staleTime: 30000,
    });

    const rawRooms = (data?.data as any)?.rooms || [];

    // Sort by most recent message first
    const rooms = [...rawRooms].sort((a: ChatRoom, b: ChatRoom) => {
        const timeA = a.lastMessage?.timestamp ? new Date(a.lastMessage.timestamp).getTime() : 0;
        const timeB = b.lastMessage?.timestamp ? new Date(b.lastMessage.timestamp).getTime() : 0;
        return timeB - timeA; // Descending (newest first)
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleOpenChat = useCallback((room: ChatRoom) => {
        const post = room.postId as ChatRoomPost;
        const postId = typeof room.postId === 'string' ? room.postId : post._id;
        const postTitle = typeof room.postId === 'string' ? 'Chat' : post.content?.title || 'Chat';

        navigation.navigate('ChatRoom', {
            postId,
            postTitle,
            chatRoomId: room._id,
        });
    }, [navigation]);

    // =========================================================================
    // RENDER ITEM
    // =========================================================================
    const renderChatItem = useCallback(({ item, index }: { item: ChatRoom; index: number }) => {
        const post = item.postId as ChatRoomPost;
        const title = typeof item.postId === 'string' ? 'Chat Room' : post.content?.title || 'Chat Room';
        const lastMessage = item.lastMessage;
        const mediaUrl = typeof item.postId !== 'string' && (post.content as any)?.media?.[0]?.url;
        const hasUnread = ((item as any).unreadCount || 0) > 0;
        const postType = typeof item.postId !== 'string' ? (post as any).postType : 'moment';

        // Generate gradient colors based on index
        const gradientColors = [
            ['#667eea', '#764ba2'],
            ['#f093fb', '#f5576c'],
            ['#4facfe', '#00f2fe'],
            ['#43e97b', '#38f9d7'],
            ['#fa709a', '#fee140'],
            ['#a8edea', '#fed6e3'],
        ];
        const [gradStart, gradEnd] = gradientColors[index % gradientColors.length];

        return (
            <TouchableOpacity
                style={[styles.chatCard, { backgroundColor: colors.card }]}
                onPress={() => handleOpenChat(item)}
                activeOpacity={0.8}
            >
                {/* Left: Avatar with gradient background */}
                <View style={styles.avatarWrapper}>
                    {mediaUrl ? (
                        <Image source={{ uri: mediaUrl }} style={styles.avatarImage} />
                    ) : (
                        <View style={[styles.avatarGradient, { backgroundColor: gradStart }]}>
                            <Ionicons
                                name={postType === 'event' ? 'calendar' : 'camera'}
                                size={22}
                                color="#fff"
                            />
                        </View>
                    )}
                    {hasUnread && (
                        <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
                    )}
                </View>

                {/* Middle: Content */}
                <View style={styles.contentSection}>
                    <View style={styles.titleRow}>
                        <Text style={[styles.chatTitle, { color: colors.text }]} numberOfLines={1}>
                            {title}
                        </Text>
                        {lastMessage?.timestamp && (
                            <Text style={[styles.timeText, { color: colors.textTertiary }]}>
                                {formatRelativeTime(lastMessage.timestamp)}
                            </Text>
                        )}
                    </View>

                    <Text
                        style={[
                            styles.messagePreview,
                            { color: hasUnread ? colors.text : colors.textSecondary },
                            hasUnread && styles.messagePreviewBold,
                        ]}
                        numberOfLines={1}
                    >
                        {lastMessage?.content
                            ? lastMessage.content
                            : 'Start the conversation ✨'}
                    </Text>

                    {/* Bottom: Meta info */}
                    <View style={styles.metaRow}>
                        <View style={[styles.typeBadge, { backgroundColor: colors.surface }]}>
                            <Ionicons
                                name={postType === 'event' ? 'calendar-outline' : 'sparkles-outline'}
                                size={12}
                                color={colors.textTertiary}
                            />
                            <Text style={[styles.typeText, { color: colors.textTertiary }]}>
                                {postType === 'event' ? 'Event' : 'Moment'}
                            </Text>
                        </View>

                        <View style={styles.participantInfo}>
                            <Ionicons name="people" size={12} color={colors.textTertiary} />
                            <Text style={[styles.participantText, { color: colors.textTertiary }]}>
                                {item.participantCount}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Right: Unread badge or chevron */}
                {hasUnread ? (
                    <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.unreadText}>
                            {(item as any).unreadCount > 99 ? '99+' : (item as any).unreadCount}
                        </Text>
                    </View>
                ) : (
                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                )}
            </TouchableOpacity>
        );
    }, [colors, handleOpenChat]);

    // =========================================================================
    // RENDER
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <AppHeader />
                <View style={styles.loadingContainer}>
                    <LoadingSpinner size="lg" />
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <AppHeader />

            {/* Chat List */}
            <FlatList
                data={rooms}
                keyExtractor={(item, index) => item._id || `room-${index}`}
                renderItem={renderChatItem}
                contentContainerStyle={[
                    styles.listContent,
                    rooms.length === 0 && styles.emptyList,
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
                        icon="chatbubbles-outline"
                        title="No Conversations Yet"
                        description="Join an event or moment to start chatting with others"
                    />
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    listContent: { padding: 16, paddingTop: 8, gap: 12 },
    emptyList: { flex: 1, justifyContent: 'center' },

    // Chat Card
    chatCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 16,
        gap: 14,
    },

    // Avatar
    avatarWrapper: { position: 'relative' },
    avatarImage: {
        width: 56,
        height: 56,
        borderRadius: 16,
    },
    avatarGradient: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    unreadDot: {
        position: 'absolute',
        top: -2,
        right: -2,
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: '#fff',
    },

    // Content
    contentSection: { flex: 1, gap: 4 },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    chatTitle: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        marginRight: 8,
    },
    timeText: { fontSize: 12 },
    messagePreview: { fontSize: 14, lineHeight: 18 },
    messagePreviewBold: { fontWeight: '600' },

    // Meta row
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 4,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        gap: 4,
    },
    typeText: { fontSize: 11, fontWeight: '500' },
    participantInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    participantText: { fontSize: 12, fontWeight: '500' },

    // Unread badge
    unreadBadge: {
        minWidth: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
    unreadText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
    },
});

export default ChatListScreen;
