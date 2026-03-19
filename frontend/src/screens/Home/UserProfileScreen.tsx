import React, { useCallback, useState } from 'react';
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
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';

import { HomeStackParamList, Post, User, UserApiResponse, UserPostsApiResponse } from '../../types';
import { useTheme } from '../../theme';
import { userService, postService } from '../../services';
import { HeaderWithAction, LoadingSpinner, Avatar, ConfirmationModal } from '../../components';
import { useAuthStore, useToast } from '../../store';

// ============================================================================
// TYPES
// ============================================================================
type UserProfileScreenNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'UserProfile'>;
type UserProfileScreenRouteProp = RouteProp<HomeStackParamList, 'UserProfile'>;

// ============================================================================
// CONSTANTS
// ============================================================================
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const POST_CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;

// ============================================================================
// POST GRID ITEM COMPONENT
// ============================================================================
interface PostGridItemProps {
    post: Post;
    onPress: () => void;
}

const PostGridItem: React.FC<PostGridItemProps> = ({ post, onPress }) => {
    const { colors, radius } = useTheme();
    const mediaUrl = post.content?.media?.[0]?.url;
    const isEvent = post.postType === 'event';

    return (
        <TouchableOpacity
            style={[styles.postGridItem, { backgroundColor: colors.surface, borderRadius: radius.lg }]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            {mediaUrl ? (
                <Image source={{ uri: mediaUrl }} style={styles.postImage} resizeMode="cover" />
            ) : (
                <View style={[styles.postImagePlaceholder, { backgroundColor: colors.border }]}>
                    <Ionicons
                        name={isEvent ? 'calendar' : 'image-outline'}
                        size={28}
                        color={colors.textTertiary}
                    />
                </View>
            )}
            <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.75)']}
                style={styles.postGradient}
            />
            {isEvent && (
                <View style={[styles.typeBadge, { backgroundColor: colors.primary }]}>
                    <Ionicons name="calendar" size={10} color="#fff" />
                </View>
            )}
            <View style={styles.postContent}>
                <Text style={styles.postTitle} numberOfLines={2}>
                    {post.content?.title || 'Untitled'}
                </Text>
                <View style={styles.postMetrics}>
                    <View style={styles.metricItem}>
                        <Ionicons name="heart" size={11} color="#FF6B6B" />
                        <Text style={styles.postMetricText}>{post.metrics?.interestedCount || 0}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const UserProfileScreen: React.FC = () => {
    const navigation = useNavigation<UserProfileScreenNavigationProp>();
    const route = useRoute<UserProfileScreenRouteProp>();
    const { userId } = route.params;
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const queryClient = useQueryClient();
    const currentUser = useAuthStore((state) => state.user);
    const toast = useToast();

    const isOwnProfile = currentUser?._id === userId;
    const [showBlockModal, setShowBlockModal] = useState(false);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: userResponse,
        isLoading: isLoadingUser,
        refetch: refetchUser,
        error: userError,
    } = useQuery({
        queryKey: ['user', userId],
        queryFn: () => userService.getUserById(userId),
        enabled: !!userId,
    });

    const {
        data: postsResponse,
        isLoading: isLoadingPosts,
        refetch: refetchPosts,
    } = useQuery({
        queryKey: ['userPosts', userId],
        queryFn: () => postService.getByUser(userId, 1, 50),
        enabled: !!userId,
    });

    // Data extraction
    const userData = userResponse?.data as UserApiResponse<User> | undefined;
    const user = userData?.user;

    const postsData = postsResponse?.data as UserPostsApiResponse<Post> | undefined;
    const posts: Post[] = postsData?.posts || [];

    const isLoading = isLoadingUser || isLoadingPosts;

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const blockMutation = useMutation({
        mutationFn: () => userService.blockUser(userId),
        onSuccess: () => {
            setShowBlockModal(false);
            toast.success('User blocked successfully');

            // Invalidate all relevant queries for instant UI update
            queryClient.invalidateQueries({ queryKey: ['blockedUsers'] });
            queryClient.invalidateQueries({ queryKey: ['feed'] });
            queryClient.invalidateQueries({ queryKey: ['trending'] });
            queryClient.invalidateQueries({ queryKey: ['upcoming'] });
            queryClient.invalidateQueries({ queryKey: ['userPosts', userId] });
            queryClient.invalidateQueries({ queryKey: ['user', userId] });

            navigation.goBack();
        },
        onError: () => {
            setShowBlockModal(false);
            toast.error('Failed to block user');
        },
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handlePostPress = useCallback((postId: string) => {
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    const handleRefresh = useCallback(() => {
        refetchUser();
        refetchPosts();
    }, [refetchUser, refetchPosts]);

    // =========================================================================
    // RENDER FUNCTIONS
    // =========================================================================
    const renderPostItem = useCallback(({ item }: { item: Post }) => (
        <PostGridItem post={item} onPress={() => handlePostPress(item._id)} />
    ), [handlePostPress]);

    const renderHeader = useCallback(() => {
        if (!user) return null;

        const stats = user.stats || { postsCount: 0, eventsCount: 0, reputationScore: 0 };

        return (
            <View style={styles.headerContainer}>
                {/* Profile Card */}
                <View style={[styles.profileCard, { backgroundColor: colors.surface, borderRadius: radius.xl }]}>
                    {/* Avatar & Basic Info */}
                    <View style={styles.profileTop}>
                        <View style={styles.avatarSection}>
                            <Avatar
                                source={user.profile?.avatar?.url}
                                name={user.profile?.displayName || user.username}
                                size="xl"
                            />
                        </View>
                        <View style={styles.userInfoSection}>
                            <Text style={[styles.displayName, { color: colors.text }]} numberOfLines={1}>
                                {user.profile?.displayName || user.username}
                            </Text>
                            <Text style={[styles.username, { color: colors.textSecondary }]}>
                                @{user.username}
                            </Text>
                            {user.role && user.role !== 'user' && (
                                <View style={[styles.roleBadge, { backgroundColor: colors.primary + '20' }]}>
                                    <Text style={[styles.roleText, { color: colors.primary }]}>
                                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Bio */}
                    {user.profile?.bio && (
                        <Text style={[styles.bioText, { color: colors.textSecondary }]} numberOfLines={3}>
                            {user.profile.bio}
                        </Text>
                    )}

                    {/* Stats Row */}
                    <View style={[styles.statsRow, { borderTopColor: colors.border }]}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.text }]}>{stats.postsCount}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Posts</Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.text }]}>{stats.eventsCount}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Events</Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: colors.warning }]}>⭐ {stats.reputationScore}</Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Score</Text>
                        </View>
                    </View>
                </View>

                {/* Block Button */}
                {!isOwnProfile && (
                    <TouchableOpacity
                        style={[styles.blockButton, { backgroundColor: colors.surface, borderRadius: radius.md }]}
                        onPress={() => setShowBlockModal(true)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="ban-outline" size={18} color={colors.error} />
                        <Text style={[styles.blockButtonText, { color: colors.error }]}>Block User</Text>
                    </TouchableOpacity>
                )}

                {/* Posts Section Header */}
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Posts</Text>
                    <View style={[styles.postCountBadge, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.postCountText, { color: colors.textSecondary }]}>{posts.length}</Text>
                    </View>
                </View>
            </View>
        );
    }, [user, colors, radius, isOwnProfile, posts.length]);

    const renderEmptyPosts = useCallback(() => (
        <View style={[styles.emptyContainer, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
            <Ionicons name="images-outline" size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Posts Yet</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                This user hasn't shared anything
            </Text>
        </View>
    ), [colors, radius]);

    // =========================================================================
    // LOADING STATE
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title="Profile"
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
    // ERROR STATE
    // =========================================================================
    if (userError || !user) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <HeaderWithAction
                    title="Profile"
                    closeIcon="back"
                    onClose={() => navigation.goBack()}
                    showAction={false}
                />
                <View style={styles.errorContainer}>
                    <View style={[styles.errorIcon, { backgroundColor: colors.error + '15' }]}>
                        <Ionicons name="person-outline" size={40} color={colors.error} />
                    </View>
                    <Text style={[styles.errorTitle, { color: colors.text }]}>User Not Found</Text>
                    <Text style={[styles.errorText, { color: colors.textSecondary }]}>
                        This user may have been deleted or doesn't exist
                    </Text>
                    <TouchableOpacity
                        style={[styles.goBackButton, { backgroundColor: colors.primary }]}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.goBackText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // =========================================================================
    // MAIN RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <HeaderWithAction
                title={`@${user.username}`}
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            <FlatList
                data={posts}
                renderItem={renderPostItem}
                keyExtractor={(item) => item._id}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmptyPosts}
                contentContainerStyle={[
                    styles.listContent,
                    { paddingBottom: insets.bottom + 20 },
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={false}
                        onRefresh={handleRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
            />

            {/* Block Confirmation Modal */}
            <ConfirmationModal
                visible={showBlockModal}
                onClose={() => setShowBlockModal(false)}
                onConfirm={() => blockMutation.mutate()}
                title="Block User"
                message={`Are you sure you want to block @${user.username}? You won't see their content anymore.`}
                confirmText="Block"
                cancelText="Cancel"
                type="danger"
                icon="ban-outline"
                loading={blockMutation.isPending}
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

    // Loading & Error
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
    errorIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    errorTitle: {
        fontSize: 18,
        fontWeight: '600',
    },
    errorText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 6,
        lineHeight: 20,
    },
    goBackButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 20,
        marginTop: 20,
    },
    goBackText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },

    // List
    listContent: {
        padding: 16,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },

    // Profile Card
    headerContainer: {
        marginBottom: 16,
    },
    profileCard: {
        padding: 20,
        marginBottom: 12,
    },
    profileTop: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    avatarSection: {
        marginRight: 16,
    },
    userInfoSection: {
        flex: 1,
        justifyContent: 'center',
    },
    displayName: {
        fontSize: 20,
        fontWeight: '700',
    },
    username: {
        fontSize: 14,
        marginTop: 2,
    },
    roleBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 8,
    },
    roleText: {
        fontSize: 12,
        fontWeight: '600',
    },
    bioText: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 16,
    },

    // Stats
    statsRow: {
        flexDirection: 'row',
        paddingTop: 16,
        borderTopWidth: 1,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 32,
        alignSelf: 'center',
    },

    // Block Button
    blockButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        gap: 8,
        marginBottom: 20,
    },
    blockButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // Section Header
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '600',
    },
    postCountBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    postCountText: {
        fontSize: 13,
        fontWeight: '600',
    },

    // Post Grid
    postGridItem: {
        width: POST_CARD_WIDTH,
        height: POST_CARD_WIDTH * 1.15,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    postImagePlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    postGradient: {
        ...StyleSheet.absoluteFillObject,
    },
    typeBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 6,
        paddingVertical: 4,
        borderRadius: 6,
    },
    postContent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 10,
    },
    postTitle: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 4,
    },
    postMetrics: {
        flexDirection: 'row',
        gap: 8,
    },
    metricItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    postMetricText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '500',
    },

    // Empty State
    emptyContainer: {
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
    },
    emptyText: {
        fontSize: 13,
        marginTop: 4,
    },
});

export default UserProfileScreen;
