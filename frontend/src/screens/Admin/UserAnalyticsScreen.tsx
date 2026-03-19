import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { adminService, UserAnalytics } from '../../services/adminService';
import { LoadingSpinner } from '../../components';

const { width } = Dimensions.get('window');

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const UserAnalyticsScreen: React.FC = () => {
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
        queryKey: ['adminUserAnalytics'],
        queryFn: () => adminService.getUserAnalytics(30),
    });

    const analytics: UserAnalytics | undefined = analyticsData?.data as UserAnalytics | undefined;

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'admin': return '#FF3B30';
            case 'manager': return '#FF9500';
            case 'staff': return '#5856D6';
            default: return '#34C759';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'suspended': return '#FF9500';
            case 'banned': return '#FF3B30';
            default: return '#34C759';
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>User Analytics</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Total Users */}
                <View style={[styles.totalCard, { backgroundColor: colors.card }]}>
                    <Ionicons name="people" size={32} color="#007AFF" />
                    <View style={styles.totalContent}>
                        <Text style={[styles.totalValue, { color: colors.text }]}>
                            {analytics?.totalUsers?.toLocaleString() || 0}
                        </Text>
                        <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
                            Total Registered Users
                        </Text>
                    </View>
                </View>

                {/* By Role */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>By Role</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.byRole && Object.entries(analytics.byRole).map(([role, count]) => (
                        <View key={role} style={styles.barRow}>
                            <View style={styles.barLabel}>
                                <View style={[styles.barDot, { backgroundColor: getRoleColor(role) }]} />
                                <Text style={[styles.barLabelText, { color: colors.text }]}>
                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                </Text>
                            </View>
                            <View style={styles.barContainer}>
                                <View
                                    style={[
                                        styles.bar,
                                        {
                                            backgroundColor: getRoleColor(role),
                                            width: `${Math.min((count / (analytics.totalUsers || 1)) * 100, 100)}%`,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={[styles.barValue, { color: colors.text }]}>{count}</Text>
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
                                            width: `${Math.min((count / (analytics.totalUsers || 1)) * 100, 100)}%`,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={[styles.barValue, { color: colors.text }]}>{count}</Text>
                        </View>
                    ))}
                </View>

                {/* Registration Trend */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Registration Trend (30 days)</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.registrationTrend && analytics.registrationTrend.length > 0 ? (
                        <View style={styles.trendContainer}>
                            {analytics.registrationTrend.slice(-7).map((item, index) => {
                                const maxCount = Math.max(...analytics.registrationTrend.slice(-7).map(i => i.count));
                                const height = maxCount > 0 ? (item.count / maxCount) * 80 : 0;
                                return (
                                    <View key={index} style={styles.trendBar}>
                                        <Text style={[styles.trendValue, { color: colors.text }]}>{item.count}</Text>
                                        <View
                                            style={[
                                                styles.trendBarFill,
                                                { height, backgroundColor: '#007AFF' },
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
        width: 90,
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

export default UserAnalyticsScreen;
