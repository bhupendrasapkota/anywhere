import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StaffStackParamList, ManagerStackParamList, AdminStackParamList } from '../types';
import { useTheme } from '../theme';

// ============================================================================
// SHARED PLACEHOLDER - For screens not yet implemented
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

// ============================================================================
// STAFF NAVIGATOR - Event staff members
// ============================================================================
const StaffStack = createNativeStackNavigator<StaffStackParamList>();

export const StaffNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <StaffStack.Navigator
            initialRouteName="StaffDashboard"
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <StaffStack.Screen name="StaffDashboard" component={() => <PlaceholderScreen name="Staff Dashboard" />} />
            <StaffStack.Screen name="MyAssignments" component={() => <PlaceholderScreen name="My Assignments" />} />
            <StaffStack.Screen name="EventDetails" component={() => <PlaceholderScreen name="Event Details" />} />
            <StaffStack.Screen name="ScanTicket" component={() => <PlaceholderScreen name="Scan Ticket" />} />
            <StaffStack.Screen name="VerifyCheckIn" component={() => <PlaceholderScreen name="Verify Check-In" />} />
            <StaffStack.Screen name="EventCheckIns" component={() => <PlaceholderScreen name="Event Check-Ins" />} />
            <StaffStack.Screen name="EventTickets" component={() => <PlaceholderScreen name="Event Tickets" />} />
        </StaffStack.Navigator>
    );
};

// ============================================================================
// MANAGER NAVIGATOR - Event managers/organizers
// ============================================================================
const ManagerStack = createNativeStackNavigator<ManagerStackParamList>();

export const ManagerNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <ManagerStack.Navigator
            initialRouteName="ManagerDashboard"
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <ManagerStack.Screen name="ManagerDashboard" component={() => <PlaceholderScreen name="Manager Dashboard" />} />
            <ManagerStack.Screen name="MyEvents" component={() => <PlaceholderScreen name="My Events" />} />
            <ManagerStack.Screen name="EventAnalytics" component={() => <PlaceholderScreen name="Event Analytics" />} />
            <ManagerStack.Screen name="ManageStaff" component={() => <PlaceholderScreen name="Manage Staff" />} />
            <ManagerStack.Screen name="AssignStaff" component={() => <PlaceholderScreen name="Assign Staff" />} />
            <ManagerStack.Screen name="TicketSales" component={() => <PlaceholderScreen name="Ticket Sales" />} />
        </ManagerStack.Navigator>
    );
};

// ============================================================================
// ADMIN NAVIGATOR - System administrators with Bottom Tabs
// ============================================================================
const AdminStack = createNativeStackNavigator<AdminStackParamList>();
const AdminTab = createBottomTabNavigator();

// Import real admin screens
import {
    AdminDashboardScreen,
    UserManagementScreen,
    UserDetailsScreen,
    ReportsListScreen,
    ReportDetailsScreen,
    OverviewAnalyticsScreen,
    UserAnalyticsScreen,
    PostAnalyticsScreen,
    RevenueAnalyticsScreen,
    GeoAnalyticsScreen,
    BroadcastScreen,
    ActivityLogsScreen,
    ActiveSessionsScreen,
} from '../screens/Admin';

// Dashboard Tab Stack - Contains all screens accessible from dashboard
const DashboardStackNavigator = () => {
    const { colors } = useTheme();
    return (
        <AdminStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <AdminStack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
            {/* All screens accessible from dashboard quick actions */}
            <AdminStack.Screen name="UserManagement" component={UserManagementScreen} />
            <AdminStack.Screen name="UserDetails" component={UserDetailsScreen} />
            <AdminStack.Screen name="ReportsList" component={ReportsListScreen} />
            <AdminStack.Screen name="ReportDetails" component={ReportDetailsScreen} />
            <AdminStack.Screen name="OverviewAnalytics" component={OverviewAnalyticsScreen} />
            <AdminStack.Screen name="UserAnalytics" component={UserAnalyticsScreen} />
            <AdminStack.Screen name="PostAnalytics" component={PostAnalyticsScreen} />
            <AdminStack.Screen name="RevenueAnalytics" component={RevenueAnalyticsScreen} />
            <AdminStack.Screen name="GeoAnalytics" component={GeoAnalyticsScreen} />
            <AdminStack.Screen name="ActivityLogs" component={ActivityLogsScreen} />
            <AdminStack.Screen name="ActiveSessions" component={ActiveSessionsScreen} />
            <AdminStack.Screen name="Broadcast" component={BroadcastScreen} />
        </AdminStack.Navigator>
    );
};

