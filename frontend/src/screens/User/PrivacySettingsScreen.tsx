import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';

import { ProfileStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { useAuthStore, useToast } from '../../store';
import { userService } from '../../services';
import { HeaderWithAction } from '../../components';
import { getErrorMessage } from '../../constants';
import {
    MIN_DISCOVERY_RADIUS_METERS,
    MAX_DISCOVERY_RADIUS_METERS,
} from '../../constants/config';

// ============================================================================
// TYPES
// ============================================================================
type PrivacySettingsScreenNavigationProp = NativeStackNavigationProp<
    ProfileStackParamList,
    'PrivacySettings'
>;

// ============================================================================
// COMPONENT
// ============================================================================
export const PrivacySettingsScreen: React.FC = () => {
    const navigation = useNavigation<PrivacySettingsScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const { user, updateUser } = useAuthStore();

    // =========================================================================
    // STATE
    // =========================================================================
    const [notificationsEnabled, setNotificationsEnabled] = useState(
        user?.settings?.notificationsEnabled ?? true
    );
    const [locationSharingEnabled, setLocationSharingEnabled] = useState(
        user?.settings?.locationSharingEnabled ?? true
    );
    const [discoveryRadiusMeters, setDiscoveryRadiusMeters] = useState(
        user?.settings?.discoveryRadiusMeters ?? 5000
    );

    const [isSaving, setIsSaving] = useState(false);

    // =========================================================================
    // DERIVED STATE
    // =========================================================================
    const hasChanges =
        notificationsEnabled !== (user?.settings?.notificationsEnabled ?? true) ||
        locationSharingEnabled !== (user?.settings?.locationSharingEnabled ?? true) ||
        discoveryRadiusMeters !== (user?.settings?.discoveryRadiusMeters ?? 5000);

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const formatRadius = (meters: number): string => {
        if (meters >= 1000) {
            return `${(meters / 1000).toFixed(meters % 1000 === 0 ? 0 : 1)}km`;
        }
        return `${meters}m`;
    };

    const handleSave = useCallback(async () => {
        setIsSaving(true);

        try {
            const response = await userService.updateSettings({
                notificationsEnabled,
                locationSharingEnabled,
                discoveryRadiusMeters,
            });

            if (response.data?.settings) {
                updateUser({ settings: response.data.settings });
                toast.success('Settings saved');
                navigation.goBack();
            }
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { status?: number; data?: { message?: string } };
                code?: string;
            };
            toast.error(
                getErrorMessage(
                    axiosError?.response?.status,
                    axiosError?.response?.data?.message,
                    axiosError?.code
                )
            );
        } finally {
            setIsSaving(false);
        }
    }, [
        notificationsEnabled,
        locationSharingEnabled,
        discoveryRadiusMeters,
        updateUser,
        navigation,
        toast,
    ]);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <HeaderWithAction
                title="Privacy & Location"
                actionText="Save"
                loadingText="..."
                onAction={handleSave}
                onClose={() => navigation.goBack()}
                isLoading={isSaving}
                isDisabled={!hasChanges}
            />

            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 20 },
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* NOTIFICATIONS SECTION */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                        Notifications
                    </Text>
                    <View
                        style={[
                            styles.sectionContent,
                            { backgroundColor: colors.surface, borderRadius: radius.lg },
                        ]}
                    >
                        <View style={styles.settingRow}>
                            <View style={styles.settingInfo}>
                                <View style={[styles.iconContainer, { backgroundColor: colors.background }]}>
                                    <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                                </View>
                                <View style={styles.settingText}>
                                    <Text style={[styles.settingLabel, { color: colors.text }]}>
                                        Push Notifications
                                    </Text>
                                    <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                                        Receive alerts for new activity
                                    </Text>
                                </View>
                            </View>
                            <Switch
                                value={notificationsEnabled}
                                onValueChange={setNotificationsEnabled}
                                trackColor={{ false: colors.border, true: colors.primary }}
                                thumbColor={colors.background}
                            />
                        </View>
                    </View>
                </View>

                {/* LOCATION SECTION */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                        Location
                    </Text>
                    <View
                        style={[
                            styles.sectionContent,
                            { backgroundColor: colors.surface, borderRadius: radius.lg },
                        ]}
                    >
                        {/* Location Sharing Toggle */}
                        <View style={[styles.settingRow, { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                            <View style={styles.settingInfo}>
                                <View style={[styles.iconContainer, { backgroundColor: colors.background }]}>
                                    <Ionicons name="location-outline" size={20} color={colors.success} />
                                </View>
                                <View style={styles.settingText}>
                                    <Text style={[styles.settingLabel, { color: colors.text }]}>
                                        Share My Location
                                    </Text>
                                    <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                                        Let others discover you nearby
                                    </Text>
                                </View>
                            </View>
                            <Switch
                                value={locationSharingEnabled}
                                onValueChange={setLocationSharingEnabled}
                                trackColor={{ false: colors.border, true: colors.primary }}
                                thumbColor={colors.background}
                            />
                        </View>

                        {/* Discovery Radius Slider */}
                        <View style={styles.sliderSection}>
                            <View style={styles.sliderHeader}>
                                <View style={styles.settingInfo}>
                                    <View style={[styles.iconContainer, { backgroundColor: colors.background }]}>
                                        <Ionicons name="radio-outline" size={20} color={colors.warning} />
                                    </View>
                                    <View style={styles.settingText}>
                                        <Text style={[styles.settingLabel, { color: colors.text }]}>
                                            Discovery Radius
                                        </Text>
                                        <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>
                                            Max distance to find nearby content
                                        </Text>
                                    </View>
                                </View>
                                <Text style={[styles.radiusValue, { color: colors.primary }]}>
                                    {formatRadius(discoveryRadiusMeters)}
                                </Text>
                            </View>

                            <View style={styles.sliderContainer}>
                                <Text style={[styles.sliderLabel, { color: colors.textTertiary }]}>
                                    {formatRadius(MIN_DISCOVERY_RADIUS_METERS)}
                                </Text>
                                <Slider
                                    style={styles.slider}
                                    minimumValue={MIN_DISCOVERY_RADIUS_METERS}
                                    maximumValue={MAX_DISCOVERY_RADIUS_METERS}
                                    step={500}
                                    value={discoveryRadiusMeters}
                                    onValueChange={setDiscoveryRadiusMeters}
                                    minimumTrackTintColor={colors.primary}
                                    maximumTrackTintColor={colors.border}
                                    thumbTintColor={colors.primary}
                                    disabled={!locationSharingEnabled}
                                />
                                <Text style={[styles.sliderLabel, { color: colors.textTertiary }]}>
                                    {formatRadius(MAX_DISCOVERY_RADIUS_METERS)}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* INFO CARDS */}
                {locationSharingEnabled ? (
                    <View style={[styles.infoCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                        <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
                        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                            Your exact location is never shared publicly. Only approximate distance is shown to other users.
                        </Text>
                    </View>
                ) : (
                    <View style={[styles.infoCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                        <Ionicons name="cloudy-outline" size={20} color={colors.warning} />
                        <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                            Location sharing is off. Weather will still work using your device's GPS, but your location won't be shared with others.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },

    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },

    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    sectionContent: {
        overflow: 'hidden',
    },

    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    settingText: {
        flex: 1,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: 13,
    },

    sliderSection: {
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    sliderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    radiusValue: {
        fontSize: 16,
        fontWeight: '700',
    },
    sliderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    slider: {
        flex: 1,
        marginHorizontal: 8,
    },
    sliderLabel: {
        fontSize: 11,
        width: 40,
        textAlign: 'center',
    },

    infoCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: 16,
        gap: 12,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
});

export default PrivacySettingsScreen;
