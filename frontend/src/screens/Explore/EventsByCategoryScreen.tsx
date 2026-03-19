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
import { useQuery } from '@tanstack/react-query';

import { ExploreStackParamList, Post, EventCategory } from '../../types';
import { useTheme } from '../../theme';
import { postService } from '../../services';
import { LoadingSpinner, HeaderWithAction } from '../../components';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<ExploreStackParamList, 'EventsByCategory'>;
type ScreenRouteProp = RouteProp<ExploreStackParamList, 'EventsByCategory'>;

interface CategoryMeta {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================
const CATEGORY_META: Record<EventCategory, CategoryMeta> = {
    concert: { label: 'Concerts', icon: 'musical-notes', color: '#8B5CF6' },
    festival: { label: 'Festivals', icon: 'sparkles', color: '#F59E0B' },
    sports: { label: 'Sports', icon: 'football', color: '#10B981' },
    party: { label: 'Parties', icon: 'balloon', color: '#EC4899' },
    meetup: { label: 'Meetups', icon: 'people', color: '#3B82F6' },
    food: { label: 'Food & Drink', icon: 'restaurant', color: '#F97316' },
    nightlife: { label: 'Nightlife', icon: 'moon', color: '#6366F1' },
    other: { label: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const EventsByCategoryScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ScreenRouteProp>();
    const { colors } = useTheme();

    const { category } = route.params;
    const meta = CATEGORY_META[category];

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: ['eventsByCategory', category],
        queryFn: () => postService.getByCategory(category, 1, 30),
        staleTime: 1000 * 60 * 5,
    });

    const responseData = data?.data as { events?: Post[] } | undefined;
    const events: Post[] = responseData?.events || [];

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleEventPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    // =========================================================================
    // RENDER EVENT CARD
    // =========================================================================
    const renderEventItem = useCallback(({ item }: { item: Post }) => {
        const firstMedia = item.content?.media?.[0];
        const thumbnailUrl = firstMedia?.thumbnailUrl || firstMedia?.url;
        const username = typeof item.authorId === 'object' ? item.authorId?.username : null;

        return (
            <TouchableOpacity
                style={[styles.eventCard, { backgroundColor: colors.surface }]}
                onPress={() => handleEventPress(item._id)}
                activeOpacity={0.7}
            >
                {/* Thumbnail */}
                {thumbnailUrl ? (
                    <Image source={{ uri: thumbnailUrl }} style={styles.thumbnail} />
                ) : (
                    <View style={[styles.thumbnailFallback, { backgroundColor: meta.color + '20' }]}>
                        <Ionicons name={meta.icon} size={28} color={meta.color} />
                    </View>
                )}

                {/* Content */}
                <View style={styles.eventContent}>
                    <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={2}>
                        {item.content?.title || 'Untitled'}
                    </Text>

                    {/* Date */}
                    {item.event?.startTime && (
                        <View style={styles.metaRow}>
                            <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                {new Date(item.event.startTime).toLocaleDateString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                })}
                            </Text>
                        </View>
                    )}

                    {/* Author */}
                    {username && (
                        <View style={styles.metaRow}>
                            <Ionicons name="person-outline" size={14} color={colors.textSecondary} />
                            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                @{username}
                            </Text>
                        </View>
                    )}

                    {/* Metrics */}
                    <View style={styles.metricsRow}>
                        <View style={styles.metric}>
                            <Ionicons name="heart" size={14} color={colors.error} />
                            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                                {item.metrics?.interestedCount || 0}
                            </Text>
                        </View>
                        <View style={styles.metric}>
                            <Ionicons name="people" size={14} color={colors.primary} />
                            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                                {item.metrics?.attendingCount || 0}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Arrow */}
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
        );
    }, [colors, meta, handleEventPress]);

    const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

    // =========================================================================
    // EMPTY STATE
    // =========================================================================
    const renderEmptyState = useCallback(() => {
        if (isLoading) return null;

        return (
            <View style={styles.emptyState}>
                <View style={[styles.emptyIcon, { backgroundColor: meta.color + '15' }]}>
                    <Ionicons name={meta.icon} size={40} color={meta.color} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    No {meta.label.toLowerCase()} yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                    Check back later for upcoming events
                </Text>
            </View>
        );
    }, [isLoading, meta, colors]);

    // =========================================================================
    // LOADING
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title={meta.label}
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

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <HeaderWithAction
                title={meta.label}
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            {/* Category Header */}
            <View style={[styles.categoryHeader, { backgroundColor: meta.color + '10' }]}>
                <View style={[styles.categoryIcon, { backgroundColor: meta.color }]}>
                    <Ionicons name={meta.icon} size={24} color="#fff" />
                </View>
                <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryTitle, { color: colors.text }]}>
                        {meta.label}
                    </Text>
                    <Text style={[styles.categoryCount, { color: colors.textSecondary }]}>
                        {events.length} {events.length === 1 ? 'event' : 'events'} found
                    </Text>
                </View>
            </View>

            {/* Events List */}
            <FlatList
                data={events}
                keyExtractor={(item) => item._id}
                renderItem={renderEventItem}
                contentContainerStyle={[
                    styles.listContent,
                    events.length === 0 && styles.listContentEmpty,
                ]}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={renderSeparator}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={isFetching && !isLoading}
                        onRefresh={refetch}
                        tintColor={colors.primary}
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

    // Category Header
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 14,
    },
    categoryIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryInfo: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    categoryCount: {
        fontSize: 13,
        marginTop: 2,
    },

    // List
    listContent: {
        padding: 16,
    },
    listContentEmpty: {
        flex: 1,
    },
    separator: {
        height: 12,
    },

    // Event Card
    eventCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 16,
        gap: 14,
    },
    thumbnail: {
        width: 72,
        height: 72,
        borderRadius: 12,
    },
    thumbnailFallback: {
        width: 72,
        height: 72,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    eventContent: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 15,
        fontWeight: '600',
        lineHeight: 20,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        gap: 6,
    },
    metaText: {
        fontSize: 12,
    },
    metricsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 14,
    },
    metric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metricText: {
        fontSize: 12,
    },

    // Empty State
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 80,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 20,
    },
    emptySubtitle: {
        fontSize: 14,
        marginTop: 6,
        textAlign: 'center',
    },
});

export default EventsByCategoryScreen;