// Users Tab Stack
const UsersStackNavigator = () => {
    const { colors } = useTheme();
    return (
        <AdminStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <AdminStack.Screen name="UserManagement" component={UserManagementScreen} />
            <AdminStack.Screen name="UserDetails" component={UserDetailsScreen} />
        </AdminStack.Navigator>
    );
};

// Reports Tab Stack
const ReportsStackNavigator = () => {
    const { colors } = useTheme();
    return (
        <AdminStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <AdminStack.Screen name="ReportsList" component={ReportsListScreen} />
            <AdminStack.Screen name="ReportDetails" component={ReportDetailsScreen} />
        </AdminStack.Navigator>
    );
};

// Analytics Tab Stack
const AnalyticsStackNavigator = () => {
    const { colors } = useTheme();
    return (
        <AdminStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <AdminStack.Screen name="OverviewAnalytics" component={OverviewAnalyticsScreen} />
            <AdminStack.Screen name="UserAnalytics" component={UserAnalyticsScreen} />
            <AdminStack.Screen name="PostAnalytics" component={PostAnalyticsScreen} />
            <AdminStack.Screen name="RevenueAnalytics" component={RevenueAnalyticsScreen} />
            <AdminStack.Screen name="GeoAnalytics" component={GeoAnalyticsScreen} />
        </AdminStack.Navigator>
    );
};

// More Tab Stack (Settings, Logs, etc.)
const MoreStackNavigator = () => {
    const { colors } = useTheme();
    return (
        <AdminStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <AdminStack.Screen name="ActivityLogs" component={ActivityLogsScreen} />
            <AdminStack.Screen name="ActiveSessions" component={ActiveSessionsScreen} />
            <AdminStack.Screen name="Broadcast" component={BroadcastScreen} />
        </AdminStack.Navigator>
    );
};

export const AdminNavigator: React.FC = () => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <AdminTab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textTertiary,
                tabBarStyle: {
                    backgroundColor: colors.card,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: 6,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '500',
                },
            }}
        >
            <AdminTab.Screen
                name="DashboardTab"
                component={DashboardStackNavigator}
                options={{
                    tabBarLabel: 'Dashboard',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
                    ),
                }}
            />
            <AdminTab.Screen
                name="UsersTab"
                component={UsersStackNavigator}
                options={{
                    tabBarLabel: 'Users',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'people' : 'people-outline'} size={22} color={color} />
                    ),
                }}
            />
            <AdminTab.Screen
                name="ReportsTab"
                component={ReportsStackNavigator}
                options={{
                    tabBarLabel: 'Reports',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'flag' : 'flag-outline'} size={22} color={color} />
                    ),
                }}
            />
            <AdminTab.Screen
                name="AnalyticsTab"
                component={AnalyticsStackNavigator}
                options={{
                    tabBarLabel: 'Analytics',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={22} color={color} />
                    ),
                }}
            />
            <AdminTab.Screen
                name="MoreTab"
                component={MoreStackNavigator}
                options={{
                    tabBarLabel: 'More',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'ellipsis-horizontal' : 'ellipsis-horizontal-outline'} size={22} color={color} />
                    ),
                }}
            />
        </AdminTab.Navigator>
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
});
