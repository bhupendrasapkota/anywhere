import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileStackParamList, User } from '../../types';
import { useTheme } from '../../theme';
import { useAuthStore, useToast } from '../../store';
import { authService, locationService } from '../../services';
import { useLocation } from '../../hooks';
import { Avatar, ConfirmationModal, AppHeader } from '../../components';
import { getErrorMessage, APP_NAME, APP_VERSION } from '../../constants';

// ============================================================================
// TYPES
// ============================================================================
type ProfileScreenNavigationProp =
    NativeStackNavigationProp<ProfileStackParamList, 'MyProfile'>;

interface MenuItem {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    screen?: keyof ProfileStackParamList;
    action?: () => void;
    color?: string;
    showChevron?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================
export const ProfileScreen: React.FC = () => {
    const navigation = useNavigation<ProfileScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const { user, logout, updateUser, isAuthenticated } = useAuthStore();
    const { locationName } = useLocation();

    const [isRefreshing, setIsRefreshing] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // =========================================================================
    // FETCH USER
    // =========================================================================
    const fetchUserData = useCallback(async (): Promise<string | null> => {
        if (!user || !isAuthenticated) return null;

        try {
            const response = await authService.me();
            if (response.data?.user) {
                updateUser(response.data.user as Partial<User>);
            }
            return null;
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { status?: number; data?: { message?: string } };
                code?: string;
            };

            return getErrorMessage(
                axiosError?.response?.status,
                axiosError?.response?.data?.message,
                axiosError?.code
            );
        }
    }, [user, isAuthenticated, updateUser]);

    useFocusEffect(
        useCallback(() => {
            fetchUserData();
        }, [fetchUserData])
    );

    const handleRefresh = async () => {
        if (!isAuthenticated) return;

        setIsRefreshing(true);
        const errorMessage = await fetchUserData();

        if (errorMessage) {
            toast.error(errorMessage);
        }

        setIsRefreshing(false);
    };

    // =========================================================================
    // LOGOUT
    // =========================================================================
    const handleLogout = () => setShowLogoutModal(true);

    const performLogout = async () => {
        setIsLoggingOut(true);

        try {
            await authService.logout();
            toast.success('Logged out successfully');
        } catch {
            toast.error('Logout failed. Please try again.');
        } finally {
            logout();
            setIsLoggingOut(false);
            setShowLogoutModal(false);
        }
    };

    const handleNavigate = (screen: keyof ProfileStackParamList) => {
        (navigation.navigate as any)(screen);
    };

