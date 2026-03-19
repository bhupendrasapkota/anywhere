import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { AdminStackParamList, Report } from '../../types';
import { useTheme } from '../../theme';
import { reportService } from '../../services';
import { LoadingSpinner, EmptyState } from '../../components';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'ReportsList'>;
type FilterType = 'all' | 'pending' | 'resolved' | 'dismissed';

// ============================================================================
// REPORT CARD COMPONENT
// ============================================================================
interface ReportCardProps {
    report: Report;
    colors: any;
    onPress: () => void;
}

const ReportCard: React.FC<ReportCardProps> = ({ report, colors, onPress }) => {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return '#FF9500';
            case 'resolved': return '#34C759';
            case 'dismissed': return '#8E8E93';
            default: return '#007AFF';
        }
    };

    const getReasonIcon = (reason: string): keyof typeof Ionicons.glyphMap => {
        if (reason.includes('spam')) return 'megaphone';
        if (reason.includes('harassment')) return 'warning';
        if (reason.includes('inappropriate')) return 'eye-off';
        if (reason.includes('violence')) return 'skull';
        return 'flag';
    };

    return (
        <TouchableOpacity
            style={[styles.reportCard, { backgroundColor: colors.card }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[styles.reportIcon, { backgroundColor: getStatusColor(report.status) + '15' }]}>
                <Ionicons name={getReasonIcon(report.reason)} size={20} color={getStatusColor(report.status)} />
            </View>
            <View style={styles.reportContent}>
                <View style={styles.reportHeader}>
                    <Text style={[styles.reportType, { color: colors.text }]}>
                        {report.targetType?.charAt(0).toUpperCase() + report.targetType?.slice(1)} Report
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(report.status) }]}>
                            {report.status?.toUpperCase()}
                        </Text>
                    </View>
                </View>
                <Text style={[styles.reportReason, { color: colors.textSecondary }]} numberOfLines={1}>
                    {report.reason?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                </Text>
                {report.description && (
                    <Text style={[styles.reportDesc, { color: colors.textTertiary }]} numberOfLines={2}>
                        {report.description}
                    </Text>
                )}
                <Text style={[styles.reportTime, { color: colors.textTertiary }]}>
                    {formatRelativeTime(report.createdAt)}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
        </TouchableOpacity>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ReportsListScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // =========================================================================
    // STATE
    // =========================================================================
    const [filter, setFilter] = useState<FilterType>('pending');

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: reportsData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminReports', filter],
        queryFn: () => reportService.getAll(1, 50, filter === 'all' ? undefined : filter),
    });

    const reports: Report[] = (reportsData?.data as any)?.reports || [];

    // Stats query
    const { data: statsData } = useQuery({
        queryKey: ['adminReportStats'],
        queryFn: () => reportService.getStats(),
    });

    const stats = statsData?.data as any;

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleReportPress = useCallback((report: Report) => {
        navigation.navigate('ReportDetails', { reportId: report._id });
    }, [navigation]);

    const renderReport = useCallback(({ item }: { item: Report }) => (
        <ReportCard
            report={item}
            colors={colors}
            onPress={() => handleReportPress(item)}
        />
    ), [colors, handleReportPress]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Reports</Text>
                {stats?.pending > 0 && (
                    <View style={[styles.pendingBadge, { backgroundColor: colors.error }]}>
                        <Text style={styles.pendingText}>{stats.pending}</Text>
                    </View>
                )}
            </View>

            {/* Stats Bar */}
            <View style={[styles.statsBar, { backgroundColor: colors.card }]}>
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#FF9500' }]}>{stats?.pending || 0}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pending</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#34C759' }]}>{stats?.resolved || 0}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Resolved</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: '#8E8E93' }]}>{stats?.dismissed || 0}</Text>
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Dismissed</Text>
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                {(['pending', 'resolved', 'dismissed', 'all'] as FilterType[]).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[
                            styles.filterChip,
                            { backgroundColor: filter === tab ? colors.primary : colors.card },
                        ]}
                        onPress={() => setFilter(tab)}
                    >
                        <Text style={[
                            styles.filterChipText,
                            { color: filter === tab ? '#fff' : colors.textSecondary },
                        ]}>
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Reports List */}
            <FlatList
                data={reports}
                keyExtractor={(item) => item._id}
                renderItem={renderReport}
                contentContainerStyle={[
                    styles.listContent,
                    reports.length === 0 && styles.emptyList,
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
                        icon="flag-outline"
                        title="No Reports"
                        description={`No ${filter === 'all' ? '' : filter} reports found.`}
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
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

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    pendingBadge: {
        minWidth: 24, height: 24, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8,
    },
    pendingText: { color: '#fff', fontSize: 12, fontWeight: '700' },

    statsBar: {
        flexDirection: 'row',
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { fontSize: 24, fontWeight: '700' },
    statLabel: { fontSize: 12, marginTop: 2 },
    statDivider: { width: 1, height: 40 },

    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
    },
    filterChipText: { fontSize: 13, fontWeight: '500' },

    listContent: { padding: 16 },
    emptyList: { flex: 1 },

    reportCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 16,
        gap: 12,
    },
    reportIcon: {
        width: 44, height: 44, borderRadius: 22,
        alignItems: 'center', justifyContent: 'center',
    },
    reportContent: { flex: 1 },
    reportHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    reportType: { fontSize: 15, fontWeight: '600' },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
    statusText: { fontSize: 10, fontWeight: '600' },
    reportReason: { fontSize: 13, marginBottom: 2 },
    reportDesc: { fontSize: 12, marginBottom: 4 },
    reportTime: { fontSize: 11 },
});

export default ReportsListScreen;
