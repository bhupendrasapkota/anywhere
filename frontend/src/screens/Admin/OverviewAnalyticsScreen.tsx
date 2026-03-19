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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { AdminStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { adminService, AnalyticsOverview } from '../../services/adminService';
import { LoadingSpinner } from '../../components';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<AdminStackParamList, 'OverviewAnalytics'>;
const { width } = Dimensions.get('window');

// Default analytics structure matching backend response
const DEFAULT_OVERVIEW: AnalyticsOverview = {
    users: { total: 0, activeToday: 0, newThisWeek: 0, newThisMonth: 0 },
    posts: { total: 0, active: 0 },
    events: { total: 0, ticketsSold: 0, revenue: 0 },
    timestamp: new Date().toISOString(),
};

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================
interface StatCardProps {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: string | number;
    subValue?: string;
    color: string;
    colors: any;
    onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, subValue, color, colors, onPress }) => (
    <TouchableOpacity
        style={[styles.statCard, { backgroundColor: colors.card }]}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={onPress ? 0.7 : 1}
    >
        <View style={[styles.statIconBg, { backgroundColor: color + '15' }]}>
            <Ionicons name={icon} size={24} color={color} />
        </View>
        <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
        {subValue && <Text style={[styles.statSub, { color }]}>{subValue}</Text>}
        {onPress && (
            <View style={styles.chevron}>
                <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </View>
        )}
    </TouchableOpacity>
);

// ============================================================================
// ANALYTICS LINK COMPONENT
// ============================================================================
interface AnalyticsLinkProps {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    description: string;
    color: string;
    colors: any;
    onPress: () => void;
}

const AnalyticsLink: React.FC<AnalyticsLinkProps> = ({ icon, label, description, color, colors, onPress }) => (
    <TouchableOpacity
        style={[styles.linkCard, { backgroundColor: colors.card }]}
        onPress={onPress}
        activeOpacity={0.7}
    >
        <View style={[styles.linkIcon, { backgroundColor: color + '15' }]}>
            <Ionicons name={icon} size={22} color={color} />
        </View>
        <View style={styles.linkContent}>
            <Text style={[styles.linkLabel, { color: colors.text }]}>{label}</Text>
            <Text style={[styles.linkDesc, { color: colors.textSecondary }]}>{description}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </TouchableOpacity>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const OverviewAnalyticsScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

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

    const overview: AnalyticsOverview = (overviewData?.data as AnalyticsOverview) || DEFAULT_OVERVIEW;

    // =========================================================================
    // FORMATTING
    // =========================================================================
    const formatNumber = (num: number | undefined) => {
        const safeNum = num ?? 0;
        if (safeNum >= 1000000) return `${(safeNum / 1000000).toFixed(1)}M`;
        if (safeNum >= 1000) return `${(safeNum / 1000).toFixed(1)}K`;
        return safeNum.toString();
    };

    const formatCurrency = (amount: number | undefined) => {
        const safeAmount = amount ?? 0;
        return `$${safeAmount.toLocaleString()}`;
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Overview Stats */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Platform Overview</Text>
                <View style={styles.statsGrid}>
                    <StatCard
                        icon="people"
                        label="Total Users"
                        value={formatNumber(overview.users?.total)}
                        subValue={`+${overview.users?.newThisWeek ?? 0} this week`}
                        color="#007AFF"
                        colors={colors}
                        onPress={() => navigation.navigate('UserAnalytics')}
                    />
                    <StatCard
                        icon="document-text"
                        label="Total Posts"
                        value={formatNumber(overview.posts?.total)}
                        subValue={`${overview.posts?.active ?? 0} active`}
                        color="#34C759"
                        colors={colors}
                        onPress={() => navigation.navigate('PostAnalytics')}
                    />
                    <StatCard
                        icon="calendar"
                        label="Events"
                        value={formatNumber(overview.events?.total)}
                        subValue={`${overview.events?.ticketsSold ?? 0} tickets`}
                        color="#FF9500"
                        colors={colors}
                    />
                    <StatCard
                        icon="cash"
                        label="Revenue"
                        value={formatCurrency(overview.events?.revenue)}
                        color="#AF52DE"
                        colors={colors}
                        onPress={() => navigation.navigate('RevenueAnalytics')}
                    />
                </View>

                {/* Active Users */}
                <View style={[styles.activeCard, { backgroundColor: colors.card }]}>
                    <View style={[styles.activeDot, { backgroundColor: '#34C759' }]} />
                    <View style={styles.activeContent}>
                        <Text style={[styles.activeValue, { color: colors.text }]}>
                            {formatNumber(overview.users?.activeToday)}
                        </Text>
                        <Text style={[styles.activeLabel, { color: colors.textSecondary }]}>
                            Active Users Today
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={[styles.activeBtn, { backgroundColor: '#34C759' + '20' }]}
                        onPress={() => navigation.navigate('ActiveSessions')}
                    >
                        <Text style={{ color: '#34C759', fontWeight: '600' }}>View Sessions</Text>
                    </TouchableOpacity>
                </View>

                {/* Detailed Analytics Links */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Detailed Analytics</Text>
                <View style={styles.linksContainer}>
                    <AnalyticsLink
                        icon="people"
                        label="User Analytics"
                        description="Registration trends, roles, statuses"
                        color="#007AFF"
                        colors={colors}
                        onPress={() => navigation.navigate('UserAnalytics')}
                    />
                    <AnalyticsLink
                        icon="document-text"
                        label="Post Analytics"
                        description="Post types, creation trends"
                        color="#34C759"
                        colors={colors}
                        onPress={() => navigation.navigate('PostAnalytics')}
                    />
                    <AnalyticsLink
                        icon="cash"
                        label="Revenue Analytics"
                        description="Sales, payment gateways"
                        color="#AF52DE"
                        colors={colors}
                        onPress={() => navigation.navigate('RevenueAnalytics')}
                    />
                    <AnalyticsLink
                        icon="globe"
                        label="Geographic Analytics"
                        description="Users and posts by location"
                        color="#FF9500"
                        colors={colors}
                        onPress={() => navigation.navigate('GeoAnalytics')}
                    />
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
        fontSize: 17,
        fontWeight: '600',
        marginHorizontal: 20,
        marginTop: 24,
        marginBottom: 12,
    },

    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 14,
        gap: 12,
    },
    statCard: {
        width: (width - 40) / 2,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        position: 'relative',
    },
    statIconBg: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    statValue: { fontSize: 22, fontWeight: '700', marginBottom: 2 },
    statLabel: { fontSize: 13 },
    statSub: { fontSize: 11, marginTop: 4 },
    chevron: { position: 'absolute', top: 12, right: 12 },

    activeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
        gap: 12,
    },
    activeDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    activeContent: { flex: 1 },
    activeValue: { fontSize: 20, fontWeight: '700' },
    activeLabel: { fontSize: 13 },
    activeBtn: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
    },

    linksContainer: {
        paddingHorizontal: 20,
        gap: 10,
    },
    linkCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 14,
        gap: 14,
    },
    linkIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    linkContent: { flex: 1 },
    linkLabel: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
    linkDesc: { fontSize: 13 },
});

export default OverviewAnalyticsScreen;
