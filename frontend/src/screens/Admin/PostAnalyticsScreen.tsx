import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { adminService, PostAnalytics } from '../../services/adminService';
import { LoadingSpinner } from '../../components';

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const PostAnalyticsScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: analyticsData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminPostAnalytics'],
        queryFn: () => adminService.getPostAnalytics(30),
    });

    const analytics: PostAnalytics | undefined = analyticsData?.data as PostAnalytics | undefined;

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'event': return '#FF9500';
            case 'moment': return '#007AFF';
            default: return '#34C759';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return '#34C759';
            case 'hidden': return '#8E8E93';
            case 'expired': return '#FF9500';
            case 'deleted': return '#FF3B30';
            default: return '#007AFF';
        }
    };

    // =========================================================================
    // RENDER
    // =========================================================================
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Post Analytics</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Total Posts */}
                <View style={[styles.totalCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="document-text" size={32} color="#34C759" />
                    <View style={styles.totalContent}>
                        <Text style={[styles.totalValue, { color: colors.text }]}>
                            {analytics?.totalPosts?.toLocaleString() || 0}
                        </Text>
                        <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
                            Total Posts Created
                        </Text>
                    </View>
                </View>

                {/* By Type */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>By Type</Text>
                <View style={styles.typeCards}>
                    {analytics?.byType && Object.entries(analytics.byType).map(([type, count]) => (
                        <View key={type} style={[styles.typeCard, { backgroundColor: colors.card }]}>
                            <View style={[styles.typeIcon, { backgroundColor: getTypeColor(type) + '20' }]}>
                                <Ionicons
                                    name={type === 'event' ? 'calendar' : 'camera'}
                                    size={24}
                                    color={getTypeColor(type)}
                                />
                            </View>
                            <Text style={[styles.typeValue, { color: colors.text }]}>{count}</Text>
                            <Text style={[styles.typeLabel, { color: colors.textSecondary }]}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}s
                            </Text>
                        </View>
                    ))}
                </View>

                {/* By Status */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>By Status</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.byStatus && Object.entries(analytics.byStatus).map(([status, count]) => (
                        <View key={status} style={styles.barRow}>
                            <View style={styles.barLabel}>
                                <View style={[styles.barDot, { backgroundColor: getStatusColor(status) }]} />
                                <Text style={[styles.barLabelText, { color: colors.text }]}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </Text>
                            </View>
                            <View style={styles.barContainer}>
                                <View
                                    style={[
                                        styles.bar,
                                        {
                                            backgroundColor: getStatusColor(status),
                                            width: `${Math.min((count / (analytics.totalPosts || 1)) * 100, 100)}%`,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={[styles.barValue, { color: colors.text }]}>{count}</Text>
                        </View>
                    ))}
                </View>

                {/* Creation Trend */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Creation Trend (30 days)</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.creationTrend && analytics.creationTrend.length > 0 ? (
                        <View style={styles.trendContainer}>
                            {analytics.creationTrend.slice(-7).map((item, index) => {
                                const maxCount = Math.max(...analytics.creationTrend.slice(-7).map(i => i.count));
                                const height = maxCount > 0 ? (item.count / maxCount) * 80 : 0;
                                return (
                                    <View key={index} style={styles.trendBar}>
                                        <Text style={[styles.trendValue, { color: colors.text }]}>{item.count}</Text>
                                        <View
                                            style={[
                                                styles.trendBarFill,
                                                { height, backgroundColor: '#34C759' },
                                            ]}
                                        />
                                        <Text style={[styles.trendDate, { color: colors.textTertiary }]}>
                                            {new Date(item.date).getDate()}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>
                    ) : (
                        <Text style={[styles.noData, { color: colors.textSecondary }]}>No trend data available</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    scrollView: { flex: 1 },
    scrollContent: { paddingBottom: 32 },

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

    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginHorizontal: 20,
        marginTop: 24,
        marginBottom: 12,
    },

    totalCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 20,
        padding: 20,
        borderRadius: 16,
        gap: 16,
    },
    totalContent: { flex: 1 },
    totalValue: { fontSize: 28, fontWeight: '700' },
    totalLabel: { fontSize: 14, marginTop: 2 },

    typeCards: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
    },
    typeCard: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
    },
    typeIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    typeValue: { fontSize: 24, fontWeight: '700' },
    typeLabel: { fontSize: 13, marginTop: 4 },

    card: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
    },

    barRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    barLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 80,
        gap: 8,
    },
    barDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    barLabelText: { fontSize: 13 },
    barContainer: {
        flex: 1,
        height: 8,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 4,
        marginHorizontal: 12,
        overflow: 'hidden',
    },
    bar: {
        height: '100%',
        borderRadius: 4,
    },
    barValue: {
        width: 40,
        textAlign: 'right',
        fontSize: 14,
        fontWeight: '600',
    },

    trendContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 120,
        paddingTop: 20,
    },
    trendBar: {
        alignItems: 'center',
        width: 36,
    },
    trendValue: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 4,
    },
    trendBarFill: {
        width: 20,
        borderRadius: 4,
        minHeight: 4,
    },
    trendDate: {
        fontSize: 11,
        marginTop: 6,
    },

    noData: {
        textAlign: 'center',
        paddingVertical: 20,
    },
});

export default PostAnalyticsScreen;
