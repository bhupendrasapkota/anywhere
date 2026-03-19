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

// ============================================================================
// TYPES
// ============================================================================
type UpcomingEventsScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'UpcomingEvents'>;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
const getDaysUntil = (dateStr: string): number => {
    const eventDate = new Date(dateStr);
    const now = new Date();
    return Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

const getDaysLabel = (days: number): string => {
    if (days <= 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
};

// ============================================================================
// EVENT CARD COMPONENT - Timeline Style
// ============================================================================
interface EventCardProps {
    post: Post;
    onPress: () => void;
    isFirst: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ post, onPress, isFirst }) => {
    const { colors, radius } = useTheme();

    const author = typeof post.authorId === 'object' ? (post.authorId as PostAuthor) : null;
    const authorName = author?.profile?.displayName || author?.username || 'Unknown';
    const mediaUrl = post.content?.media?.[0]?.url;
    const daysUntil = post.event?.startTime ? getDaysUntil(post.event.startTime) : null;

    const getUrgencyColor = () => {
        if (daysUntil === null) return colors.primary;
        if (daysUntil <= 0) return '#FF4757'; // Today - Red
        if (daysUntil === 1) return '#FFA502'; // Tomorrow - Orange
        if (daysUntil <= 3) return '#FECA57'; // Soon - Yellow
        return '#2ED573'; // Plenty of time - Green
    };

    return (
        <TouchableOpacity
            style={styles.cardWrapper}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {/* Timeline Indicator */}
            <View style={styles.timeline}>
                <View style={[styles.timelineDot, { backgroundColor: getUrgencyColor() }]}>
                    <Ionicons
                        name={daysUntil !== null && daysUntil <= 0 ? 'alarm' : 'time'}
                        size={14}
                        color="#fff"
                    />
                </View>
                {!isFirst && <View style={[styles.timelineLine, { backgroundColor: colors.border }]} />}
            </View>

            {/* Card */}
            <View style={[styles.eventCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                {/* Countdown Badge */}
                {daysUntil !== null && (
                    <View style={[styles.countdownBadge, { backgroundColor: getUrgencyColor() }]}>
                        <Text style={styles.countdownText}>{getDaysLabel(daysUntil)}</Text>
                    </View>
                )}

                {/* Image Section */}
                <View style={[styles.imageContainer, { borderRadius: radius.md }]}>
                    {mediaUrl ? (
                        <Image source={{ uri: mediaUrl }} style={styles.cardImage} resizeMode="cover" />
                    ) : (
                        <LinearGradient
                            colors={[colors.primary, colors.secondary || colors.primary]}
                            style={styles.cardImage}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Ionicons name="calendar" size={32} color="#fff" />
                        </LinearGradient>
                    )}
                </View>

                {/* Content Section */}
                <View style={styles.cardContent}>
                    {/* Title */}
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                        {post.content?.title || 'Untitled Event'}
                    </Text>

                    {/* Date & Time */}
                    {post.event?.startTime && (
                        <View style={styles.infoRow}>
                            <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                            <Text style={[styles.infoText, { color: colors.primary }]}>
                                {formatEventDateRange(post.event.startTime, post.event.endTime)}
                            </Text>
                        </View>
                    )}

                    {/* Location */}
                    {post.location?.placeName && (
                        <View style={styles.infoRow}>
                            <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                            <Text style={[styles.infoText, { color: colors.textSecondary }]} numberOfLines={1}>
                                {post.location.placeName}
                            </Text>
                        </View>
                    )}

                    {/* Bottom Row */}
                    <View style={styles.bottomRow}>
                        {/* Author */}
                        <Text style={[styles.authorText, { color: colors.textTertiary }]} numberOfLines={1}>
                            by {authorName}
                        </Text>

                        {/* Metrics */}
                        <View style={styles.metricsRow}>
                            <View style={styles.metricItem}>
                                <Ionicons name="heart" size={14} color={colors.error} />
                                <Text style={[styles.metricValue, { color: colors.textSecondary }]}>
                                    {post.metrics?.interestedCount || 0}
                                </Text>
                            </View>
                            <View style={styles.metricItem}>
                                <Ionicons name="people" size={14} color={colors.success} />
                                <Text style={[styles.metricValue, { color: colors.textSecondary }]}>
                                    {post.metrics?.attendingCount || 0}
                                </Text>
                            </View>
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
export const UpcomingEventsScreen: React.FC = () => {
    const navigation = useNavigation<UpcomingEventsScreenNavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: upcomingResponse,
        isLoading,
        isRefetching,
        refetch,
        error,
    } = useQuery({
        queryKey: ['upcoming', 'all'],
        queryFn: () => postService.getUpcoming(1, 50),
    });

    // Extract posts from response (backend returns { data: { events, count } })
    const posts: Post[] = upcomingResponse?.data?.events || [];

    // Count events by urgency
    const todayCount = posts.filter(p => p.event?.startTime && getDaysUntil(p.event.startTime) <= 0).length;
    const thisWeekCount = posts.filter(p => p.event?.startTime && getDaysUntil(p.event.startTime) <= 7).length;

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
        <EventCard post={item} onPress={() => handlePostPress(item._id)} isFirst={index === 0} />
    ), [handlePostPress]);

    const renderEmptyState = useCallback(() => (
        <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="calendar-outline" size={56} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Upcoming Events</Text>
            <Text style={[styles.emptyDescription, { color: colors.textSecondary }]}>
                Events happening soon will appear here. Check back later!
            </Text>
        </View>
    ), [colors]);

    if (isLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title="Upcoming 📅"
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
                    title="Upcoming 📅"
                    closeIcon="back"
                    onClose={() => navigation.goBack()}
                    showAction={false}
                />
                <View style={styles.errorContainer}>
                    <Ionicons name="cloud-offline-outline" size={56} color={colors.error} />
                    <Text style={[styles.errorTitle, { color: colors.text }]}>Oops!</Text>
                    <Text style={[styles.errorText, { color: colors.textSecondary }]}>
                        Couldn't load upcoming events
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
                title="Upcoming 📅"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            {/* Quick Stats */}
            {posts.length > 0 && (
                <View style={styles.statsContainer}>
                    <View style={[styles.statChip, { backgroundColor: '#FF4757' + '20' }]}>
                        <Ionicons name="alarm" size={16} color="#FF4757" />
                        <Text style={[styles.statChipText, { color: '#FF4757' }]}>
                            {todayCount} Today
                        </Text>
                    </View>
                    <View style={[styles.statChip, { backgroundColor: colors.primary + '20' }]}>
                        <Ionicons name="calendar" size={16} color={colors.primary} />
                        <Text style={[styles.statChipText, { color: colors.primary }]}>
                            {thisWeekCount} This Week
                        </Text>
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

    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 10,
    },
    statChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    statChipText: {
        fontSize: 13,
        fontWeight: '600',
    },

    listContent: {
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    emptyList: {
        flex: 1,
    },

    // Card with Timeline
    cardWrapper: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    timeline: {
        width: 32,
        alignItems: 'center',
    },
    timelineDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    timelineLine: {
        position: 'absolute',
        top: -16,
        width: 2,
        height: 16,
    },

    eventCard: {
        flex: 1,
        flexDirection: 'row',
        padding: 12,
        marginLeft: 8,
    },
    countdownBadge: {
        position: 'absolute',
        top: -8,
        right: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        zIndex: 1,
    },
    countdownText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '700',
    },
    imageContainer: {
        width: 80,
        height: 80,
        overflow: 'hidden',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardContent: {
        flex: 1,
        marginLeft: 12,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 6,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    infoText: {
        fontSize: 12,
        flex: 1,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 6,
    },
    authorText: {
        fontSize: 11,
        flex: 1,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    metricValue: {
        fontSize: 12,
        fontWeight: '500',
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

export default UpcomingEventsScreen;
