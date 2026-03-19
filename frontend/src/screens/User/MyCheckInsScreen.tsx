import React, { useCallback } from 'react';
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
import { checkInService } from '../../services';
import { LoadingSpinner, EmptyState } from '../../components';
import { CheckIn, CheckInPost } from '../../types';
import { formatRelativeTime } from '../../utils';
import {
    VERIFICATION_STATUS_VERIFIED,
    VERIFICATION_STATUS_PENDING,
} from '../../constants/enums';

// ============================================================================
// CHECK-IN CARD COMPONENT
// ============================================================================
interface CheckInCardProps {
    checkIn: CheckIn;
    colors: any;
    onPress: () => void;
}

const CheckInCard: React.FC<CheckInCardProps> = ({ checkIn, colors, onPress }) => {
    const post = checkIn.postId as CheckInPost;
    const postTitle = post?.content?.title || 'Location';
    const placeName = post?.location?.placeName;
    const distance = checkIn.distanceMeters;
    const isVerified = checkIn.verificationStatus === VERIFICATION_STATUS_VERIFIED;

    const formatDistance = (meters?: number) => {
        if (!meters) return null;
        if (meters < 1000) return `${Math.round(meters)}m away`;
        return `${(meters / 1000).toFixed(1)}km away`;
    };

    return (
        <TouchableOpacity
            style={[styles.checkInCard, { backgroundColor: colors.card }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Left - Icon */}
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="location" size={24} color={colors.primary} />
            </View>

            {/* Middle - Info */}
            <View style={styles.checkInInfo}>
                <Text style={[styles.checkInTitle, { color: colors.text }]} numberOfLines={2}>
                    {postTitle}
                </Text>

                {placeName && (
                    <Text style={[styles.checkInPlace, { color: colors.textSecondary }]} numberOfLines={1}>
                        {placeName}
                    </Text>
                )}

                <View style={styles.checkInMeta}>
                    <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
                    <Text style={[styles.checkInTime, { color: colors.textTertiary }]}>
                        {formatRelativeTime(checkIn.createdAt)}
                    </Text>
                    {distance && (
                        <>
                            <View style={[styles.dot, { backgroundColor: colors.textTertiary }]} />
                            <Text style={[styles.checkInTime, { color: colors.textTertiary }]}>
                                {formatDistance(distance)}
                            </Text>
                        </>
                    )}
                </View>
            </View>

            {/* Right - Status */}
            <View style={styles.statusContainer}>
                {isVerified ? (
                    <View style={[styles.verifiedBadge, { backgroundColor: '#34C75920' }]}>
                        <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                    </View>
                ) : (
                    <View style={[styles.verifiedBadge, { backgroundColor: colors.warning + '20' }]}>
                        <Ionicons name="time" size={16} color={colors.warning} />
                    </View>
                )}
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN SCREEN
// ============================================================================
export const MyCheckInsScreen: React.FC = () => {
    const navigation = useNavigation<any>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // Fetch check-ins
    const {
        data,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['myCheckIns'],
        queryFn: () => checkInService.getMyHistory(),
    });

    const checkIns = (data?.data as any)?.checkIns || [];

    const handleCheckInPress = useCallback((checkIn: CheckIn) => {
        const post = checkIn.postId as CheckInPost;
        if (post?._id) {
            // Navigate to PostDetails within the same stack (ProfileStack)
            navigation.navigate('PostDetails', { postId: post._id });
        }
    }, [navigation]);

    const renderCheckIn = useCallback(({ item }: { item: CheckIn }) => (
        <CheckInCard
            checkIn={item}
            colors={colors}
            onPress={() => handleCheckInPress(item)}
        />
    ), [colors, handleCheckInPress]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Check-Ins</Text>
                <View style={{ width: 32 }} />
            </View>

            {/* Stats Summary */}
            {checkIns.length > 0 && (
                <View style={[styles.statsContainer, { backgroundColor: colors.surface }]}>
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: colors.primary }]}>
                            {checkIns.length}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                            Total Check-Ins
                        </Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: '#34C759' }]}>
                            {checkIns.filter((c: CheckIn) => c.verificationStatus === VERIFICATION_STATUS_VERIFIED).length}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                            Verified
                        </Text>
                    </View>
                </View>
            )}

            {/* Check-Ins List */}
            <FlatList
                data={checkIns}
                keyExtractor={(item) => item._id}
                renderItem={renderCheckIn}
                contentContainerStyle={[
                    styles.listContent,
                    checkIns.length === 0 && styles.emptyList,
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
                        icon="location-outline"
                        title="No Check-Ins Yet"
                        description="Check in to events and places to see your history here!"
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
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

    // Stats
    statsContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 16,
        padding: 16,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 28,
        fontWeight: '700',
    },
    statLabel: {
        fontSize: 13,
        marginTop: 4,
    },
    statDivider: {
        width: 1,
        height: '100%',
    },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },

    // Check-In Card
    checkInCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 16,
        gap: 14,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkInInfo: {
        flex: 1,
    },
    checkInTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    checkInPlace: {
        fontSize: 13,
        marginBottom: 6,
    },
    checkInMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    checkInTime: {
        fontSize: 12,
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    verifiedBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default MyCheckInsScreen;
