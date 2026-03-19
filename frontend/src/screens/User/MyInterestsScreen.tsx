import React, { useCallback, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { interactionService } from '../../services';
import { LoadingSpinner, EmptyState } from '../../components';
import { Post } from '../../types';
import { formatRelativeTime } from '../../utils';
import { POST_TYPE_EVENT } from '../../constants/enums';

// ============================================================================
// POST CARD COMPONENT
// ============================================================================
interface InterestCardProps {
    post: Post;
    colors: any;
    onPress: () => void;
}

const InterestCard: React.FC<InterestCardProps> = ({ post, colors, onPress }) => {
    const title = post.content?.title || 'Untitled';
    const isEvent = post.postType === POST_TYPE_EVENT;
    const mediaUrl = post.content?.media?.[0]?.url;
    const eventDate = post.event?.startTime;
    const location = post.location?.placeName;

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Thumbnail */}
            <View style={styles.thumbnailContainer}>
                {mediaUrl ? (
                    <Image source={{ uri: mediaUrl }} style={styles.thumbnail} />
                ) : (
                    <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.surface }]}>
                        <Ionicons
                            name={isEvent ? 'calendar' : 'image'}
                            size={24}
                            color={colors.textTertiary}
                        />
                    </View>
                )}
                {/* Type Badge */}
                <View style={[
                    styles.typeBadge,
                    { backgroundColor: isEvent ? colors.primary : colors.success }
                ]}>
                    <Ionicons
                        name={isEvent ? 'calendar' : 'camera'}
                        size={10}
                        color="#fff"
                    />
                </View>
            </View>

            {/* Info */}
            <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                    {title}
                </Text>

                {isEvent && eventDate && (
                    <View style={styles.metaRow}>
                        <Ionicons name="time-outline" size={12} color={colors.primary} />
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                            {new Date(eventDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </Text>
                    </View>
                )}

                {location && (
                    <View style={styles.metaRow}>
                        <Ionicons name="location-outline" size={12} color={colors.textTertiary} />
                        <Text style={[styles.metaText, { color: colors.textTertiary }]} numberOfLines={1}>
                            {location}
                        </Text>
                    </View>
                )}
            </View>

            {/* Heart Icon */}
            <View style={[styles.heartContainer, { backgroundColor: colors.error + '20' }]}>
                <Ionicons name="heart" size={16} color={colors.error} />
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN SCREEN
// ============================================================================
export const MyInterestsScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    const [activeTab, setActiveTab] = useState<'interested' | 'attending'>('interested');

    // Fetch interested posts
    const {
        data: interestedData,
        isLoading: interestedLoading,
        refetch: refetchInterested,
        isRefetching: isRefetchingInterested,
    } = useQuery({
        queryKey: ['myInterested'],
        queryFn: () => interactionService.getMyInterested(),
    });

    // Fetch attending posts
    const {
        data: attendingData,
        isLoading: attendingLoading,
        refetch: refetchAttending,
        isRefetching: isRefetchingAttending,
    } = useQuery({
        queryKey: ['myAttending'],
        queryFn: () => interactionService.getMyAttending(),
    });

    // Backend returns { posts: [...] } for interested, { events: [...] } for attending
    const interestedPosts = (interestedData?.data as any)?.posts || [];
    const attendingPosts = (attendingData?.data as any)?.events || [];

    const currentPosts = activeTab === 'interested' ? interestedPosts : attendingPosts;
    const isLoading = activeTab === 'interested' ? interestedLoading : attendingLoading;
    const isRefetching = activeTab === 'interested' ? isRefetchingInterested : isRefetchingAttending;
    const refetch = activeTab === 'interested' ? refetchInterested : refetchAttending;

    const handlePostPress = useCallback((post: Post) => {
        navigation.navigate('PostDetails', { postId: post._id });
    }, [navigation]);

    const renderPost = useCallback(({ item }: { item: Post }) => (
        <InterestCard
            post={item}
            colors={colors}
            onPress={() => handlePostPress(item)}
        />
    ), [colors, handlePostPress]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Interests</Text>
                <View style={{ width: 32 }} />
            </View>

            {/* Tabs */}
            <View style={[styles.tabContainer, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'interested' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
                    ]}
                    onPress={() => setActiveTab('interested')}
                >
                    <Ionicons
                        name="heart"
                        size={18}
                        color={activeTab === 'interested' ? colors.primary : colors.textSecondary}
                    />
                    <Text style={[
                        styles.tabText,
                        { color: activeTab === 'interested' ? colors.primary : colors.textSecondary },
                    ]}>
                        Interested ({interestedPosts.length})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[
                        styles.tab,
                        activeTab === 'attending' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
                    ]}
                    onPress={() => setActiveTab('attending')}
                >
                    <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={activeTab === 'attending' ? colors.primary : colors.textSecondary}
                    />
                    <Text style={[
                        styles.tabText,
                        { color: activeTab === 'attending' ? colors.primary : colors.textSecondary },
                    ]}>
                        Attending ({attendingPosts.length})
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Posts List */}
            <FlatList
                data={currentPosts}
                keyExtractor={(item) => item._id}
                renderItem={renderPost}
                contentContainerStyle={[
                    styles.listContent,
                    currentPosts.length === 0 && styles.emptyList,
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
                        icon={activeTab === 'interested' ? 'heart-outline' : 'checkmark-circle-outline'}
                        title={activeTab === 'interested' ? 'No Interests Yet' : 'Not Attending Any Events'}
                        description={
                            activeTab === 'interested'
                                ? 'Tap the heart on posts and events to save them here!'
                                : 'Mark yourself as attending events to see them here!'
                        }
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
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
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700' },

    // Tabs
    tabContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 14,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },
    columnWrapper: { gap: 12 },

    // Card
    card: {
        flex: 1,
        borderRadius: 16,
        overflow: 'hidden',
    },
    thumbnailContainer: {
        width: '100%',
        aspectRatio: 1,
        position: 'relative',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    thumbnailPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    typeBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardInfo: {
        padding: 12,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 4,
    },
    metaText: {
        fontSize: 11,
        flex: 1,
    },
    heartContainer: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default MyInterestsScreen;
