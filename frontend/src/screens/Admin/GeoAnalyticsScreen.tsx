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
import { adminService, GeoAnalytics } from '../../services/adminService';
import { LoadingSpinner } from '../../components';

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const GeoAnalyticsScreen: React.FC = () => {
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
        queryKey: ['adminGeoAnalytics'],
        queryFn: () => adminService.getGeoAnalytics(),
    });

    const analytics: GeoAnalytics | undefined = analyticsData?.data as GeoAnalytics | undefined;

    const getCountryFlag = (country: string) => {
        // Simple emoji flags for common countries
        const flags: Record<string, string> = {
            'United States': '🇺🇸',
            'USA': '🇺🇸',
            'Nepal': '🇳🇵',
            'India': '🇮🇳',
            'United Kingdom': '🇬🇧',
            'UK': '🇬🇧',
            'Canada': '🇨🇦',
            'Australia': '🇦🇺',
            'Germany': '🇩🇪',
            'France': '🇫🇷',
            'Japan': '🇯🇵',
            'China': '🇨🇳',
        };
        return flags[country] || '🌍';
    };

    const colors_list = ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5856D6', '#00C7BE', '#FF2D55'];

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

    const totalByCity = analytics?.byCity?.reduce((sum, c) => sum + c.count, 0) || 0;
    const totalByCountry = analytics?.byCountry?.reduce((sum, c) => sum + c.count, 0) || 0;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Geographic Analytics</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Summary Card */}
                <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
                    <View style={styles.summaryItem}>
                        <Ionicons name="globe" size={28} color="#007AFF" />
                        <Text style={[styles.summaryValue, { color: colors.text }]}>
                            {analytics?.byCountry?.length || 0}
                        </Text>
                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Countries</Text>
                    </View>
                    <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.summaryItem}>
                        <Ionicons name="location" size={28} color="#FF9500" />
                        <Text style={[styles.summaryValue, { color: colors.text }]}>
                            {analytics?.byCity?.length || 0}
                        </Text>
                        <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Cities</Text>
                    </View>
                </View>

                {/* By Country */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>By Country</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.byCountry && analytics.byCountry.length > 0 ? (
                        analytics.byCountry.slice(0, 10).map((item, index) => (
                            <View key={item.country} style={styles.locationRow}>
                                <Text style={styles.flag}>{getCountryFlag(item.country)}</Text>
                                <View style={styles.locationInfo}>
                                    <Text style={[styles.locationName, { color: colors.text }]}>
                                        {item.country}
                                    </Text>
                                    <View style={styles.progressBar}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                {
                                                    backgroundColor: colors_list[index % colors_list.length],
                                                    width: `${totalByCountry > 0 ? (item.count / totalByCountry) * 100 : 0}%`,
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                                <Text style={[styles.locationCount, { color: colors.text }]}>
                                    {item.count}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text style={[styles.noData, { color: colors.textSecondary }]}>No country data available</Text>
                    )}
                </View>

                {/* By City */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Top Cities</Text>
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    {analytics?.byCity && analytics.byCity.length > 0 ? (
                        analytics.byCity.slice(0, 10).map((item, index) => (
                            <View key={item.city} style={styles.locationRow}>
                                <View style={[styles.cityIcon, { backgroundColor: colors_list[index % colors_list.length] + '20' }]}>
                                    <Ionicons name="business" size={16} color={colors_list[index % colors_list.length]} />
                                </View>
                                <View style={styles.locationInfo}>
                                    <Text style={[styles.locationName, { color: colors.text }]}>
                                        {item.city}
                                    </Text>
                                    <View style={styles.progressBar}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                {
                                                    backgroundColor: colors_list[index % colors_list.length],
                                                    width: `${totalByCity > 0 ? (item.count / totalByCity) * 100 : 0}%`,
                                                },
                                            ]}
                                        />
                                    </View>
                                </View>
                                <Text style={[styles.locationCount, { color: colors.text }]}>
                                    {item.count}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text style={[styles.noData, { color: colors.textSecondary }]}>No city data available</Text>
                    )}
                </View>

                {/* Info Note */}
                <View style={[styles.infoNote, { backgroundColor: colors.primary + '10' }]}>
                    <Ionicons name="information-circle" size={18} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                        Geographic data is based on post locations and user registrations.
                    </Text>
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

    summaryCard: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginTop: 20,
        padding: 24,
        borderRadius: 16,
    },
    summaryItem: {
        flex: 1,
        alignItems: 'center',
    },
    summaryDivider: {
        width: 1,
        height: 60,
    },
    summaryValue: { fontSize: 28, fontWeight: '700', marginVertical: 8 },
    summaryLabel: { fontSize: 13 },

    card: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
    },

    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 12,
    },
    flag: {
        fontSize: 24,
        width: 32,
        textAlign: 'center',
    },
    cityIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    locationInfo: { flex: 1 },
    locationName: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
    progressBar: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    locationCount: {
        fontSize: 15,
        fontWeight: '600',
        minWidth: 40,
        textAlign: 'right',
    },

    noData: {
        textAlign: 'center',
        paddingVertical: 20,
    },

    infoNote: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginTop: 24,
        padding: 14,
        borderRadius: 12,
        gap: 10,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
});

export default GeoAnalyticsScreen;
