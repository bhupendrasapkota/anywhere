import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { useUIStore } from '../../store';
import { HeaderWithAction } from '../../components';

// ============================================================================
// TYPES
// ============================================================================
type SettingsScreenNavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'Settings'>;

interface MenuItem {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    screen?: keyof ProfileStackParamList;
    toggle?: boolean;
    toggleValue?: boolean;
    onToggle?: (value: boolean) => void;
    color?: string;
    showChevron?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================
export const SettingsScreen: React.FC = () => {
    const navigation = useNavigation<SettingsScreenNavigationProp>();
    const { colors, radius, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const setTheme = useUIStore((state) => state.setTheme);

    // =========================================================================
    // MENU CONFIGURATION
    // =========================================================================
    const menuSections: { title: string; items: MenuItem[] }[] = useMemo(
        () => [
            {
                title: 'Preferences',
                items: [
                    { icon: 'location-outline', label: 'Privacy & Location', screen: 'PrivacySettings', showChevron: true },
                    {
                        icon: isDark ? 'moon' : 'sunny-outline',
                        label: 'Dark Mode',
                        toggle: true,
                        toggleValue: isDark,
                        onToggle: (value: boolean) => setTheme(value ? 'dark' : 'light'),
                    },
                ],
            },
            {
                title: 'Security',
                items: [
                    { icon: 'lock-closed-outline', label: 'Change Password', screen: 'ChangePassword', showChevron: true },
                    { icon: 'ban-outline', label: 'Blocked Users', screen: 'BlockedUsers', showChevron: true },
                ],
            },
            {
                title: 'Danger Zone',
                items: [
                    {
                        icon: 'trash-outline',
                        label: 'Delete Account',
                        screen: 'DeleteAccount',
                        color: colors.error,
                        showChevron: true,
                    },
                ],
            },
        ],
        [isDark, colors.error, setTheme]
    );

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleNavigate = (screen: keyof ProfileStackParamList) => {
        navigation.navigate(screen as never);
    };

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <HeaderWithAction
                title="Settings"
                closeIcon="back"
                onClose={() => navigation.goBack()}
                showAction={false}
            />

            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: insets.bottom + 20 },
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* Menu Sections */}
                {menuSections.map((section, sectionIndex) => (
                    <View key={sectionIndex} style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                            {section.title}
                        </Text>
                        <View
                            style={[
                                styles.sectionContent,
                                { backgroundColor: colors.surface, borderRadius: radius.lg },
                            ]}
                        >
                            {section.items.map((item, itemIndex) => (
                                <TouchableOpacity
                                    key={itemIndex}
                                    style={[
                                        styles.menuItem,
                                        itemIndex < section.items.length - 1 && {
                                            borderBottomWidth: 1,
                                            borderBottomColor: colors.border,
                                        },
                                    ]}
                                    onPress={() => item.screen && handleNavigate(item.screen)}
                                    disabled={item.toggle}
                                    activeOpacity={0.7}
                                >
                                    <View style={styles.menuItemLeft}>
                                        <View
                                            style={[
                                                styles.iconContainer,
                                                { backgroundColor: colors.background },
                                            ]}
                                        >
                                            <Ionicons
                                                name={item.icon}
                                                size={20}
                                                color={item.color || colors.text}
                                            />
                                        </View>
                                        <Text
                                            style={[
                                                styles.menuItemLabel,
                                                { color: item.color || colors.text },
                                            ]}
                                        >
                                            {item.label}
                                        </Text>
                                    </View>
                                    {item.toggle ? (
                                        <Switch
                                            value={item.toggleValue}
                                            onValueChange={item.onToggle}
                                            trackColor={{
                                                false: colors.border,
                                                true: colors.primary,
                                            }}
                                            thumbColor={colors.background}
                                        />
                                    ) : item.showChevron ? (
                                        <Ionicons
                                            name="chevron-forward"
                                            size={20}
                                            color={colors.textTertiary}
                                        />
                                    ) : null}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}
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

    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuItemLabel: {
        fontSize: 16,
        fontWeight: '500',
    },
});

export default SettingsScreen;
