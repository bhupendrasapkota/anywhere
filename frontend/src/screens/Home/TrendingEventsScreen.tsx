import React, { useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Image,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';

import { HomeStackParamList, Post, PostAuthor } from '../../types';
import { useTheme } from '../../theme';
import { postService } from '../../services';
import { HeaderWithAction, LoadingSpinner } from '../../components';
import { formatEventDateRange } from '../../utils';

// ============================================================================
// CONSTANTS
// ============================================================================
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 32;
const CARD_HEIGHT = 200;

// ============================================================================
// TYPES
// ============================================================================
type TrendingEventsScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'TrendingEvents'>;

// ============================================================================
// EVENT CARD COMPONENT - Modern Card with Overlay
// ============================================================================
interface EventCardProps {
    post: Post;
    onPress: () => void;
    rank: number;
}

const EventCard: React.FC<EventCardProps> = ({ post, onPress, rank }) => {
    const { colors, radius } = useTheme();

    const author = typeof post.authorId === 'object' ? (post.authorId as PostAuthor) : null;
    const authorName = author?.profile?.displayName || author?.username || 'Unknown';
    const authorAvatar = author?.profile?.avatar?.url;
    const mediaUrl = post.content?.media?.[0]?.url;

    const getRankColor = () => {
        if (rank === 1) return '#FFD700'; // Gold
        if (rank === 2) return '#C0C0C0'; // Silver
        if (rank === 3) return '#CD7F32'; // Bronze
        return colors.textTertiary;
    };

    return (
        <TouchableOpacity
            style={[styles.eventCard, { borderRadius: radius.lg }]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* Background Image */}
            {mediaUrl ? (
                <Image source={{ uri: mediaUrl }} style={styles.cardImage} resizeMode="cover" />
            ) : (
                <View style={[styles.cardImage, { backgroundColor: colors.surface }]}>
                    <Ionicons name="flame" size={48} color={colors.textTertiary} />
                </View>
            )}

            {/* Gradient Overlay */}
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.85)']}
                style={styles.gradient}
            />

            {/* Rank Badge */}
            <View style={[styles.rankBadge, { backgroundColor: getRankColor() }]}>
                <Text style={styles.rankText}>#{rank}</Text>
            </View>

            {/* Content Overlay */}
            <View style={styles.cardContent}>
                {/* Title */}
                <Text style={styles.cardTitle} numberOfLines={2}>
                    {post.content?.title || 'Untitled Event'}
                </Text>

                {/* Event Date */}
                {post.event?.startTime && (
                    <View style={styles.dateContainer}>
                        <Ionicons name="calendar" size={14} color="#fff" />
                        <Text style={styles.dateText}>
                            {formatEventDateRange(post.event.startTime, post.event.endTime)}
                        </Text>
                    </View>
                )}

                {/* Bottom Row: Author + Metrics */}
                <View style={styles.bottomRow}>
                    {/* Author */}
                    <View style={styles.authorContainer}>
                        {authorAvatar ? (
                            <Image source={{ uri: authorAvatar }} style={styles.authorAvatar} />
                        ) : (
                            <View style={[styles.authorAvatar, { backgroundColor: colors.primary }]}>
                                <Text style={styles.authorInitial}>
                                    {authorName.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                        <Text style={styles.authorName} numberOfLines={1}>{authorName}</Text>
                    </View>

                    {/* Metrics */}
                    <View style={styles.metricsRow}>
                        <View style={styles.metricItem}>
                            <Ionicons name="heart" size={14} color="#FF6B6B" />
                            <Text style={styles.metricValue}>{post.metrics?.interestedCount || 0}</Text>
                        </View>
                        <View style={styles.metricItem}>
                            <Ionicons name="people" size={14} color="#4ECDC4" />
                            <Text style={styles.metricValue}>{post.metrics?.attendingCount || 0}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const TrendingEventsScreen: React.FC = () => {
    const navigation = useNavigation<TrendingEventsScreenNavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: trendingResponse,
        isLoading,
        isRefetching,
        refetch,
        error,
    } = useQuery({
        queryKey: ['trending', 'all'],
        queryFn: () => postService.getTrending(1, 50),
    });

    // Extract posts from response (backend returns { data: { events, count } })
    const posts: Post[] = trendingResponse?.data?.events || [];

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handlePostPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    // =========================================================================
    // RENDER
    // =========================================================================
    const renderEventItem = useCallback(({ item, index }: { item: Post; index: number }) => (
        <EventCard post={item} onPress={() => handlePostPress(item._id)} rank={index + 1} />
    ), [handlePostPress]);

    const renderEmptyState = useCallback(() => (
        <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.warning + '20' }]}>
                <Ionicons name="flame-outline" size={56} color={colors.warning} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Trending Events</Text>
            <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                Popular events will appear here based on community engagement
            </Text>
        </View>
    ), [colors]);

    if (isLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title="Trending 🔥"
                    closeIcon="back"
                    onClose={() => navigation.goBack()}
                    showAction={false}
                />
                <View style={styles.loadingContainer}>
                    <LoadingSpinner size="lg" />
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title="Trending 🔥"
                    closeIcon="back"
                    onClose={() => navigation.goBack()}
                    showAction={false}
                />
                <View style={styles.errorContainer}>
                    <Ionicons name="cloud-offline-outline" size={56} color={colors.error} />
                    <Text style={[styles.errorTitle, { color: colors.text }]}>Oops!</Text>
                    <Text style={[styles.errorText, { color: colors.textSecondary }]}>
                        Couldn't load trending events
                    </Text>
                    <TouchableOpacity
                        style={[styles.retryButton, { backgroundColor: colors.primary }]}
                        onPress={() => refetch()}
                    >
                        <Ionicons name="refresh" size={18} color="#fff" />
                        <Text style={styles.retryText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <HeaderWithAction
                title="Trending 🔥"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            {/* Stats Banner */}
            {posts.length > 0 && (
                <View style={[styles.statsBanner, { backgroundColor: colors.surface }]}>
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: colors.warning }]}>{posts.length}</Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Hot Events</Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: colors.error }]}>
                            {posts.reduce((sum, p) => sum + (p.metrics?.interestedCount || 0), 0)}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Interest</Text>
                    </View>
                </View>
            )}

            <FlatList
                data={posts}
                renderItem={renderEventItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={[
                    styles.listContent,
                    { paddingBottom: insets.bottom + 20 },
                    posts.length === 0 && styles.emptyList,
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
                ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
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

    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    errorTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginTop: 16,
    },
    errorText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 4,
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 24,
        marginTop: 20,
        gap: 8,
    },
    retryText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },

    statsBanner: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginVertical: 12,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: '700',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 32,
        marginHorizontal: 16,
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    emptyList: {
        flex: 1,
    },

    // Event Card
    eventCard: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        overflow: 'hidden',
    },
    cardImage: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradient: {
        ...StyleSheet.absoluteFillObject,
    },
    rankBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 16,
    },
    rankText: {
        color: '#000',
        fontSize: 13,
        fontWeight: '800',
    },
    cardContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
    },
    cardTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 6,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 10,
    },
    dateText: {
        color: '#fff',
        fontSize: 13,
        opacity: 0.9,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    authorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
    },
    authorAvatar: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    authorInitial: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    authorName: {
        color: '#fff',
        fontSize: 13,
        opacity: 0.9,
        flex: 1,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metricValue: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },

    // Empty State
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyIcon: {
        width: 120,
        height: 120,
        borderRadius: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
});

export default TrendingEventsScreen;
