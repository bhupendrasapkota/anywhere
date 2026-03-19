import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Image,
    Animated,
} from 'react-native';
import MapView, { Marker, Callout, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { ExploreStackParamList, MapPost, MapBounds, EventCategory } from '../../types';
import { useTheme, BRAND_COLORS } from '../../theme';
import { postService } from '../../services';
import { useLocation } from '../../hooks';
import { LoadingSpinner } from '../../components';
import {
    MAP_LATITUDE_DELTA,
    MAP_DEBOUNCE_MS,
    MAP_CLUSTER_RADIUS,
} from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type MapScreenNavigationProp = NativeStackNavigationProp<ExploreStackParamList, 'Map'>;

interface Cluster {
    id: string;
    centerLat: number;
    centerLng: number;
    posts: MapPost[];
}

// ============================================================================
// CONSTANTS
// ============================================================================
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const LONGITUDE_DELTA = MAP_LATITUDE_DELTA * (SCREEN_WIDTH / SCREEN_HEIGHT);

// Use brand pink for moment type posts
const MOMENT_COLOR = BRAND_COLORS.pink;

// Category options for filter overlay
const CATEGORIES: { key: EventCategory; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
    { key: 'concert', label: 'Concerts', icon: 'musical-notes', color: '#8B5CF6' },
    { key: 'festival', label: 'Festivals', icon: 'sparkles', color: '#F59E0B' },
    { key: 'sports', label: 'Sports', icon: 'football', color: '#10B981' },
    { key: 'party', label: 'Parties', icon: 'balloon', color: '#EC4899' },
    { key: 'meetup', label: 'Meetups', icon: 'people', color: '#3B82F6' },
    { key: 'food', label: 'Food', icon: 'restaurant', color: '#F97316' },
    { key: 'nightlife', label: 'Nightlife', icon: 'moon', color: '#6366F1' },
    { key: 'other', label: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Get number of posts to fetch based on zoom level
 * Zoomed out = fewer posts (they cluster anyway)
 * Zoomed in = more posts (user wants detail)
 */
const getPostLimitForZoom = (latitudeDelta: number): number => {
    if (latitudeDelta > 0.5) return 15;   // Very zoomed out (city level)
    if (latitudeDelta > 0.1) return 20;   // Zoomed out (district level)
    if (latitudeDelta > 0.05) return 30;  // Medium zoom
    if (latitudeDelta > 0.02) return 40;  // Zoomed in
    return 50;                            // Very zoomed in (street level)
};

/**
 * Get cluster radius based on zoom level
 * Zoomed out = larger radius (more aggressive clustering)
 * Zoomed in = smaller radius (show more individual markers)
 */
const getClusterRadiusForZoom = (latitudeDelta: number): number => {
    if (latitudeDelta > 0.5) return 0.01;    // Very large clusters
    if (latitudeDelta > 0.1) return 0.005;   // Large clusters
    if (latitudeDelta > 0.05) return 0.001;  // Medium clusters
    if (latitudeDelta > 0.02) return 0.0005; // Small clusters
    return MAP_CLUSTER_RADIUS;               // Default for street level
};

/**
 * Groups nearby posts into clusters based on proximity
 */
const clusterPosts = (posts: MapPost[], clusterRadius: number): Cluster[] => {
    if (posts.length === 0) return [];

    const clusters: Cluster[] = [];
    const used = new Set<string>();

    posts.forEach((post) => {
        if (used.has(post._id)) return;

        const lat = post.location.coordinates[1];
        const lng = post.location.coordinates[0];

        // Find all posts within cluster radius
        const nearby = posts.filter((p) => {
            if (used.has(p._id)) return false;
            const pLat = p.location.coordinates[1];
            const pLng = p.location.coordinates[0];
            const distance = Math.sqrt(Math.pow(lat - pLat, 2) + Math.pow(lng - pLng, 2));
            return distance < clusterRadius;
        });

        nearby.forEach((p) => used.add(p._id));
        clusters.push({
            id: `cluster-${post._id}`,
            centerLat: lat,
            centerLng: lng,
            posts: nearby,
        });
    });

    return clusters;
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const MapScreen: React.FC = () => {
    const navigation = useNavigation<MapScreenNavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const mapRef = useRef<MapView>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    const { coordinates, isLoading: isLocationLoading } = useLocation();

    const [region, setRegion] = useState<Region | null>(null);
    const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
    const [showCategories, setShowCategories] = useState(false);
    const categoryAnim = useRef(new Animated.Value(0)).current;

    // =========================================================================
    // INITIALIZE REGION FROM USER LOCATION
    // =========================================================================
    useEffect(() => {
        if (coordinates && !region) {
            const initialRegion = {
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                latitudeDelta: MAP_LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA,
            };
            setRegion(initialRegion);
            setMapBounds({
                minLat: initialRegion.latitude - MAP_LATITUDE_DELTA / 2,
                maxLat: initialRegion.latitude + MAP_LATITUDE_DELTA / 2,
                minLng: initialRegion.longitude - LONGITUDE_DELTA / 2,
                maxLng: initialRegion.longitude + LONGITUDE_DELTA / 2,
            });
        }
    }, [coordinates, region]);

    // =========================================================================
    // CLEANUP DEBOUNCE TIMEOUT ON UNMOUNT
    // =========================================================================
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    // =========================================================================
    // FETCH POSTS FOR MAP - with zoom-based limit
    // =========================================================================
    const zoomLevel = region?.latitudeDelta || MAP_LATITUDE_DELTA;
    const postLimit = getPostLimitForZoom(zoomLevel);
    const clusterRadius = getClusterRadiusForZoom(zoomLevel);

    const { data: postsResponse } = useQuery({
        queryKey: ['mapPosts', mapBounds, postLimit],
        queryFn: () => postService.getForMap({
            minLat: mapBounds!.minLat,
            maxLat: mapBounds!.maxLat,
            minLng: mapBounds!.minLng,
            maxLng: mapBounds!.maxLng,
            limit: postLimit,
        }),
        enabled: !!mapBounds,
        staleTime: 1000 * 60 * 5,    // 5 minutes
        gcTime: 1000 * 60 * 10,      // 10 minutes
        refetchOnWindowFocus: false,
        placeholderData: (prev) => prev, // Keep previous data while loading
    });

    const mapData = postsResponse?.data as { posts?: MapPost[] } | undefined;
    const posts: MapPost[] = mapData?.posts || [];

    // Cluster with dynamic radius based on zoom
    const clusters = useMemo(
        () => clusterPosts(posts, clusterRadius),
        [posts, clusterRadius]
    );

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleRegionChangeComplete = useCallback((newRegion: Region) => {
        setRegion(newRegion);

        // Debounce bounds update to avoid excessive API calls
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            const latDelta = newRegion.latitudeDelta / 2;
            const lngDelta = newRegion.longitudeDelta / 2;
            setMapBounds({
                minLat: newRegion.latitude - latDelta,
                maxLat: newRegion.latitude + latDelta,
                minLng: newRegion.longitude - lngDelta,
                maxLng: newRegion.longitude + lngDelta,
            });
        }, MAP_DEBOUNCE_MS);
    }, []);

    const handleClusterPress = useCallback((cluster: Cluster) => {
        const postCount = cluster.posts.length;

        // For large clusters (15+), zoom into the area instead of opening list
        if (postCount >= 15 && mapRef.current) {
            const currentDelta = region?.latitudeDelta || MAP_LATITUDE_DELTA;
            // Zoom in by 50% to reveal more markers
            const newDelta = Math.max(currentDelta * 0.5, 0.005);

            mapRef.current.animateToRegion({
                latitude: cluster.centerLat,
                longitude: cluster.centerLng,
                latitudeDelta: newDelta,
                longitudeDelta: newDelta * (SCREEN_WIDTH / SCREEN_HEIGHT),
            }, 300);
            return;
        }

        // For smaller clusters, show the bottom sheet list
        navigation.navigate('ClusterPosts', {
            posts: cluster.posts.map((p) => ({
                _id: p._id,
                postType: p.postType,
                content: p.content,
                metrics: p.metrics,
            })),
        });
    }, [navigation]);

    const handlePostPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    const handleMyLocation = useCallback(() => {
        if (coordinates && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: coordinates.latitude,
                longitude: coordinates.longitude,
                latitudeDelta: MAP_LATITUDE_DELTA,
                longitudeDelta: LONGITUDE_DELTA,
            }, 300);
        }
    }, [coordinates]);

    const toggleCategories = useCallback(() => {
        const toValue = showCategories ? 0 : 1;
        setShowCategories(!showCategories);
        Animated.timing(categoryAnim, {
            toValue,
            duration: 80,
            useNativeDriver: true,
        }).start();
    }, [showCategories, categoryAnim]);

    const handleCategoryPress = useCallback((category: EventCategory) => {
        // Navigate first, then close to avoid flash
        navigation.navigate('EventsByCategory', { category });
        // Close animation after navigation starts
        setTimeout(() => {
            Animated.timing(categoryAnim, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }).start(() => setShowCategories(false));
        }, 50);
    }, [navigation, categoryAnim]);

    // =========================================================================
    // RENDER MARKERS
    // =========================================================================
    const renderMarkers = useMemo(() => {
        return clusters.map((cluster) => {
            const isSingle = cluster.posts.length === 1;

            // Single post - show thumbnail marker
            if (isSingle) {
                const post = cluster.posts[0];
                const isEvent = post.postType === 'event';
                const borderColor = isEvent ? colors.primary : MOMENT_COLOR;
                const firstMedia = post.content?.media?.[0];
                const thumbnailUrl = firstMedia?.thumbnailUrl || firstMedia?.url;

                return (
                    <Marker
                        key={post._id}
                        coordinate={{
                            latitude: cluster.centerLat,
                            longitude: cluster.centerLng,
                        }}
                        onPress={() => handlePostPress(post._id)}
                    >
                        <View style={[styles.thumbnailMarker, { borderColor }]}>
                            {thumbnailUrl ? (
                                <Image
                                    source={{ uri: thumbnailUrl }}
                                    style={styles.thumbnailImage}
                                />
                            ) : (
                                <View style={[styles.thumbnailFallback, { backgroundColor: borderColor + '20' }]}>
                                    <Ionicons
                                        name={isEvent ? 'calendar' : 'camera'}
                                        size={16}
                                        color={borderColor}
                                    />
                                </View>
                            )}
                        </View>
                        <Callout tooltip onPress={() => handlePostPress(post._id)}>
                            <View style={[styles.callout, { backgroundColor: colors.surface }]}>
                                <Text
                                    style={[styles.calloutTitle, { color: colors.text }]}
                                    numberOfLines={2}
                                >
                                    {post.content?.title || 'Untitled'}
                                </Text>
                                <View style={styles.calloutMeta}>
                                    <Ionicons
                                        name={isEvent ? 'calendar' : 'camera'}
                                        size={12}
                                        color={borderColor}
                                    />
                                    <Text style={[styles.calloutMetaText, { color: colors.textSecondary }]}>
                                        {isEvent ? 'Event' : 'Moment'}
                                    </Text>
                                </View>
                            </View>
                        </Callout>
                    </Marker>
                );
            }

            // Cluster - show count bubble
            return (
                <Marker
                    key={cluster.id}
                    coordinate={{
                        latitude: cluster.centerLat,
                        longitude: cluster.centerLng,
                    }}
                    onPress={() => handleClusterPress(cluster)}
                >
                    <View style={[styles.clusterBubble, { backgroundColor: colors.primary }]}>
                        <Text style={styles.clusterText}>{cluster.posts.length}</Text>
                    </View>
                </Marker>
            );
        });
    }, [clusters, colors, handlePostPress, handleClusterPress]);

    // =========================================================================
    // LOADING STATE
    // =========================================================================
    if (isLocationLoading || !region) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.loadingContainer}>
                    <LoadingSpinner size="lg" />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                        Getting location...
                    </Text>
                </View>
            </View>
        );
    }

    // =========================================================================
    // MAIN RENDER
    // =========================================================================
    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={region}
                onRegionChangeComplete={handleRegionChangeComplete}
                showsUserLocation
                showsMyLocationButton={false}
                showsCompass={false}
                showsPointsOfInterest={false}
                rotateEnabled={false}
                pitchEnabled={false}
            >
                {renderMarkers}
            </MapView>

            {/* Floating Action Buttons */}
            <View style={[styles.fabContainer, { bottom: insets.bottom }]}>
                {/* Category FABs - always mounted, animated visibility */}
                {CATEGORIES.map((cat) => {
                    const translateY = categoryAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                    });
                    const opacity = categoryAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    });
                    const scale = categoryAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                    });

                    return (
                        <Animated.View
                            key={cat.key}
                            pointerEvents={showCategories ? 'auto' : 'none'}
                            style={{
                                alignItems: 'center',
                                transform: [{ translateY }, { scale }],
                                opacity,
                            }}
                        >
                            <TouchableOpacity
                                style={[styles.categoryFabSmall, { backgroundColor: cat.color }]}
                                onPress={() => handleCategoryPress(cat.key)}
                                activeOpacity={0.85}
                            >
                                <Ionicons name={cat.icon} size={16} color="#fff" />
                            </TouchableOpacity>
                        </Animated.View>
                    );
                })}

                {/* Categories Button */}
                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: showCategories ? colors.primary : colors.surface }]}
                    onPress={toggleCategories}
                    activeOpacity={0.8}
                >
                    <Ionicons name={showCategories ? 'close' : 'grid'} size={22} color={showCategories ? '#fff' : colors.text} />
                </TouchableOpacity>
                {/* Search Button */}
                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: colors.surface }]}
                    onPress={() => navigation.navigate('Search', {})}
                    activeOpacity={0.8}
                >
                    <Ionicons name="search" size={22} color={colors.text} />
                </TouchableOpacity>
                {/* My Location Button */}
                <TouchableOpacity
                    style={[styles.fab, { backgroundColor: colors.surface }]}
                    onPress={handleMyLocation}
                    activeOpacity={0.8}
                >
                    <Ionicons name="navigate" size={22} color={colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Post Count Badge */}
            {posts.length > 0 && (
                <View style={[styles.countBadge, { backgroundColor: colors.primary, bottom: insets.bottom + 24 }]}>
                    <Text style={styles.countText}>{posts.length}</Text>
                </View>
            )}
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
    map: {
        ...StyleSheet.absoluteFillObject,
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

    // Thumbnail Marker (single post)
    thumbnailMarker: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: '#fff',
        overflow: 'hidden',
        backgroundColor: '#fff',
    },
    thumbnailImage: {
        width: '100%',
        height: '100%',
    },
    thumbnailFallback: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Cluster Bubble (multiple posts)
    clusterBubble: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    clusterText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },

    // Callout (tooltip)
    callout: {
        padding: 10,
        borderRadius: 8,
        minWidth: 120,
        maxWidth: 180,
    },
    calloutTitle: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 4,
    },
    calloutMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    calloutMetaText: {
        fontSize: 11,
        marginLeft: 4,
    },

    // FABs
    fabContainer: {
        position: 'absolute',
        right: 16,
        gap: 8,
    },
    fab: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },

    // Count Badge
    countBadge: {
        position: 'absolute',
        left: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
    countText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },

    // Category FAB (small version)
    categoryFabSmall: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
});

export default MapScreen;
