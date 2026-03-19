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
import { adminService, RevenueAnalytics } from '../../services/adminService';
import { LoadingSpinner } from '../../components';

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const RevenueAnalyticsScreen: React.FC = () => {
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
        queryKey: ['adminRevenueAnalytics'],
        queryFn: () => adminService.getRevenueAnalytics(30),
    });

    const analytics: RevenueAnalytics | undefined = analyticsData?.data as RevenueAnalytics | undefined;

    const getGatewayColor = (gateway: string) => {
        switch (gateway.toLowerCase()) {
            case 'stripe': return '#635BFF';
            case 'paypal': return '#003087';
            case 'khalti': return '#5C2D91';
            case 'esewa': return '#60BB46';
            default: return '#007AFF';
        }
    };

    const getGatewayIcon = (gateway: string): keyof typeof Ionicons.glyphMap => {
        switch (gateway.toLowerCase()) {
            case 'stripe': return 'card';
            case 'paypal': return 'logo-paypal';
            default: return 'wallet';
        }
    };

    const formatCurrency = (amount: number) => {
        return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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

    const totalRevenue = analytics?.totalRevenue || 0;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Revenue Analytics</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Total Revenue */}
                <View style={[styles.totalCard, { backgroundColor: '#AF52DE' }]}>
                    <View style={styles.totalHeader}>
                        <Ionicons name="cash" size={28} color="#fff" />
                        <Text style={styles.totalLabel}>Total Revenue</Text>
                    </View>
                    <Text style={styles.totalValue}>{formatCurrency(totalRevenue)}</Text>
                    <Text style={styles.totalPeriod}>Last 30 days</Text>
                </View>

                {/* By Gateway */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>By Payment Gateway</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.byGateway && Object.entries(analytics.byGateway).length > 0 ? (
                        Object.entries(analytics.byGateway).map(([gateway, amount]) => (
                            <View key={gateway} style={styles.gatewayRow}>
                                <View style={[styles.gatewayIcon, { backgroundColor: getGatewayColor(gateway) + '20' }]}>
                                    <Ionicons name={getGatewayIcon(gateway)} size={20} color={getGatewayColor(gateway)} />
                                </View>
                                <View style={styles.gatewayInfo}>
                                    <Text style={[styles.gatewayName, { color: colors.text }]}>
                                        {gateway.charAt(0).toUpperCase() + gateway.slice(1)}
                                    </Text>
                                    <View style={styles.percentBar}>
                                        <View
                                            style={[
                                                styles.percentFill,
                                                {
                                                    backgroundColor: getGatewayColor(gateway),
                                                    width: `${totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0}%`,
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                                <Text style={[styles.gatewayAmount, { color: colors.text }]}>
                                    {formatCurrency(amount)}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text style={[styles.noData, { color: colors.textSecondary }]}>No gateway data available</Text>
                    )}
                </View>

                {/* Revenue Trend */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Revenue Trend (30 days)</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.trend && analytics.trend.length > 0 ? (
                        <View style={styles.trendContainer}>
                            {analytics.trend.slice(-7).map((item, index) => {
                                const maxAmount = Math.max(...analytics.trend.slice(-7).map(i => i.amount));
                                const height = maxAmount > 0 ? (item.amount / maxAmount) * 80 : 0;
                                return (
                                    <View key={index} style={styles.trendBar}>
                                        <Text style={[styles.trendValue, { color: colors.text }]}>
                                            ${Math.round(item.amount)}
                                        </Text>
                                        <View
                                            style={[
                                                styles.trendBarFill,
                                                { height, backgroundColor: '#AF52DE' },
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

                {/* Quick Stats */}
                <View style={styles.statsRow}>
                    <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                        <Ionicons name="trending-up" size={24} color="#34C759" />
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {analytics?.trend?.length || 0}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Days with Sales</Text>
                    </View>
                    <View style={[styles.statCard, { backgroundColor: colors.card }]}>
                        <Ionicons name="wallet" size={24} color="#007AFF" />
                        <Text style={[styles.statValue, { color: colors.text }]}>
                            {Object.keys(analytics?.byGateway || {}).length}
                        </Text>
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Gateways Used</Text>
                    </View>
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
        marginHorizontal: 20,
        marginTop: 20,
        padding: 24,
        borderRadius: 20,
    },
    totalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    totalLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 15 },
    totalValue: { color: '#fff', fontSize: 36, fontWeight: '700' },
    totalPeriod: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },

    card: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
    },

    gatewayRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 12,
    },
    gatewayIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gatewayInfo: { flex: 1 },
    gatewayName: { fontSize: 15, fontWeight: '500', marginBottom: 6 },
    percentBar: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    percentFill: {
        height: '100%',
        borderRadius: 3,
    },
    gatewayAmount: { fontSize: 15, fontWeight: '600' },

    trendContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        height: 120,
        paddingTop: 20,
    },
    trendBar: {
        alignItems: 'center',
        width: 40,
    },
    trendValue: {
        fontSize: 10,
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

    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginTop: 24,
    },
    statCard: {
        flex: 1,
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
    },
    statValue: { fontSize: 24, fontWeight: '700', marginVertical: 8 },
    statLabel: { fontSize: 12, textAlign: 'center' },

    noData: {
        textAlign: 'center',
        paddingVertical: 20,
    },
});

export default RevenueAnalyticsScreen;
