import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useTheme } from '../theme';
import { useAuthStore } from '../store';
import { AuthNavigator } from './AuthNavigator';
import { UserNavigator } from './UserNavigator';
import { StaffNavigator, ManagerNavigator, AdminNavigator } from './RoleNavigators';

// ============================================================================
// SHARED OPTIONS
// ============================================================================
const MODAL_OPTIONS: NativeStackNavigationOptions = {
    presentation: 'modal',
    headerShown: false,
};

// ============================================================================
// PLACEHOLDER SCREENS - Defined outside component to avoid re-creation
// ============================================================================
const PlaceholderScreen: React.FC<{ name: string }> = ({ name }) => {
    const { colors } = useTheme();
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Text style={[styles.title, { color: colors.text }]}>{name}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Coming soon...</Text>
        </View>
    );
};

// Pre-defined placeholder components (avoids inline function warning)
const NotificationsScreen = () => <PlaceholderScreen name="Notifications" />;
const PostDetailsModalScreen = () => <PlaceholderScreen name="Post Details" />;
const TicketDetailsScreen = () => <PlaceholderScreen name="Ticket Details" />;
const TicketQRScreen = () => <PlaceholderScreen name="Ticket QR" />;
const CheckInSuccessScreen = () => <PlaceholderScreen name="Check-In Success" />;
const ReportScreen = () => <PlaceholderScreen name="Report" />;

// ============================================================================
// ROOT STACK - Main navigation container
// ============================================================================
const RootStack = createNativeStackNavigator<RootStackParamList>();

const RootStackNavigator: React.FC = () => {
    const { colors } = useTheme();
    const { isAuthenticated, user } = useAuthStore();

    // Get the appropriate navigator based on authentication and role
    const getMainScreen = () => {
        if (!isAuthenticated || !user) {
            return <RootStack.Screen name="Auth" component={AuthNavigator} />;
        }

        switch (user.role) {
            case 'admin':
                return <RootStack.Screen name="Admin" component={AdminNavigator} />;
            case 'manager':
                return <RootStack.Screen name="Manager" component={ManagerNavigator} />;
            case 'staff':
                return <RootStack.Screen name="Staff" component={StaffNavigator} />;
            case 'user':
            default:
                return <RootStack.Screen name="User" component={UserNavigator} />;
        }
    };

    return (
        <RootStack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            {/* Main Navigator based on auth/role */}
            {getMainScreen()}

            {/* Global Modal Screens - accessible from anywhere when authenticated */}
            {isAuthenticated && (
                <>
                    <RootStack.Screen
                        name="Notifications"
                        component={NotificationsScreen}
                        options={MODAL_OPTIONS}
                    />
                    <RootStack.Screen
                        name="PostDetails"
                        component={PostDetailsModalScreen}
                        options={{ presentation: 'card', headerShown: false }}
                    />
                    <RootStack.Screen
                        name="TicketDetails"
                        component={TicketDetailsScreen}
                        options={MODAL_OPTIONS}
                    />
                    <RootStack.Screen
                        name="TicketQR"
                        component={TicketQRScreen}
                        options={{ presentation: 'fullScreenModal', headerShown: false }}
                    />
                    <RootStack.Screen
                        name="CheckInSuccess"
                        component={CheckInSuccessScreen}
                        options={MODAL_OPTIONS}
                    />
                    <RootStack.Screen
                        name="Report"
                        component={ReportScreen}
                        options={MODAL_OPTIONS}
                    />
                </>
            )}
        </RootStack.Navigator>
    );
};

// ============================================================================
// ROOT NAVIGATOR - App entry point with NavigationContainer
// ============================================================================
export const RootNavigator: React.FC = () => {
    const { colors, isDark } = useTheme();
    const isLoading = useAuthStore((state) => state.isLoading);

    // Navigation theme configuration
    const navigationTheme: Theme = {
        dark: isDark,
        colors: {
            primary: colors.primary,
            background: colors.background,
            card: colors.card,
            text: colors.text,
            border: colors.border,
            notification: colors.error,
        },
        fonts: {
            regular: { fontFamily: 'System', fontWeight: '400' },
            medium: { fontFamily: 'System', fontWeight: '500' },
            bold: { fontFamily: 'System', fontWeight: '700' },
            heavy: { fontFamily: 'System', fontWeight: '800' },
        },
    };

    // Show loading while auth state is being determined
    if (isLoading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer theme={navigationTheme}>
            <RootStackNavigator />
        </NavigationContainer>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
    },
    subtitle: {
        fontSize: 14,
        marginTop: 8,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
