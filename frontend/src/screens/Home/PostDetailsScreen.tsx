import React, { useCallback, useState, useEffect, useRef, memo, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    useWindowDimensions,
    Share,
    FlatList,
    Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { HomeStackParamList, Post, PostAuthor, PostMedia, PostApiResponse } from '../../types';
import { useTheme } from '../../theme';
import { useAuthStore, useToast } from '../../store';
import { postService, interactionService } from '../../services';
import { Avatar, LoadingSpinner } from '../../components';
import { formatDate, formatEventDateRange } from '../../utils';
import { POST_TYPE_EVENT, MEDIA_TYPE_VIDEO } from '../../constants';
import { useVideoPlayer, VideoView } from 'expo-video';

// ============================================================================
// CONSTANTS
// ============================================================================
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.85; // 85% of screen
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.40; // 40% of screen for images

type PostDetailsScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'PostDetails'>;
type PostDetailsScreenRouteProp = RouteProp<HomeStackParamList, 'PostDetails'>;

// ============================================================================
// VIDEO ITEM COMPONENT - Uses expo-video's useVideoPlayer hook
// ============================================================================
interface VideoItemProps {
    url: string;
    isPlaying: boolean;
    isMuted: boolean;
}

const VideoItem: React.FC<VideoItemProps> = ({ url, isPlaying, isMuted }) => {
    const player = useVideoPlayer(url, (player) => {
        player.loop = true;
        player.muted = isMuted;
    });

    // Update muted state when prop changes
    useEffect(() => {
        player.muted = isMuted;
    }, [player, isMuted]);

    // Update playing state when prop changes
    useEffect(() => {
        if (isPlaying) {
            player.play();
        } else {
            player.pause();
        }
    }, [player, isPlaying]);

    return (
        <VideoView
            player={player}
            style={styles.carouselImage}
            contentFit="contain"
            nativeControls={false}
        />
    );
};

// Memoized to prevent unnecessary re-renders in FlatList
const MemoizedVideoItem = memo(VideoItem);

// ============================================================================
// MEDIA CAROUSEL COMPONENT
// ============================================================================
interface MediaCarouselProps {
    media: PostMedia[];
    metrics?: {
        viewCount?: number;
        interestedCount?: number;
        attendingCount?: number;
    };
    isEvent?: boolean;
    isPlaying?: boolean; // Controls video playback (based on screen focus)
}

const MediaCarousel: React.FC<MediaCarouselProps> = ({ media, metrics, isEvent, isPlaying = true }) => {
    const { colors } = useTheme();
    const { width: screenWidth } = useWindowDimensions(); // Dynamic for orientation changes
    const [activeIndex, setActiveIndex] = useState(0);
    const [isMuted, setIsMuted] = useState(true); // Start muted by default

    // Memoize extraData to prevent unnecessary FlatList re-renders
    const extraData = useMemo(() => ({ isMuted, activeIndex, isPlaying }), [isMuted, activeIndex, isPlaying]);

    const handleScroll = useCallback((event: { nativeEvent: { contentOffset: { x: number } } }) => {
        const slideIndex = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
        setActiveIndex(prev => prev !== slideIndex ? slideIndex : prev);
    }, [screenWidth]);

    // Check if current slide is a video
    const currentMediaIsVideo = media && media[activeIndex]?.mediaType === MEDIA_TYPE_VIDEO;

    const renderPlaceholder = () => (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.surface }]}>
            <Ionicons name="image-outline" size={48} color={colors.textTertiary} />
        </View>
    );

    if (!media || media.length === 0) {
        return renderPlaceholder();
    }

    return (
        <View style={styles.carouselContainer}>
            <FlatList
                data={media}
                renderItem={({ item, index }) => {
                    const isVideo = item.mediaType === MEDIA_TYPE_VIDEO;
                    const isActive = index === activeIndex;

                    return (
                        <View style={styles.imageSlide}>
                            {isVideo ? (
                                <MemoizedVideoItem
                                    url={item.url}
                                    isPlaying={isPlaying && isActive}
                                    isMuted={isMuted}
                                />
                            ) : (
                                <Image
                                    source={{ uri: item.url }}
                                    style={styles.carouselImage}
                                    resizeMode="contain"
                                />
                            )}
                        </View>
                    );
                }}
                keyExtractor={(_, index) => `media-${index}`}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                bounces={false}
                extraData={extraData}
            />

            {/* Mute/Unmute FAB for videos */}
            {currentMediaIsVideo && (
                <TouchableOpacity
                    style={styles.muteButton}
                    onPress={() => setIsMuted(!isMuted)}
                    activeOpacity={0.8}
                >
                    <Ionicons
                        name={isMuted ? 'volume-mute' : 'volume-high'}
                        size={18}
                        color="#fff"
                    />
                </TouchableOpacity>
            )}

            {/* Dots Indicator */}
            {media.length > 1 && (
                <View style={styles.dotsContainer}>
                    {media.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                {
                                    backgroundColor: index === activeIndex
                                        ? '#fff'
                                        : 'rgba(255,255,255,0.4)',
                                },
                            ]}
                        />
                    ))}
                </View>
            )}

            {/* Metrics Overlay - Right Side Vertical */}
            {metrics && (
                <View style={styles.metricsOverlay}>
                    <View style={styles.metricItem}>
                        <Ionicons name="eye" size={14} color="#fff" />
                        <Text style={styles.metricOverlayText}>{metrics.viewCount || 0}</Text>
                    </View>
                    <View style={styles.metricItem}>
                        <Ionicons name="heart" size={14} color="#fff" />
                        <Text style={styles.metricOverlayText}>{metrics.interestedCount || 0}</Text>
                    </View>
                    {isEvent && (
                        <View style={styles.metricItem}>
                            <Ionicons name="people" size={14} color="#fff" />
                            <Text style={styles.metricOverlayText}>{metrics.attendingCount || 0}</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const PostDetailsScreen: React.FC = () => {
    const navigation = useNavigation<PostDetailsScreenNavigationProp>();
    const route = useRoute<PostDetailsScreenRouteProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const isFocused = useIsFocused(); // Track screen focus for video playback

    const { postId } = route.params;

    // Animation for slide up
    const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;

    useEffect(() => {
        Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
        }).start();
    }, [slideAnim]);

    // =========================================================================
    // LOCAL STATE
    // =========================================================================
    const [isInterested, setIsInterested] = useState(false);
    const [isAttending, setIsAttending] = useState(false);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: postResponse,
        isLoading,
        error,
        refetch,
    } = useQuery({
        queryKey: ['post', postId],
        queryFn: () => postService.getById(postId),
        enabled: !!postId,
        staleTime: 30000, // 30 seconds - prevents flicker on refetch
    });

    const postData = postResponse?.data as PostApiResponse<Post> | undefined;
    const post = postData?.post;

    // Fetch user's interaction status
    const { data: statusResponse } = useQuery({
        queryKey: ['interaction-status', postId],
        queryFn: () => interactionService.getMyStatus(postId),
        enabled: !!postId && !!post,
        staleTime: 30000, // 30 seconds
    });

    // Update states when status is fetched
    useEffect(() => {
        if (statusResponse?.data) {
            setIsInterested(statusResponse.data.isInterested);
            setIsAttending(statusResponse.data.isAttending);
        }
    }, [statusResponse]);

    // Track if view has been recorded for this render
    const viewRecorded = useRef(false);

    // Record view when post loads (only once per session)
    useEffect(() => {
        if (post && !viewRecorded.current) {
            viewRecorded.current = true;
            interactionService.recordView(postId).catch(() => {
                // View tracking is non-critical, silently ignore errors
            });
        }
    }, [post, postId]);

    // Author info
    const author = post ? (typeof post.authorId === 'object' ? post.authorId as PostAuthor : null) : null;
    const authorName = author?.profile?.displayName || author?.username || 'Unknown';
    const authorAvatar = author?.profile?.avatar?.url;
    const isOwnPost = author?._id === user?._id;

    // Post type
    const isEvent = post?.postType === POST_TYPE_EVENT;
    const hasEventDetails = isEvent && !!post?.event;

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const interestedMutation = useMutation({
        mutationFn: () => isInterested
            ? interactionService.removeInterested(postId)
            : interactionService.markInterested(postId),
        onSuccess: () => {
            setIsInterested(!isInterested);
            queryClient.invalidateQueries({ queryKey: ['post', postId] });
            queryClient.invalidateQueries({ queryKey: ['interaction-status', postId] });
            toast.success(isInterested ? 'Removed from interested' : 'Marked as interested');
        },
        onError: () => toast.error('Failed to update'),
    });

    const attendingMutation = useMutation({
        mutationFn: () => isAttending
            ? interactionService.removeAttending(postId)
            : interactionService.markAttending(postId),
        onSuccess: () => {
            setIsAttending(!isAttending);
            queryClient.invalidateQueries({ queryKey: ['post', postId] });
            queryClient.invalidateQueries({ queryKey: ['interaction-status', postId] });
            toast.success(isAttending ? 'Removed from attending' : 'Marked as attending');
        },
        onError: () => toast.error('Failed to update'),
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleClose = useCallback(() => {
        Animated.timing(slideAnim, {
            toValue: SHEET_HEIGHT,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            navigation.goBack();
        });
    }, [navigation, slideAnim]);

    const handleShare = useCallback(async () => {
        if (!post) return;
        try {
            await Share.share({
                message: `Check out "${post.content?.title}" on FunCircle!`,
            });
        } catch {
            // Share cancelled or failed, silently ignore
        }
    }, [post]);

    const handleAuthorPress = useCallback(() => {
        if (author?._id && !isOwnPost) {
            navigation.navigate('UserProfile', { userId: author._id });
        }
    }, [author, isOwnPost, navigation]);

    // =========================================================================
    // LOADING STATE
    // =========================================================================
    if (isLoading) {
        return (
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />
                <Animated.View
                    style={[
                        styles.sheet,
                        { backgroundColor: colors.background, transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <View style={styles.handle} />
                    <View style={styles.loadingContainer}>
                        <LoadingSpinner size="lg" />
                    </View>
                </Animated.View>
            </View>
        );
    }

    // =========================================================================
    // ERROR STATE
    // =========================================================================
    if (error || !post) {
        return (
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />
                <Animated.View
                    style={[
                        styles.sheet,
                        { backgroundColor: colors.background, transform: [{ translateY: slideAnim }] },
                    ]}
                >
                    <View style={styles.handle} />
                    <View style={styles.errorContainer}>
                        <Ionicons name="alert-circle-outline" size={64} color={colors.error} />
                        <Text style={[styles.errorTitle, { color: colors.text }]}>Post Not Found</Text>
                        <TouchableOpacity
                            style={[styles.retryButton, { backgroundColor: colors.primary }]}
                            onPress={() => refetch()}
                        >
                            <Text style={styles.retryText}>Try Again</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        );
    }

    // =========================================================================
    // MAIN RENDER
    // =========================================================================
    const media = post.content?.media || [];

    return (
        <View style={styles.overlay}>
            {/* Backdrop */}
            <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />

            {/* Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    { backgroundColor: colors.background, transform: [{ translateY: slideAnim }] },
                ]}
            >
                {/* Handle */}
                <View style={styles.handle} />

                {/* Close & Share buttons */}
                <View style={styles.headerButtons}>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.surface }]} onPress={handleClose}>
                        <Ionicons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.surface }]} onPress={handleShare}>
                        <Ionicons name="share-outline" size={20} color={colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Media Carousel with Metrics */}
                <MediaCarousel
                    media={media}
                    metrics={post.metrics}
                    isEvent={isEvent}
                    isPlaying={isFocused}
                />

                {/* Content */}
                <ScrollView
                    style={styles.contentScroll}
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Type Badge */}
                    <View style={[styles.typeBadge, { backgroundColor: isEvent ? colors.primary : colors.success }]}>
                        <Ionicons name={isEvent ? 'calendar' : 'camera'} size={12} color="#fff" />
                        <Text style={styles.typeBadgeText}>{isEvent ? 'Event' : 'Moment'}</Text>
                    </View>

                    {/* Title */}
                    <Text style={[styles.title, { color: colors.text }]}>
                        {post.content?.title || 'Untitled'}
                    </Text>

                    {/* Author */}
                    <TouchableOpacity
                        style={styles.authorRow}
                        onPress={handleAuthorPress}
                        disabled={isOwnPost}
                    >
                        <Avatar source={authorAvatar} name={authorName} size="sm" />
                        <View style={styles.authorInfo}>
                            <Text style={[styles.authorName, { color: colors.text }]}>{authorName}</Text>
                            <Text style={[styles.postDate, { color: colors.textTertiary }]}>
                                {formatDate(post.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Event Details */}
                    {hasEventDetails && post.event && (
                        <View style={[styles.eventCard, { backgroundColor: colors.surface, borderRadius: radius.md }]}>
                            <View style={styles.eventRow}>
                                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                                <Text style={[styles.eventText, { color: colors.text }]}>
                                    {formatEventDateRange(post.event.startTime, post.event.endTime)}
                                </Text>
                            </View>
                            {post.event.category && (
                                <View style={styles.eventRow}>
                                    <Ionicons name="pricetag-outline" size={18} color={colors.primary} />
                                    <Text style={[styles.eventText, { color: colors.text }]}>{post.event.category}</Text>
                                </View>
                            )}
                            {post.event.capacity && (
                                <View style={styles.eventRow}>
                                    <Ionicons name="people-outline" size={18} color={colors.primary} />
                                    <Text style={[styles.eventText, { color: colors.text }]}>{post.event.capacity} capacity</Text>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Description */}
                    {post.content?.description && (
                        <Text style={[styles.description, { color: colors.textSecondary }]}>
                            {post.content.description}
                        </Text>
                    )}

                    {/* Location */}
                    {post.location?.placeName && (
                        <View style={[styles.locationCard, { backgroundColor: colors.surface, borderRadius: radius.md }]}>
                            <Ionicons name="location" size={20} color={colors.primary} />
                            <View style={styles.locationInfo}>
                                <Text style={[styles.locationName, { color: colors.text }]}>{post.location.placeName}</Text>
                                {post.location.address && (
                                    <Text style={[styles.locationAddress, { color: colors.textTertiary }]}>{post.location.address}</Text>
                                )}
                            </View>
                        </View>
                    )}

                    {/* Tags */}
                    {post.content?.tags && post.content.tags.length > 0 && (
                        <View style={styles.tagsRow}>
                            {post.content.tags.map((tag, index) => (
                                <View key={index} style={[styles.tag, { backgroundColor: colors.primary + '20' }]}>
                                    <Text style={[styles.tagText, { color: colors.primary }]}>#{tag}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>

                {/* Action Buttons */}
                {!isOwnPost && (
                    <View style={[styles.actionBar, { backgroundColor: colors.background, paddingBottom: insets.bottom + 8 }]}>
                        <TouchableOpacity
                            style={[
                                styles.actionButton,
                                { borderColor: colors.primary },
                                isInterested && { backgroundColor: colors.primary },
                            ]}
                            onPress={() => interestedMutation.mutate()}
                            disabled={interestedMutation.isPending}
                        >
                            <Ionicons
                                name={isInterested ? 'heart' : 'heart-outline'}
                                size={20}
                                color={isInterested ? '#fff' : colors.primary}
                            />
                            <Text style={[styles.actionText, { color: isInterested ? '#fff' : colors.primary }]}>
                                Interested
                            </Text>
                        </TouchableOpacity>

                        {isEvent && (
                            <TouchableOpacity
                                style={[
                                    styles.actionButton,
                                    { borderColor: colors.success },
                                    isAttending && { backgroundColor: colors.success },
                                ]}
                                onPress={() => attendingMutation.mutate()}
                                disabled={attendingMutation.isPending}
                            >
                                <Ionicons
                                    name={isAttending ? 'checkmark-circle' : 'checkmark-circle-outline'}
                                    size={20}
                                    color={isAttending ? '#fff' : colors.success}
                                />
                                <Text style={[styles.actionText, { color: isAttending ? '#fff' : colors.success }]}>
                                    Attending
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}
            </Animated.View>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: SHEET_HEIGHT,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
    },
    handle: {
        alignSelf: 'center',
        width: 40,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
        marginTop: 8,
        marginBottom: 8,
    },
    headerButtons: {
        position: 'absolute',
        top: 20,
        left: 16,
        right: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 10,
    },
    iconButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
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
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
        marginBottom: 16,
    },
    retryButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },

    // Image Carousel
    carouselContainer: {
        height: IMAGE_HEIGHT,
    },
    imageSlide: {
        width: SCREEN_WIDTH,
        height: IMAGE_HEIGHT,
    },
    carouselImage: {
        width: '100%',
        height: '100%',
    },
    imagePlaceholder: {
        height: IMAGE_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotsContainer: {
        position: 'absolute',
        bottom: 12,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 6,
    },
    muteButton: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },

    // Content
    contentScroll: {
        flex: 1,
    },
    contentContainer: {
        padding: 14,
        paddingBottom: 90,
    },
    typeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
        marginBottom: 10,
    },
    typeBadgeText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
        textTransform: 'uppercase',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 10,
        lineHeight: 24,
    },
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    authorInfo: {
        flex: 1,
        marginLeft: 10,
    },
    authorName: {
        fontSize: 14,
        fontWeight: '600',
    },
    postDate: {
        fontSize: 12,
        marginTop: 2,
    },
    eventCard: {
        padding: 12,
        marginBottom: 12,
        gap: 6,
    },
    eventRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    eventText: {
        fontSize: 14,
        flex: 1,
    },
    description: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 12,
        marginBottom: 12,
        gap: 8,
    },
    locationInfo: {
        flex: 1,
    },
    locationName: {
        fontSize: 14,
        fontWeight: '500',
    },
    locationAddress: {
        fontSize: 12,
        marginTop: 3,
    },

    // Metrics Overlay (on image)
    metricsOverlay: {
        position: 'absolute',
        right: 10,
        top: '50%',
        transform: [{ translateY: -50 }],
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 6,
        gap: 10,
    },
    metricItem: {
        alignItems: 'center',
        gap: 2,
    },
    metricOverlayText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 14,
    },
    tagText: {
        fontSize: 12,
        fontWeight: '500',
    },

    actionBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 10,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1.5,
        gap: 6,
    },
    actionText: {
        fontSize: 13,
        fontWeight: '600',
    },
});

export default PostDetailsScreen;
