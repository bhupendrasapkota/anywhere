import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    FlatList,
    TouchableOpacity,
    Keyboard,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { ExploreStackParamList, Post, PostType } from '../../types';
import { useTheme, BRAND_COLORS } from '../../theme';
import { postService } from '../../services';

// ============================================================================
// TYPES
// ============================================================================
type SearchScreenNavigationProp = NativeStackNavigationProp<ExploreStackParamList, 'Search'>;
type FilterTab = 'all' | 'event' | 'moment';

interface SearchResult {
    posts?: Post[];
}

// ============================================================================
// CONSTANTS
// ============================================================================
const FILTER_TABS: readonly { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'event', label: 'Events' },
    { key: 'moment', label: 'Moments' },
] as const;

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 400;

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const SearchScreen: React.FC = () => {
    const navigation = useNavigation<SearchScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const inputRef = useRef<TextInput>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    // State
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

    // =========================================================================
    // EFFECTS
    // =========================================================================

    // Auto-focus search input on mount
    useEffect(() => {
        const timer = setTimeout(() => inputRef.current?.focus(), 100);
        return () => clearTimeout(timer);
    }, []);

    // Cleanup debounce timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    // =========================================================================
    // SEARCH QUERY
    // =========================================================================
    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['searchPosts', debouncedQuery, activeFilter],
        queryFn: () => postService.search({
            q: debouncedQuery,
            postType: activeFilter === 'all' ? undefined : activeFilter as PostType,
            limit: 20,
        }),
        enabled: debouncedQuery.length >= MIN_SEARCH_LENGTH,
        staleTime: 1000 * 60 * 2,
    });

    const searchResult = data?.data as SearchResult | undefined;
    const posts = searchResult?.posts ?? [];
    const isSearching = isLoading || isFetching;

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleSearchChange = useCallback((text: string) => {
        setSearchQuery(text);

        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            const trimmed = text.trim();
            setDebouncedQuery(trimmed.length >= MIN_SEARCH_LENGTH ? trimmed : '');
        }, SEARCH_DEBOUNCE_MS);
    }, []);

    const handlePostPress = useCallback((postId: string) => {
        Keyboard.dismiss();
        navigation.navigate('PostDetails', { postId });
    }, [navigation]);

    const handleClear = useCallback(() => {
        setSearchQuery('');
        setDebouncedQuery('');
        inputRef.current?.focus();
    }, []);

    const handleCancel = useCallback(() => {
        Keyboard.dismiss();
        navigation.goBack();
    }, [navigation]);

    // =========================================================================
    // RENDER FUNCTIONS
    // =========================================================================
    const renderPostItem = useCallback(({ item }: { item: Post }) => {
        const isEvent = item.postType === 'event';
        const accentColor = isEvent ? colors.primary : BRAND_COLORS.pink;
        const firstMedia = item.content?.media?.[0];
        const thumbnailUrl = firstMedia?.thumbnailUrl || firstMedia?.url;
        const username = typeof item.authorId === 'object' ? item.authorId?.username : null;

        return (
            <TouchableOpacity
                style={[styles.resultCard, { backgroundColor: colors.surface }]}
                onPress={() => handlePostPress(item._id)}
                activeOpacity={0.7}
            >
                {/* Thumbnail */}
                {thumbnailUrl ? (
                    <Image source={{ uri: thumbnailUrl }} style={styles.thumbnail} />
                ) : (
                    <View style={[styles.thumbnailFallback, { backgroundColor: accentColor + '20' }]}>
                        <Ionicons
                            name={isEvent ? 'calendar' : 'camera'}
                            size={20}
                            color={accentColor}
                        />
                    </View>
                )}

                {/* Content */}
                <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: colors.text }]} numberOfLines={2}>
                        {item.content?.title || 'Untitled'}
                    </Text>
                    <View style={styles.resultMeta}>
                        <View style={[styles.typeBadge, { backgroundColor: accentColor + '15' }]}>
                            <Text style={[styles.typeBadgeText, { color: accentColor }]}>
                                {isEvent ? 'Event' : 'Moment'}
                            </Text>
                        </View>
                        {username && (
                            <Text style={[styles.authorText, { color: colors.textSecondary }]}>
                                @{username}
                            </Text>
                        )}
                    </View>
                </View>

                {/* Arrow */}
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
        );
    }, [colors, handlePostPress]);

    const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

    const renderEmptyState = useCallback(() => {
        if (isSearching) return null;

        // No results for query
        if (debouncedQuery.length >= MIN_SEARCH_LENGTH && posts.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="search-outline" size={48} color={colors.textTertiary} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                        No results found
                    </Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                        Try a different search term
                    </Text>
                </View>
            );
        }

        // Initial empty state
        if (searchQuery.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="search" size={48} color={colors.textTertiary} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                        Search posts
                    </Text>
                    <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                        Find events and moments near you
                    </Text>
                </View>
            );
        }

        return null;
    }, [isSearching, debouncedQuery, posts.length, searchQuery.length, colors]);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
                <View style={[styles.searchBar, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                    <Ionicons name="search" size={20} color={colors.textSecondary} />
                    <TextInput
                        ref={inputRef}
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search events, moments..."
                        placeholderTextColor={colors.textTertiary}
                        value={searchQuery}
                        onChangeText={handleSearchChange}
                        returnKeyType="search"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={handleClear} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                    {isSearching && <ActivityIndicator size="small" color={colors.primary} />}
                </View>
                <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
                    <Text style={[styles.cancelText, { color: colors.primary }]}>Cancel</Text>
                </TouchableOpacity>
            </View>

            {/* Filter Tabs */}
            <View style={[styles.filterContainer, { borderBottomColor: colors.border }]}>
                {FILTER_TABS.map((tab) => {
                    const isActive = activeFilter === tab.key;
                    return (
                        <TouchableOpacity
                            key={tab.key}
                            style={[styles.filterTab, isActive && { borderBottomColor: colors.primary }]}
                            onPress={() => setActiveFilter(tab.key)}
                        >
                            <Text style={[styles.filterTabText, { color: isActive ? colors.primary : colors.textSecondary }]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Results */}
            <FlatList
                data={posts}
                keyExtractor={(item) => item._id}
                renderItem={renderPostItem}
                contentContainerStyle={[styles.listContent, posts.length === 0 && styles.listContentEmpty]}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={renderSeparator}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={renderEmptyState}
            />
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

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 12,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        height: 44,
        gap: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 0,
    },
    cancelButton: {
        paddingVertical: 8,
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '500',
    },

    // Filters
    filterContainer: {
        flexDirection: 'row',
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    filterTab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    filterTabText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // List
    listContent: {
        padding: 16,
    },
    listContentEmpty: {
        flex: 1,
    },
    separator: {
        height: 10,
    },

    // Result Card
    resultCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 14,
        gap: 12,
    },
    thumbnail: {
        width: 56,
        height: 56,
        borderRadius: 10,
    },
    thumbnailFallback: {
        width: 56,
        height: 56,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resultContent: {
        flex: 1,
    },
    resultTitle: {
        fontSize: 15,
        fontWeight: '600',
        lineHeight: 20,
    },
    resultMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 8,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    typeBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    authorText: {
        fontSize: 12,
    },

    // Empty State
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 80,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        marginTop: 4,
    },
});

export default SearchScreen;
