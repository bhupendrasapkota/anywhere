import React, { useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Dimensions,
    Animated,
    TouchableWithoutFeedback,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExploreStackParamList } from '../../types';
import { useTheme, BRAND_COLORS } from '../../theme';

// ============================================================================
// TYPES
// ============================================================================
type ClusterPostsNavigationProp = NativeStackNavigationProp<ExploreStackParamList, 'ClusterPosts'>;
type ClusterPostsRouteProp = RouteProp<ExploreStackParamList, 'ClusterPosts'>;
type ClusterPost = ExploreStackParamList['ClusterPosts']['posts'][number];

// ============================================================================
// CONSTANTS
// ============================================================================
const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.55;
const THUMBNAIL_SIZE = 64;

const ANIMATION_CONFIG = {
    spring: { tension: 65, friction: 11 },
    timing: { duration: 200 },
    close: { duration: 250 },
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ClusterPostsScreen: React.FC = () => {
    const navigation = useNavigation<ClusterPostsNavigationProp>();
    const route = useRoute<ClusterPostsRouteProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();

    const { posts, locationName } = route.params;

    // Animation refs
    const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // =========================================================================
    // SLIDE IN ANIMATION
    // =========================================================================
    useEffect(() => {
        Animated.parallel([
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                ...ANIMATION_CONFIG.spring,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                useNativeDriver: true,
                duration: ANIMATION_CONFIG.timing.duration,
            }),
        ]).start();
    }, [slideAnim, fadeAnim]);

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleClose = useCallback(() => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SHEET_HEIGHT,
                useNativeDriver: true,
                duration: ANIMATION_CONFIG.close.duration,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                useNativeDriver: true,
                duration: ANIMATION_CONFIG.timing.duration,
            }),
        ]).start(() => navigation.goBack());
    }, [navigation, slideAnim, fadeAnim]);

    const handlePostPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    // =========================================================================
    // RENDER POST CARD - New Thumbnail Design
    // =========================================================================
    const renderPostItem = useCallback(({ item }: { item: ClusterPost }) => {
        const isEvent = item.postType === 'event';
        const accentColor = isEvent ? colors.primary : BRAND_COLORS.pink;
        const firstMedia = item.content?.media?.[0];
        const thumbnailUrl = firstMedia?.thumbnailUrl || firstMedia?.url;

        return (
            <TouchableOpacity
                style={[styles.card, { backgroundColor: colors.surface }]}
                onPress={() => handlePostPress(item._id)}
                activeOpacity={0.8}
            >
                {/* Thumbnail */}
                <View style={styles.thumbnailContainer}>
                    {thumbnailUrl ? (
                        <Image
                            source={{ uri: thumbnailUrl }}
                            style={styles.thumbnail}
                        />
                    ) : (
                        <View style={[styles.thumbnailFallback, { backgroundColor: accentColor + '20' }]}>
                            <Ionicons
                                name={isEvent ? 'calendar' : 'camera'}
                                size={24}
                                color={accentColor}
                            />
                        </View>
                    )}
                    {/* Type Badge */}
                    <View style={[styles.typeBadge, { backgroundColor: accentColor }]}>
                        <Text style={styles.typeBadgeText}>
                            {isEvent ? 'E' : 'M'}
                        </Text>
                    </View>
                </View>

                {/* Content */}
                <View style={styles.cardContent}>
                    <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                        {item.content?.title || 'Untitled'}
                    </Text>
                    <View style={styles.cardMeta}>
                        {/* Interested */}
                        <View style={styles.metaItem}>
                            <Ionicons name="heart" size={13} color={colors.error} />
                            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                {item.metrics?.interestedCount || 0}
                            </Text>
                        </View>
                        {/* Attending (for events) */}
                        {item.postType === 'event' && (
                            <View style={styles.metaItem}>
                                <Ionicons name="people" size={13} color={colors.primary} />
                                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                    {item.metrics?.attendingCount || 0}
                                </Text>
                            </View>
                        )}
                        {/* Views */}
                        <View style={styles.metaItem}>
                            <Ionicons name="eye" size={13} color={colors.textTertiary} />
                            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                                {item.metrics?.viewCount || 0}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Arrow */}
                <View style={styles.arrowContainer}>
                    <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </View>
            </TouchableOpacity>
        );
    }, [colors, handlePostPress]);

    const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={styles.container}>
            {/* Backdrop */}
            <TouchableWithoutFeedback onPress={handleClose}>
                <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
            </TouchableWithoutFeedback>

            {/* Bottom Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    {
                        backgroundColor: colors.background,
                        borderTopLeftRadius: radius.xl,
                        borderTopRightRadius: radius.xl,
                        paddingBottom: insets.bottom,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {/* Handle Bar */}
                <View style={styles.handleContainer}>
                    <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
                </View>

                {/* Header */}
                <View style={[styles.header, { borderBottomColor: colors.border }]}>
                    <View style={styles.headerInfo}>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>
                            {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
                        </Text>
                        {locationName && (
                            <Text
                                style={[styles.headerSubtitle, { color: colors.textSecondary }]}
                                numberOfLines={1}
                            >
                                <Ionicons name="location" size={12} color={colors.textSecondary} />
                                {' '}{locationName}
                            </Text>
                        )}
                    </View>
                    <TouchableOpacity
                        onPress={handleClose}
                        style={[styles.closeButton, { backgroundColor: colors.surfaceVariant }]}
                    >
                        <Ionicons name="close" size={20} color={colors.text} />
                    </TouchableOpacity>
                </View>

                {/* Posts List */}
                <FlatList
                    data={posts}
                    keyExtractor={(item) => item._id}
                    renderItem={renderPostItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={renderSeparator}
                />
            </Animated.View>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    // Layout
    container: {
        flex: 1,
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 20,
    },

    // Handle
    handleContainer: {
        alignItems: 'center',
        paddingVertical: 12,
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerInfo: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    headerSubtitle: {
        fontSize: 13,
        marginTop: 4,
    },
    closeButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
    },

    // List
    listContent: {
        padding: 16,
    },
    separator: {
        height: 12,
    },

    // Card
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
    },

    // Thumbnail
    thumbnailContainer: {
        position: 'relative',
    },
    thumbnail: {
        width: THUMBNAIL_SIZE,
        height: THUMBNAIL_SIZE,
        borderRadius: 12,
    },
    thumbnailFallback: {
        width: THUMBNAIL_SIZE,
        height: THUMBNAIL_SIZE,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    typeBadge: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    typeBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },

    // Card Content
    cardContent: {
        flex: 1,
        marginLeft: 14,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '600',
        lineHeight: 20,
    },
    cardMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 12,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 13,
    },

    // Arrow
    arrowContainer: {
        marginLeft: 8,
    },
});

export default ClusterPostsScreen;
