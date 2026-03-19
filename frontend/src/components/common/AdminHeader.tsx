import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme, SPACING, RADIUS, TYPOGRAPHY } from '../../theme';
import { useAuthStore } from '../../store';

// ============================================================================
// ADMIN HEADER COMPONENT
// ============================================================================

interface AdminHeaderProps {
    title?: string;
    showBack?: boolean;
    rightAction?: {
        icon: keyof typeof Ionicons.glyphMap;
        onPress: () => void;
    };
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
    title = 'Admin Panel',
    showBack = false,
    rightAction,
}) => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const { user } = useAuthStore();

    return (
        <View style={[styles.container, { paddingTop: insets.top + SPACING.sm, backgroundColor: colors.card }]}>
            {/* Left: Back or Logo */}
            <View style={styles.leftSection}>
                {showBack ? (
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.logoContainer}>
                        <Image source={require('../../../assets/icon.png')} style={styles.logo} />
                    </View>
                )}
            </View>

            {/* Center: Title */}
            <View style={styles.centerSection}>
                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                {!showBack && (
                    <View style={[styles.adminBadge, { backgroundColor: colors.primary + '15' }]}>
                        <Text style={[styles.adminBadgeText, { color: colors.primary }]}>ADMIN</Text>
                    </View>
                )}
            </View>

            {/* Right: Action or Avatar */}
            <View style={styles.rightSection}>
                {rightAction ? (
                    <TouchableOpacity onPress={rightAction.onPress} style={styles.actionBtn}>
                        <Ionicons name={rightAction.icon} size={22} color={colors.text} />
                    </TouchableOpacity>
                ) : (
                    <View style={[styles.avatar, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.avatarText, { color: colors.primary }]}>
                            {user?.username?.[0]?.toUpperCase() || 'A'}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.base,
        paddingBottom: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    leftSection: {
        width: 44,
        alignItems: 'flex-start',
    },
    centerSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SPACING.sm,
    },
    rightSection: {
        width: 44,
        alignItems: 'flex-end',
    },
    backBtn: {
        padding: 4,
    },
    logoContainer: {
        width: 32,
        height: 32,
    },
    logo: {
        width: 32,
        height: 32,
        borderRadius: RADIUS.sm,
    },
    title: {
        ...TYPOGRAPHY.h5,
    },
    adminBadge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 2,
        borderRadius: RADIUS.xs,
    },
    adminBadgeText: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    actionBtn: {
        padding: 4,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        ...TYPOGRAPHY.labelSmall,
        fontWeight: '700',
    },
});

export default AdminHeader;
