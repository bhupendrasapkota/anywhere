import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { ProfileStackParamList, Post, PostStatus } from '../../types';
import { useTheme } from '../../theme';
import { useAuthStore, useToast } from '../../store';
import { postService } from '../../services';
import { ConfirmationModal, EmptyState, LoadingSpinner } from '../../components';
import { getErrorMessage, POST_TYPE_EVENT } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type MyPostsScreenNavigationProp = NativeStackNavigationProp<
    ProfileStackParamList,
    'MyPosts'
>;


// ============================================================================
// POST CARD COMPONENT (Grid Style)
// ============================================================================
interface PostCardProps {
    post: Post;
    colors: any;
    onPress: () => void;
    onDelete: () => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, colors, onPress, onDelete }) => {
    const title = post.content?.title || 'Untitled';
    const isEvent = post.postType === POST_TYPE_EVENT;
    const mediaUrl = post.content?.media?.[0]?.url;
    const isActive = post.status === 'active';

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
                            size={28}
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

                {/* Status Badge */}
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: isActive ? '#34C759' : colors.textTertiary }
                ]}>
                    <View style={[styles.statusDot, { backgroundColor: '#fff' }]} />
                </View>

                {/* Delete Button */}
                <TouchableOpacity
                    style={[styles.deleteBtn, { backgroundColor: colors.error + '90' }]}
                    onPress={(e) => {
                        e.stopPropagation?.();
                        onDelete();
                    }}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="trash-outline" size={14} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Info */}
            <View style={styles.cardInfo}>
                <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                    {title}
                </Text>

                {/* Metrics */}
                <View style={styles.metricsRow}>
                    <View style={styles.metric}>
                        <Ionicons name="eye-outline" size={12} color={colors.textTertiary} />
                        <Text style={[styles.metricText, { color: colors.textTertiary }]}>
                            {post.metrics?.viewCount || 0}
                        </Text>
                    </View>
                    <View style={styles.metric}>
                        <Ionicons name="heart-outline" size={12} color={colors.textTertiary} />
                        <Text style={[styles.metricText, { color: colors.textTertiary }]}>
                            {post.metrics?.interestedCount || 0}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN SCREEN
// ============================================================================
export const MyPostsScreen: React.FC = () => {
    const navigation = useNavigation<MyPostsScreenNavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();
    const { user } = useAuthStore();

    // =========================================================================
    // STATE
    // =========================================================================
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // =========================================================================
    // QUERIES
    // =========================================================================
    const {
        data: postsResponse,
        isLoading,
        isRefetching,
        refetch,
    } = useQuery({
        queryKey: ['myPosts', user?._id],
        queryFn: () => postService.getByUser(user?._id || ''),
        enabled: !!user?._id,
    });

    const posts: Post[] = (postsResponse?.data as unknown as { posts?: Post[] })?.posts || [];

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const deleteMutation = useMutation({
        mutationFn: (postId: string) => postService.delete(postId),
        onSuccess: () => {
            toast.success('Post deleted');
            queryClient.invalidateQueries({ queryKey: ['myPosts'] });
            setShowDeleteModal(false);
            setSelectedPost(null);
        },
        onError: (err: unknown) => {
            const axiosError = err as {
                response?: { status?: number; data?: { message?: string } };
                code?: string;
            };
            toast.error(
                getErrorMessage(
                    axiosError?.response?.status,
                    axiosError?.response?.data?.message,
                    axiosError?.code
                )
            );
        },
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleDeletePress = useCallback((post: Post) => {
        setSelectedPost(post);
        setShowDeleteModal(true);
    }, []);

    const handleConfirmDelete = useCallback(() => {
        if (selectedPost) {
            deleteMutation.mutate(selectedPost._id);
        }
    }, [selectedPost, deleteMutation]);

    const handlePostPress = useCallback((post: Post) => {
        navigation.navigate('PostDetails', { postId: post._id });
    }, [navigation]);

    const renderPost = useCallback(({ item }: { item: Post }) => (
        <PostCard
            post={item}
            colors={colors}
            onPress={() => handlePostPress(item)}
            onDelete={() => handleDeletePress(item)}
        />
    ), [colors, handlePostPress, handleDeletePress]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Posts</Text>
                <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.countText, { color: colors.primary }]}>{posts.length}</Text>
                </View>
            </View>

            {/* Posts Grid */}
            <FlatList
                data={posts}
                keyExtractor={(item) => item._id}
                renderItem={renderPost}
                contentContainerStyle={[
                    styles.listContent,
                    posts.length === 0 && styles.emptyList,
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
                        icon="document-text-outline"
                        title="No Posts Yet"
                        description="You haven't created any posts yet. Start sharing with your community!"
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
            />

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                visible={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setSelectedPost(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Post"
                message={`Are you sure you want to delete "${selectedPost?.content?.title || 'this post'}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                type="danger"
                icon="trash-outline"
                loading={deleteMutation.isPending}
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
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    countBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    countText: {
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
    statusBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        width: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    deleteBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardInfo: {
        padding: 12,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    metricsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    metric: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metricText: {
        fontSize: 12,
    },
});

export default MyPostsScreen;
