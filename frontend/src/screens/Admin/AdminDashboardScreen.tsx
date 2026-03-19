import React, { useCallback } from 'react';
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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';

import { AdminStackParamList } from '../../types';
import { useTheme, SPACING, RADIUS, TYPOGRAPHY } from '../../theme';
import { adminService, AnalyticsOverview } from '../../services/adminService';
import { reportService } from '../../services';
import { LoadingSpinner, AppHeader } from '../../components';
import { useAuthStore } from '../../store';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================
type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'AdminDashboard'>;

const DEFAULT_OVERVIEW: AnalyticsOverview = {
    users: { total: 0, activeToday: 0, newThisWeek: 0, newThisMonth: 0 },
    posts: { total: 0, active: 0 },
    events: { total: 0, ticketsSold: 0, revenue: 0 },
    timestamp: new Date().toISOString(),
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const AdminDashboardScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { colors } = useTheme();
    const { user } = useAuthStore();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: overviewData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminOverview'],
        queryFn: () => adminService.getOverviewAnalytics(),
    });

    const { data: reportStats } = useQuery({
        queryKey: ['adminReportStats'],
        queryFn: () => reportService.getStats(),
    });

    const overview: AnalyticsOverview = (overviewData?.data as AnalyticsOverview) || DEFAULT_OVERVIEW;
    const pendingReports = (reportStats?.data as any)?.pending || 0;

    // =========================================================================
    // HELPERS
    // =========================================================================
    const formatNumber = useCallback((num: number | undefined | null): string => {
        const safeNum = num ?? 0;
        if (safeNum >= 1000000) return `${(safeNum / 1000000).toFixed(1)}M`;
        if (safeNum >= 1000) return `${(safeNum / 1000).toFixed(1)}K`;
        return safeNum.toString();
    }, []);

    const navigateTo = useCallback((screen: keyof AdminStackParamList) => {
        navigation.navigate(screen as any);
    }, [navigation]);

    // =========================================================================
    // RENDER
    // =========================================================================
    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <LoadingSpinner size="lg" />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <AppHeader />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={refetch}
                        tintColor={colors.primary}
                    />
                }
            >
                {/* Greeting */}
                <View style={styles.greeting}>
                    <Text style={[styles.greetingSmall, { color: colors.textSecondary }]}>
                        {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'},
                    </Text>
                    <Text style={[styles.greetingName, { color: colors.text }]}>
                        {user?.profile?.displayName || user?.username || 'Admin'} 👋
                    </Text>
                </View>

                {/* Pending Reports Alert */}
                {pendingReports > 0 && (
                    <TouchableOpacity
                        style={[styles.alertRow, { borderColor: colors.error + '40' }]}
                        onPress={() => navigateTo('ReportsList')}
                    >
                        <Ionicons name="warning" size={20} color={colors.error} />
                        <Text style={[styles.alertText, { color: colors.text }]}>
                            <Text style={{ fontWeight: '600', color: colors.error }}>{pendingReports}</Text> reports waiting for review
                        </Text>
                        <Ionicons name="arrow-forward" size={16} color={colors.textTertiary} />
                    </TouchableOpacity>
                )}

                {/* Overview Section */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>OVERVIEW</Text>

                <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
                    <TouchableOpacity style={styles.overviewRow} onPress={() => navigateTo('UserManagement')}>
                        <View style={styles.overviewLeft}>
                            <View style={[styles.iconCircle, { backgroundColor: colors.primary + '15' }]}>
                                <Ionicons name="people" size={18} color={colors.primary} />
                            </View>
                            <Text style={[styles.overviewLabel, { color: colors.text }]}>Total Users</Text>
                        </View>
                        <View style={styles.overviewRight}>
                            <Text style={[styles.overviewValue, { color: colors.text }]}>
                                {formatNumber(overview.users?.total)}
                            </Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                        </View>
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.overviewRow} onPress={() => navigateTo('ActiveSessions')}>
                        <View style={styles.overviewLeft}>
                            <View style={[styles.iconCircle, { backgroundColor: colors.success + '15' }]}>
                                <Ionicons name="pulse" size={18} color={colors.success} />
                            </View>
                            <Text style={[styles.overviewLabel, { color: colors.text }]}>Active Today</Text>
                        </View>
                        <View style={styles.overviewRight}>
                            <Text style={[styles.overviewValue, { color: colors.success }]}>
                                {formatNumber(overview.users?.activeToday)}
                            </Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                        </View>
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.overviewRow} onPress={() => navigateTo('OverviewAnalytics')}>
                        <View style={styles.overviewLeft}>
                            <View style={[styles.iconCircle, { backgroundColor: colors.info + '15' }]}>
                                <Ionicons name="document-text" size={18} color={colors.info} />
                            </View>
                            <Text style={[styles.overviewLabel, { color: colors.text }]}>Total Posts</Text>
                        </View>
                        <View style={styles.overviewRight}>
                            <Text style={[styles.overviewValue, { color: colors.text }]}>
                                {formatNumber(overview.posts?.total)}
                            </Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                        </View>
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.overviewRow} onPress={() => navigateTo('RevenueAnalytics')}>
                        <View style={styles.overviewLeft}>
                            <View style={[styles.iconCircle, { backgroundColor: colors.warning + '15' }]}>
                                <Ionicons name="wallet" size={18} color={colors.warning} />
                            </View>
                            <Text style={[styles.overviewLabel, { color: colors.text }]}>Revenue</Text>
                        </View>
                        <View style={styles.overviewRight}>
                            <Text style={[styles.overviewValue, { color: colors.warning }]}>
                                NPR {formatNumber(overview.events?.revenue)}
                            </Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* This Week */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>THIS WEEK</Text>

                <View style={styles.weekRow}>
                    <View style={[styles.weekCard, { backgroundColor: colors.card }]}>
                        <Text style={[styles.weekValue, { color: colors.success }]}>
                            +{overview.users?.newThisWeek ?? 0}
                        </Text>
                        <Text style={[styles.weekLabel, { color: colors.textSecondary }]}>New Users</Text>
                    </View>
                    <View style={[styles.weekCard, { backgroundColor: colors.card }]}>
                        <Text style={[styles.weekValue, { color: colors.info }]}>
                            {overview.events?.ticketsSold ?? 0}
                        </Text>
                        <Text style={[styles.weekLabel, { color: colors.textSecondary }]}>Tickets</Text>
                    </View>
                    <View style={[styles.weekCard, { backgroundColor: colors.card }]}>
                        <Text style={[styles.weekValue, { color: colors.tertiary }]}>
                            {overview.events?.total ?? 0}
                        </Text>
                        <Text style={[styles.weekLabel, { color: colors.textSecondary }]}>Events</Text>
                    </View>
                </View>

                {/* Actions */}
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ACTIONS</Text>

                <View style={[styles.actionsCard, { backgroundColor: colors.card }]}>
                    <TouchableOpacity style={styles.actionRow} onPress={() => navigateTo('Broadcast')}>
                        <Ionicons name="megaphone-outline" size={20} color={colors.warning} />
                        <Text style={[styles.actionLabel, { color: colors.text }]}>Send Broadcast</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.actionRow} onPress={() => navigateTo('ActivityLogs')}>
                        <Ionicons name="list-outline" size={20} color={colors.info} />
                        <Text style={[styles.actionLabel, { color: colors.text }]}>Activity Logs</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.actionRow} onPress={() => navigateTo('GeoAnalytics')}>
                        <Ionicons name="globe-outline" size={20} color={colors.secondary} />
                        <Text style={[styles.actionLabel, { color: colors.text }]}>Geographic Data</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING['3xl'],
    },

    // Greeting
    greeting: {
        marginBottom: SPACING.lg,
    },
    greetingSmall: {
        ...TYPOGRAPHY.bodySmall,
    },
    greetingName: {
        ...TYPOGRAPHY.h3,
    },

    // Alert
    alertRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.base,
        borderWidth: 1,
        borderRadius: RADIUS.md,
        marginBottom: SPACING.xl,
        gap: SPACING.sm,
    },
    alertText: {
        flex: 1,
        ...TYPOGRAPHY.body,
    },

    // Section
    sectionLabel: {
        ...TYPOGRAPHY.labelSmall,
        letterSpacing: 1,
        marginBottom: SPACING.sm,
    },

    // Overview Card
    overviewCard: {
        borderRadius: RADIUS.lg,
        marginBottom: SPACING.xl,
        overflow: 'hidden',
    },
    overviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: SPACING.base,
        paddingHorizontal: SPACING.base,
    },
    overviewLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    overviewLabel: {
        ...TYPOGRAPHY.body,
    },
    overviewRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
    },
    overviewValue: {
        ...TYPOGRAPHY.h5,
    },
    divider: {
        height: 1,
        marginLeft: SPACING.base + 36 + SPACING.md,
    },

    // Week Row
    weekRow: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.xl,
    },
    weekCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: SPACING.lg,
        borderRadius: RADIUS.lg,
    },
    weekValue: {
        ...TYPOGRAPHY.h4,
        marginBottom: 2,
    },
    weekLabel: {
        ...TYPOGRAPHY.caption,
    },

    // Actions Card
    actionsCard: {
        borderRadius: RADIUS.lg,
        overflow: 'hidden',
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.base,
        paddingHorizontal: SPACING.base,
        gap: SPACING.md,
    },
    actionLabel: {
        flex: 1,
        ...TYPOGRAPHY.body,
    },
});

export default AdminDashboardScreen;
