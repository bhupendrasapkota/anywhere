import React, { useCallback } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { adminService, ActivityLog } from '../../services/adminService';
import { LoadingSpinner, EmptyState } from '../../components';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// ACTIVITY ITEM COMPONENT
// ============================================================================
interface ActivityItemProps {
    log: ActivityLog;
    colors: any;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ log, colors }) => {
    const getActionIcon = (action: string): keyof typeof Ionicons.glyphMap => {
        if (action.includes('suspend')) return 'pause-circle';
        if (action.includes('ban')) return 'ban';
        if (action.includes('delete')) return 'trash';
        if (action.includes('role')) return 'shield';
        if (action.includes('login')) return 'log-in';
        if (action.includes('logout')) return 'log-out';
        if (action.includes('create')) return 'add-circle';
        if (action.includes('update')) return 'create';
        return 'ellipse';
    };

    const getActionColor = (action: string) => {
        if (action.includes('ban') || action.includes('delete')) return '#FF3B30';
        if (action.includes('suspend')) return '#FF9500';
        if (action.includes('create')) return '#34C759';
        return '#007AFF';
    };

    return (
        <View style={[styles.activityItem, { backgroundColor: colors.card }]}>
            <View style={[styles.activityIcon, { backgroundColor: getActionColor(log.action) + '15' }]}>
                <Ionicons name={getActionIcon(log.action)} size={18} color={getActionColor(log.action)} />
            </View>
            <View style={styles.activityContent}>
                <Text style={[styles.activityAction, { color: colors.text }]}>
                    {log.action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                </Text>
                {log.targetType && (
                    <Text style={[styles.activityTarget, { color: colors.textSecondary }]}>
                        {log.targetType}: {log.targetId?.slice(-8)}
                    </Text>
                )}
                <Text style={[styles.activityTime, { color: colors.textTertiary }]}>
                    {formatRelativeTime(log.createdAt)}
                </Text>
            </View>
            {log.ipAddress && (
                <View style={styles.activityMeta}>
                    <Ionicons name="globe-outline" size={12} color={colors.textTertiary} />
                    <Text style={[styles.ipText, { color: colors.textTertiary }]}>
                        {log.ipAddress.slice(0, 12)}...
                    </Text>
                </View>
            )}
        </View>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ActivityLogsScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: logsData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminActivityLogs'],
        queryFn: () => adminService.getActivityLogs(1, 50),
    });

    const logs: ActivityLog[] = (logsData?.data as any)?.logs || [];

    const renderLog = useCallback(({ item }: { item: ActivityLog }) => (
        <ActivityItem log={item} colors={colors} />
    ), [colors]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Activity Logs</Text>
                <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.countText, { color: colors.primary }]}>{logs.length}</Text>
                </View>
            </View>

            {/* Logs List */}
            <FlatList
                data={logs}
                keyExtractor={(item) => item._id}
                renderItem={renderLog}
                contentContainerStyle={[
                    styles.listContent,
                    logs.length === 0 && styles.emptyList,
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
                        icon="time-outline"
                        title="No Activity Logs"
                        description="Admin activity will appear here."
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
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    countText: { fontSize: 13, fontWeight: '600' },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },

    // Activity Item
    activityItem: {
        flexDirection: 'row',
        padding: 14,
        borderRadius: 14,
        gap: 12,
        alignItems: 'center',
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activityContent: {
        flex: 1,
    },
    activityAction: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    activityTarget: {
        fontSize: 12,
        marginBottom: 2,
    },
    activityTime: {
        fontSize: 11,
    },
    activityMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ipText: {
        fontSize: 10,
    },
});

export default ActivityLogsScreen;