    // =========================================================================
    // MENU CONFIG (MEMOIZED)
    // =========================================================================
    const menuSections: { title: string; items: MenuItem[] }[] = useMemo(
        () => [
            {
                title: 'My Activity',
                items: [
                    { icon: 'grid-outline', label: 'My Posts', screen: 'MyPosts', showChevron: true },
                    { icon: 'ticket-outline', label: 'My Tickets', screen: 'MyTickets', showChevron: true },
                    { icon: 'location-outline', label: 'My Check-Ins', screen: 'MyCheckIns', showChevron: true },
                    { icon: 'heart-outline', label: 'My Interests', screen: 'MyInterests', showChevron: true },
                ],
            },
            {
                title: 'Preferences',
                items: [
                    { icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile', showChevron: true },
                    { icon: 'settings-outline', label: 'Settings', screen: 'Settings', showChevron: true },
                ],
            },
        ],
        []
    );

    // =========================================================================
    // HELPERS
    // =========================================================================
    const formatMemberSince = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    const getReputationLevel = (score: number): { label: string; color: string } => {
        if (score >= 1000) return { label: 'Legend', color: '#FFD700' };
        if (score >= 500) return { label: 'Expert', color: '#9b59b6' };
        if (score >= 200) return { label: 'Pro', color: '#3498db' };
        if (score >= 50) return { label: 'Active', color: '#27ae60' };
        return { label: 'Newbie', color: colors.textSecondary };
    };

    const reputationLevel = getReputationLevel(user?.stats?.reputationScore ?? 0);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <AppHeader />
            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 20 },
                ]}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
            >
                {/* HEADER */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Avatar
                            source={user?.profile?.avatar?.url}
                            name={user?.profile?.displayName || user?.username || 'User'}
                            size="2xl"
                        />
                        <TouchableOpacity
                            style={[styles.editAvatarButton, { backgroundColor: colors.primary }]}
                            onPress={() => handleNavigate('EditProfile')}
                        >
                            <Ionicons name="camera" size={16} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Name with verified badge */}
                    <View style={styles.nameRow}>
                        <Text style={[styles.displayName, { color: colors.text }]}>
                            {user?.profile?.displayName || 'User'}
                        </Text>
                        {user?.emailVerified && (
                            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                        )}
                    </View>

                    {/* Username */}
                    <Text style={[styles.username, { color: colors.textSecondary }]}>
                        @{user?.username || 'username'}
                    </Text>

                    {/* Info Row: Location + Reputation */}
                    <View style={styles.infoRow}>
                        {/* Location (if enabled) */}
                        {user?.settings?.locationSharingEnabled && (
                            <TouchableOpacity
                                style={[styles.infoBadge, { backgroundColor: colors.surface }]}
                                onPress={() => locationService.updateAndSync()}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="location" size={13} color={colors.success} />
                                <Text style={[styles.infoBadgeText, { color: colors.textSecondary }]}>
                                    {locationName || 'Locating...'}
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Reputation */}
                        <View style={[styles.infoBadge, { backgroundColor: colors.surface }]}>
                            <Ionicons name="star" size={13} color={reputationLevel.color} />
                            <Text style={[styles.infoBadgeText, { color: colors.text }]}>
                                {user?.stats?.reputationScore ?? 0}
                            </Text>
                            <Text style={[styles.infoBadgeLabel, { color: reputationLevel.color }]}>
                                {reputationLevel.label}
                            </Text>
                        </View>

                        {/* Member Since */}
                        <View style={[styles.infoBadge, { backgroundColor: colors.surface }]}>
                            <Ionicons name="calendar-outline" size={13} color={colors.textTertiary} />
                            <Text style={[styles.infoBadgeText, { color: colors.textTertiary }]}>
                                {formatMemberSince(user?.createdAt)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* BIO CARD */}
                {!!user?.profile?.bio && (
                    <View style={[styles.bioCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                        <Text style={[styles.bioText, { color: colors.text }]}>
                            {user.profile.bio}
                        </Text>
                    </View>
                )}

                {/* STATS GRID */}
                <View style={[styles.statsGrid, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                    <View style={styles.statsRow}>
                        <View style={styles.statGridItem}>
                            <Text style={[styles.statValue, { color: colors.primary }]}>
                                {user?.stats?.postsCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                                Posts
                            </Text>
                        </View>
                        <View style={[styles.statGridDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.statGridItem}>
                            <Text style={[styles.statValue, { color: colors.primary }]}>
                                {user?.stats?.eventsCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                                Events
                            </Text>
                        </View>
                    </View>
                    <View style={[styles.statsRowDivider, { backgroundColor: colors.border }]} />
                    <View style={styles.statsRow}>
                        <View style={styles.statGridItem}>
                            <Text style={[styles.statValue, { color: colors.primary }]}>
                                {user?.stats?.checkInsCount ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                                Check-ins
                            </Text>
                        </View>
                        <View style={[styles.statGridDivider, { backgroundColor: colors.border }]} />
                        <View style={styles.statGridItem}>
                            <Text style={[styles.statValue, { color: colors.primary }]}>
                                {user?.stats?.reputationScore ?? 0}
                            </Text>
                            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                                Reputation
                            </Text>
                        </View>
                    </View>
                </View>

                {/* MENU */}
                {menuSections.map((section, sIndex) => (
                    <View key={sIndex} style={styles.menuSection}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                            {section.title}
                        </Text>

                        <View style={[styles.menuCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
                            {section.items.map((item, iIndex) => (
                                <TouchableOpacity
                                    key={iIndex}
                                    activeOpacity={0.7}
                                    style={[
                                        styles.menuItem,
                                        iIndex < section.items.length - 1 && {
                                            borderBottomWidth: 1,
                                            borderBottomColor: colors.border,
                                        },
                                    ]}
                                    onPress={() =>
                                        item.screen
                                            ? handleNavigate(item.screen)
                                            : item.action?.()
                                    }
                                >
                                    <View style={styles.menuItemLeft}>
                                        <Ionicons
                                            name={item.icon}
                                            size={22}
                                            color={item.color || colors.text}
                                        />
                                        <Text style={[styles.menuItemLabel, { color: item.color || colors.text }]}>
                                            {item.label}
                                        </Text>
                                    </View>

                                    {item.showChevron && (
                                        <Ionicons
                                            name="chevron-forward"
                                            size={20}
                                            color={colors.textTertiary}
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}

                {/* LOGOUT */}
                <TouchableOpacity
                    style={[
                        styles.logoutButton,
                        { backgroundColor: colors.errorLight, borderRadius: radius.lg },
                    ]}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={22} color={colors.error} />
                    <Text style={[styles.logoutText, { color: colors.error }]}>Log Out</Text>
                </TouchableOpacity>

                <Text style={[styles.version, { color: colors.textTertiary }]}>
                    {APP_NAME} v{APP_VERSION}
                </Text>
            </ScrollView>

            <ConfirmationModal
                visible={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={performLogout}
                title="Log Out"
                message="Are you sure you want to log out? You'll need to sign in again to access your account."
                confirmText="Log Out"
                cancelText="Cancel"
                type="danger"
                icon="log-out-outline"
                loading={isLoggingOut}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: 20 },

    header: { alignItems: 'center', marginBottom: 20 },

    avatarContainer: { position: 'relative', marginBottom: 12 },

    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },

    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 2,
    },
    displayName: { fontSize: 22, fontWeight: '700' },
    username: { fontSize: 14, marginBottom: 12 },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'center',
    },
    infoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
    },
    infoBadgeText: { fontSize: 12, fontWeight: '500' },
    infoBadgeLabel: { fontSize: 11, fontWeight: '600' },

    bioCard: {
        padding: 16,
        marginBottom: 20,
    },
    bioText: {
        fontSize: 14,
        lineHeight: 22,
        textAlign: 'center',
    },

    statsGrid: {
        marginBottom: 24,
        overflow: 'hidden',
    },
    statsRow: {
        flexDirection: 'row',
    },
    statsRowDivider: {
        height: 1,
    },
    statGridItem: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 16,
    },
    statGridDivider: {
        width: 1,
    },
    statValue: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
    statLabel: { fontSize: 13 },

    menuSection: { marginBottom: 24 },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 8,
        marginLeft: 4,
    },

    menuCard: { overflow: 'hidden' },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },

    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    menuItemLabel: { fontSize: 16 },

    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 8,
        marginBottom: 16,
    },

    logoutText: { fontSize: 16, fontWeight: '600' },
    version: { fontSize: 12, textAlign: 'center', marginBottom: 8 },
});

export default ProfileScreen;
