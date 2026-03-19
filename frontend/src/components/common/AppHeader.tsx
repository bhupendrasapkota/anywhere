import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme';
import { useNotificationStore, useWeather } from '../../store';

// ============================================================================
// APP HEADER COMPONENT
// ============================================================================

interface AppHeaderProps {
    showWeather?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ showWeather = true }) => {
    const { colors, spacing } = useTheme();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const unreadCount = useNotificationStore((state) => state.unreadCount);
    const weather = useWeather();

    const handleNotificationPress = () => {
        navigation.navigate('Notifications');
    };

    // Get weather icon name for Ionicons
    const getWeatherIconName = (icon: string): keyof typeof Ionicons.glyphMap => {
        switch (icon) {
            case 'sunny':
                return 'sunny';
            case 'cloudy':
                return 'cloudy';
            case 'rainy':
                return 'rainy';
            case 'snow':
                return 'snow';
            case 'thunderstorm':
                return 'thunderstorm';
            default:
                return 'partly-sunny';
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top + spacing.sm, backgroundColor: colors.background }]}>
            {/* Left: Weather */}
            <View style={styles.leftSection}>
                {showWeather && (
                    <View style={[styles.weatherContainer, { backgroundColor: colors.surface }]}>
                        {weather.isLoading ? (
                            <ActivityIndicator size="small" color={colors.textSecondary} />
                        ) : (
                            <>
                                <Ionicons
                                    name={getWeatherIconName(weather.icon)}
                                    size={16}
                                    color={weather.icon === 'sunny' ? colors.warning : colors.textSecondary}
                                />
                                <Text style={[styles.weatherText, { color: colors.text }]}>
                                    {weather.tempFormatted}
                                </Text>
                            </>
                        )}
                    </View>
                )}
            </View>

            {/* Center: Logo + App Name */}
            <View style={styles.centerSection}>
                <Image source={require('../../../assets/icon.png')} style={styles.logo} />
                <Text style={[styles.appName, { color: colors.text }]}>FunCircle</Text>
            </View>

            {/* Right: Notifications */}
            <View style={styles.rightSection}>
                <TouchableOpacity style={styles.notificationButton} onPress={handleNotificationPress} activeOpacity={0.7}>
                    <Ionicons name="notifications-outline" size={24} color={colors.text} />
                    {unreadCount > 0 && (
                        <View style={[styles.badge, { backgroundColor: colors.error }]}>
                            <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    leftSection: {
        flex: 1,
        alignItems: 'flex-start',
    },
    centerSection: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    logo: {
        width: 28,
        height: 28,
        borderRadius: 8,
    },
    appName: {
        fontSize: 18,
        fontWeight: '700',
    },
    rightSection: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 12,
    },
    weatherContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
        minWidth: 50,
        justifyContent: 'center',
    },
    weatherText: {
        fontSize: 13,
        fontWeight: '600',
    },
    notificationButton: {
        position: 'relative',
        padding: 4,
    },
    badge: {
        position: 'absolute',
        top: 0,
        right: 0,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '700',
    },
});

export default AppHeader;
