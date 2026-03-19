import React, { useCallback, useMemo } from 'react';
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

import { HomeStackParamList, Post, PostAuthor, FeedApiResponse } from '../../types';
import { useTheme } from '../../theme';
import { postService } from '../../services';
import { AppHeader, LoadingSpinner } from '../../components';
import { formatDate } from '../../utils';
import { useAuthStore } from '../../store';

// ============================================================================
// TYPES
// ============================================================================
type FeedScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Feed'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TRENDING_HERO_WIDTH = SCREEN_WIDTH - 32;
const TRENDING_HERO_HEIGHT = 180;
const TRENDING_SMALL_WIDTH = (SCREEN_WIDTH - 44) / 2;
const TRENDING_SMALL_HEIGHT = 120;

// Helper function for time-based greeting
const getGreeting = (): { text: string; emoji: string } => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { text: 'Good Morning', emoji: '☀️' };
    if (hour >= 12 && hour < 17) return { text: 'Good Afternoon', emoji: '🌤️' };
    if (hour >= 17 && hour < 21) return { text: 'Good Evening', emoji: '🌅' };
    return { text: 'Good Night', emoji: '🌙' };
};

// ============================================================================
// POST CARD COMPONENT
// ============================================================================
interface PostCardProps {
    post: Post;
    onPress: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onPress }) => {
    const { colors, radius } = useTheme();

    // Extract first image URL (skip videos for thumbnail)
    const firstImage = post.content?.media?.find(m => m.mediaType === 'image');
    const mediaUrl = firstImage?.url || post.content?.media?.[0]?.url; // Fallback to first item if no images

    // Author can be populated object or just ID string
    const author = typeof post.authorId === 'object' ? post.authorId as PostAuthor : null;
    const authorName = author?.profile?.displayName || author?.username || 'Unknown';
    const authorAvatar = author?.profile?.avatar?.url;
    const authorInitial = authorName.charAt(0).toUpperCase();

    return (
        <TouchableOpacity
            style={[styles.postCard, { backgroundColor: colors.surface, borderRadius: radius.md }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Media */}
            {mediaUrl && (
                <Image
                    source={{ uri: mediaUrl }}
                    style={[styles.postImage, { borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md }]}
                />
            )}

            {/* Content */}
            <View style={styles.postContent}>
                {/* Author Row */}
                <View style={styles.authorRow}>
                    <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                        {authorAvatar ? (
                            <Image source={{ uri: authorAvatar }} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>{authorInitial}</Text>
                        )}
                    </View>
                    <View style={styles.authorInfo}>
                        <Text style={[styles.authorName, { color: colors.text }]}>{authorName}</Text>
                        <Text style={[styles.postDate, { color: colors.textTertiary }]}>
                            {formatDate(post.createdAt, { month: 'short', day: 'numeric' })}
                        </Text>
                    </View>
                </View>

                {/* Title */}
                <Text style={[styles.postTitle, { color: colors.text }]} numberOfLines={2}>
                    {post.content?.title || 'Untitled Post'}
                </Text>

                {/* Description */}
                {post.content?.description && (
                    <Text style={[styles.postDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                        {post.content.description}
                    </Text>
                )}

                {/* Location */}
                {post.location?.placeName && (
                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={14} color={colors.textTertiary} />
                        <Text style={[styles.locationText, { color: colors.textTertiary }]} numberOfLines={1}>
                            {post.location.placeName}
                        </Text>
                    </View>
                )}

                {/* Metrics Row */}
                <View style={styles.metricsRow}>
                    <View style={styles.metric}>
                        <Ionicons name="eye-outline" size={14} color={colors.textTertiary} />
                        <Text style={[styles.metricText, { color: colors.textTertiary }]}>
                            {post.metrics?.viewCount || 0}
                        </Text>
                    </View>
                    <View style={styles.metric}>
                        <Ionicons name="heart-outline" size={14} color={colors.textTertiary} />
                        <Text style={[styles.metricText, { color: colors.textTertiary }]}>
                            {post.metrics?.interestedCount || 0}
                        </Text>
                    </View>
                    <View style={styles.metric}>
                        <Ionicons name="people-outline" size={14} color={colors.textTertiary} />
                        <Text style={[styles.metricText, { color: colors.textTertiary }]}>
                            {post.metrics?.attendingCount || 0}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// TRENDING CARD COMPONENTS - Premium Design
// ============================================================================
interface TrendingHeroCardProps {
    post: Post;
    onPress: () => void;
}

const TrendingHeroCard: React.FC<TrendingHeroCardProps> = ({ post, onPress }) => {
    const { colors, radius } = useTheme();
    const mediaUrl = post.content?.media?.[0]?.url;
    const author = typeof post.authorId === 'object' ? (post.authorId as PostAuthor) : null;
    const authorName = author?.profile?.displayName || author?.username || 'Unknown';

    return (
        <TouchableOpacity
            style={[styles.trendingHeroCard, { borderRadius: radius.lg }]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {mediaUrl ? (
                <Image source={{ uri: mediaUrl }} style={styles.trendingHeroImage} resizeMode="cover" />
            ) : (
                <View style={[styles.trendingHeroImage, { backgroundColor: colors.surface }]}>
                    <Ionicons name="flame" size={48} color={colors.warning} />
                </View>
            )}
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.85)']}
                style={styles.trendingGradient}
            />
            {/* #1 Badge */}
            <View style={styles.heroBadge}>
                <Ionicons name="trophy" size={14} color="#FFD700" />
                <Text style={styles.heroBadgeText}>#1 Trending</Text>
            </View>
            {/* Content */}
            <View style={styles.heroContent}>
                <Text style={styles.heroTitle} numberOfLines={2}>
                    {post.content?.title || 'Untitled'}
                </Text>
                <View style={styles.heroMeta}>
                    <Text style={styles.heroAuthor}>by {authorName}</Text>
                    <View style={styles.heroMetrics}>
                        <View style={styles.heroMetric}>
                            <Ionicons name="heart" size={14} color="#FF6B6B" />
                            <Text style={styles.heroMetricText}>{post.metrics?.interestedCount || 0}</Text>
                        </View>
                        <View style={styles.heroMetric}>
                            <Ionicons name="people" size={14} color="#4ECDC4" />
                            <Text style={styles.heroMetricText}>{post.metrics?.attendingCount || 0}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

interface TrendingSmallCardProps {
    post: Post;
    onPress: () => void;
    rank: number;
}

const TrendingSmallCard: React.FC<TrendingSmallCardProps> = ({ post, onPress, rank }) => {
    const { colors, radius } = useTheme();
    const mediaUrl = post.content?.media?.[0]?.url;

    const getRankColor = () => {
        if (rank === 2) return '#C0C0C0'; // Silver
        if (rank === 3) return '#CD7F32'; // Bronze
        return colors.primary;
    };

    return (
        <TouchableOpacity
            style={[styles.trendingSmallCard, { borderRadius: radius.md }]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {mediaUrl ? (
                <Image source={{ uri: mediaUrl }} style={styles.trendingSmallImage} resizeMode="cover" />
            ) : (
                <View style={[styles.trendingSmallImage, { backgroundColor: colors.surface }]}>
                    <Ionicons name="image-outline" size={24} color={colors.textTertiary} />
                </View>
            )}
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.8)']}
                style={styles.trendingGradient}
            />
            {/* Rank Badge */}
            <View style={[styles.smallRankBadge, { backgroundColor: getRankColor() }]}>
                <Text style={styles.smallRankText}>#{rank}</Text>
            </View>
            {/* Content */}
            <View style={styles.smallContent}>
                <Text style={styles.smallTitle} numberOfLines={2}>
                    {post.content?.title || 'Untitled'}
                </Text>
                <View style={styles.smallMetric}>
                    <Ionicons name="heart" size={12} color="#FF6B6B" />
                    <Text style={styles.smallMetricText}>{post.metrics?.interestedCount || 0}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};


// ============================================================================
// FEED SCREEN COMPONENT
// ============================================================================
export const FeedScreen: React.FC = () => {
    const navigation = useNavigation<FeedScreenNavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const user = useAuthStore((state) => state.user);

    // Get time-based greeting
    const greeting = useMemo(() => getGreeting(), []);
    const displayName = user?.profile?.displayName || user?.username || 'there';

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: feedResponse,
        isLoading: isFeedLoading,
        isFetching: isFeedFetching,
        refetch: refetchFeed,
        error: feedError,
    } = useQuery({
        queryKey: ['feed'],
        queryFn: () => postService.getFeed(1, 20),
        staleTime: 1000 * 60 * 5, // 5 minutes
    });

    const feedData = feedResponse?.data as FeedApiResponse<Post> | undefined;
    const posts: Post[] = feedData?.posts || [];

    // Trending posts query (backend returns { data: { events, count } })
    const { data: trendingResponse } = useQuery({
        queryKey: ['trending'],
        queryFn: () => postService.getTrending(1, 10),
    });

    // Extract trending posts (backend returns { data: { events: [...], count } })
    const trendingPosts: Post[] = trendingResponse?.data?.events || [];

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handlePostPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    const handleTrendingPress = useCallback(() => {
        navigation.navigate('TrendingEvents');
    }, [navigation]);

    const handleUpcomingPress = useCallback(() => {
        navigation.navigate('UpcomingEvents');
    }, [navigation]);

    // =========================================================================
    // RENDER FUNCTIONS
    // =========================================================================
    const renderPostItem = useCallback(({ item }: { item: Post }) => (
        <PostCard post={item} onPress={() => handlePostPress(item._id)} />
    ), [handlePostPress]);

    // Feed header with greeting and trending
    const renderHeader = useMemo(() => (
        <View style={styles.headerContainer}>
            {/* Greeting & Quick Actions Row */}
            <View style={styles.greetingRow}>
                {/* Greeting Card */}
                <View style={[styles.greetingCard, { backgroundColor: colors.surface }]}>
                    <Text style={styles.greetingEmoji}>{greeting.emoji}</Text>
                    <View style={styles.greetingTextContainer}>
                        <Text style={[styles.greetingText, { color: colors.text }]}>
                            {greeting.text}
                        </Text>
                        <Text style={[styles.greetingName, { color: colors.textSecondary }]} numberOfLines={1}>
                            {displayName}!
                        </Text>
                    </View>
                </View>

                {/* Upcoming Button */}
                <TouchableOpacity
                    style={[styles.quickAction, { backgroundColor: colors.surface }]}
                    onPress={handleUpcomingPress}
                >
                    <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                    <Text style={[styles.quickActionText, { color: colors.text }]}>Upcoming</Text>
                </TouchableOpacity>
            </View>

            {/* Trending Section - New Premium Design */}
            {trendingPosts.length > 0 && (
                <View style={styles.trendingSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>🔥 Trending Now</Text>
                        <TouchableOpacity onPress={handleTrendingPress}>
                            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Hero Card - #1 Trending */}
                    {trendingPosts[0] && (
                        <TrendingHeroCard
                            post={trendingPosts[0]}
                            onPress={() => handlePostPress(trendingPosts[0]._id)}
                        />
                    )}

                    {/* Small Cards Grid - #2 to #5 */}
                    {trendingPosts.length > 1 && (
                        <View style={styles.trendingGrid}>
                            {trendingPosts.slice(1, 5).map((post, index) => (
                                <TrendingSmallCard
                                    key={`trending-${post._id}`}
                                    post={post}
                                    onPress={() => handlePostPress(post._id)}
                                    rank={index + 2}
                                />
                            ))}
                        </View>
                    )}
                </View>
            )}

            {/* Feed Title */}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>📍 Near You</Text>
            </View>
        </View>
    ), [colors, trendingPosts, handlePostPress, handleTrendingPress, handleUpcomingPress]);

    const renderEmptyState = useMemo(() => (
        <View style={styles.emptyContainer}>
            <Ionicons name="compass-outline" size={64} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Posts Nearby</Text>
            <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                Be the first to share something in your area!
            </Text>
        </View>
    ), [colors]);

    const renderErrorState = useMemo(() => (
        <View style={styles.emptyContainer}>
            <Ionicons name="alert-circle-outline" size={64} color={colors.error} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Something went wrong</Text>
            <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                Please check your connection and try again
            </Text>
            <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: colors.primary }]}
                onPress={() => refetchFeed()}
            >
                <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
        </View>
    ), [colors, refetchFeed]);

    // =========================================================================
    // LOADING STATE
    // =========================================================================
    if (isFeedLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <AppHeader />
                <View style={styles.loadingContainer}>
                    <LoadingSpinner size="lg" />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                        Loading your feed...
                    </Text>
                </View>
            </View>
        );
    }

    // =========================================================================
    // MAIN RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <AppHeader />

            {feedError ? (
                renderErrorState
            ) : (
                <FlatList
                    data={posts}
                    renderItem={renderPostItem}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingBottom: insets.bottom + 80 },
                        posts.length === 0 && styles.emptyList,
                    ]}
                    ListHeaderComponent={renderHeader}
                    ListEmptyComponent={renderEmptyState}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isFeedFetching}
                            onRefresh={refetchFeed}
                            tintColor={colors.primary}
                            colors={[colors.primary]}
                        />
                    }
                    ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
                />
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

    // Loading
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
    },

    // List
    listContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    emptyList: {
        flex: 1,
    },

    // Post Card
    postCard: {
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: 200,
    },
    postContent: {
        padding: 14,
    },

    // Author
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    authorInfo: {
        marginLeft: 10,
    },
    authorName: {
        fontSize: 14,
        fontWeight: '600',
    },
    postDate: {
        fontSize: 12,
    },

    // Content
    postTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    postDescription: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 8,
    },

    // Location
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 10,
    },
    locationText: {
        fontSize: 13,
        flex: 1,
    },

    // Metrics
    metricsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    metric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metricText: {
        fontSize: 13,
    },

    // Empty/Error States
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 8,
    },
    emptyDescription: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    retryButton: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },

    // Header & Quick Actions
    headerContainer: {
        marginBottom: 16,
    },
    quickActions: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    quickAction: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
    },
    quickActionText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // Greeting Card
    greetingRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 16,
    },
    greetingCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        gap: 8,
    },
    greetingEmoji: {
        fontSize: 20,
    },
    greetingTextContainer: {
        flex: 1,
    },
    greetingText: {
        fontSize: 13,
        fontWeight: '600',
    },
    greetingName: {
        fontSize: 11,
        marginTop: 1,
    },

    // Trending Section - Premium Design
    trendingSection: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    seeAll: {
        fontSize: 14,
        fontWeight: '500',
    },
    trendingGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 14,
    },

    // Hero Card (#1)
    trendingHeroCard: {
        width: TRENDING_HERO_WIDTH,
        height: TRENDING_HERO_HEIGHT,
        overflow: 'hidden',
    },
    trendingHeroImage: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    trendingGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    heroBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
        gap: 6,
    },
    heroBadgeText: {
        color: '#FFD700',
        fontSize: 12,
        fontWeight: '700',
    },
    heroContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 8,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 3,
    },
    heroMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    heroAuthor: {
        color: '#fff',
        fontSize: 13,
        opacity: 0.9,
    },
    heroMetrics: {
        flexDirection: 'row',
        gap: 12,
    },
    heroMetric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    heroMetricText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },

    // Small Cards (#2-5)
    trendingSmallCard: {
        width: TRENDING_SMALL_WIDTH,
        height: TRENDING_SMALL_HEIGHT,
        overflow: 'hidden',
    },
    trendingSmallImage: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    smallRankBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    smallRankText: {
        color: '#000',
        fontSize: 11,
        fontWeight: '800',
    },
    smallContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 10,
    },
    smallTitle: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 4,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    smallMetric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    smallMetricText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },
});

export default FeedScreen;
