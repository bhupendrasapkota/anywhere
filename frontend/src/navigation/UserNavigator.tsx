import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
    UserTabParamList,
    HomeStackParamList,
    ExploreStackParamList,
    ChatStackParamList,
    ProfileStackParamList,
} from '../types';
import { useTheme } from '../theme';
import { useNotificationStore } from '../store';
import { AppHeader } from '../components';
import {
    ProfileScreen,
    MyEditProfileScreen,
    SettingsScreen,
    PrivacySettingsScreen,
    ChangePasswordScreen,
    DeleteAccountScreen,
    BlockedUsersScreen,
    MyPostsScreen,
    MyTicketsScreen,
    MyCheckInsScreen,
    MyInterestsScreen,
} from '../screens/User';
import {
    FeedScreen,
    PostDetailsScreen,
    TrendingEventsScreen,
    UpcomingEventsScreen,
    UserProfileScreen,
} from '../screens/Home';
import {
    MapScreen,
    ClusterPostsScreen,
    SearchScreen,
    EventsByCategoryScreen,
} from '../screens/Explore';
import {
    SelectTypeScreen,
    CreatePostScreen,
    SelectLocationScreen,
} from '../screens/Create';
import {
    ChatListScreen,
    ChatRoomScreen,
    ChatParticipantsScreen,
} from '../screens/Chat';

// ============================================================================
// SHARED OPTIONS - Centralized modal configuration
// ============================================================================
const TRANSPARENT_MODAL_OPTIONS: NativeStackNavigationOptions = {
    presentation: 'transparentModal',
    animation: 'fade',
    headerShown: false,
    contentStyle: { backgroundColor: 'transparent' },
};

// ============================================================================
// PLACEHOLDER COMPONENT - For screens not yet implemented
// ============================================================================
const PlaceholderScreen: React.FC<{ name: string }> = ({ name }) => {
    const { colors } = useTheme();
    return (
        <View style={[styles.placeholder, { backgroundColor: colors.background }]}>
            <Text style={[styles.placeholderText, { color: colors.text }]}>{name}</Text>
        </View>
    );
};

// ============================================================================
// HOME STACK
// ============================================================================
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <HomeStack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <HomeStack.Screen name="Feed" component={FeedScreen} />
            <HomeStack.Screen name="PostDetails" component={PostDetailsScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <HomeStack.Screen name="UserProfile" component={UserProfileScreen} />
            <HomeStack.Screen name="TrendingEvents" component={TrendingEventsScreen} />
            <HomeStack.Screen name="UpcomingEvents" component={UpcomingEventsScreen} />
            {/* Create Flow */}
            <HomeStack.Screen name="SelectType" component={SelectTypeScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <HomeStack.Screen name="CreatePost" component={CreatePostScreen} />
            <HomeStack.Screen name="SelectLocation" component={SelectLocationScreen} />
        </HomeStack.Navigator>
    );
};

// ============================================================================
// EXPLORE STACK
// ============================================================================
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();

const ExploreStackNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <ExploreStack.Navigator
            screenOptions={{
                header: () => <AppHeader />,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <ExploreStack.Screen name="Map" component={MapScreen} />
            <ExploreStack.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
            <ExploreStack.Screen name="EventsByCategory" component={EventsByCategoryScreen} options={{ headerShown: false }} />
            <ExploreStack.Screen name="PostDetails" component={PostDetailsScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <ExploreStack.Screen name="UserProfile" component={UserProfileScreen} options={{ headerShown: false }} />
            <ExploreStack.Screen name="ClusterPosts" component={ClusterPostsScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            {/* Create Flow */}
            <ExploreStack.Screen name="SelectType" component={SelectTypeScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <ExploreStack.Screen name="CreatePost" component={CreatePostScreen} options={{ headerShown: false }} />
            <ExploreStack.Screen name="SelectLocation" component={SelectLocationScreen} options={{ headerShown: false }} />
        </ExploreStack.Navigator>
    );
};

// ============================================================================
// CHAT STACK
// ============================================================================
const ChatStack = createNativeStackNavigator<ChatStackParamList>();

const ChatStackNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <ChatStack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <ChatStack.Screen name="ChatList" component={ChatListScreen} />
            <ChatStack.Screen name="ChatRoom" component={ChatRoomScreen} />
            <ChatStack.Screen name="ChatParticipants" component={ChatParticipantsScreen} />
            <ChatStack.Screen name="UserProfile" component={UserProfileScreen} />
            {/* Create Flow */}
            <ChatStack.Screen name="SelectType" component={SelectTypeScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <ChatStack.Screen name="CreatePost" component={CreatePostScreen} />
            <ChatStack.Screen name="SelectLocation" component={SelectLocationScreen} />
        </ChatStack.Navigator>
    );
};

// ============================================================================
// PROFILE STACK
// ============================================================================
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

// Placeholder screens for Profile (to be implemented)
const NotificationSettingsScreen = () => <PlaceholderScreen name="Notification Settings" />;

const ProfileStackNavigator: React.FC = () => {
    const { colors } = useTheme();
    return (
        <ProfileStack.Navigator
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <ProfileStack.Screen name="MyProfile" component={ProfileScreen} />
            <ProfileStack.Screen name="EditProfile" component={MyEditProfileScreen} />
            <ProfileStack.Screen name="Settings" component={SettingsScreen} />
            <ProfileStack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
            <ProfileStack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
            <ProfileStack.Screen name="MyPosts" component={MyPostsScreen} />
            <ProfileStack.Screen name="MyTickets" component={MyTicketsScreen} />
            <ProfileStack.Screen name="MyCheckIns" component={MyCheckInsScreen} />
            <ProfileStack.Screen name="MyInterests" component={MyInterestsScreen} />
            <ProfileStack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
            <ProfileStack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <ProfileStack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
            {/* Post Details from check-ins */}
            <ProfileStack.Screen name="PostDetails" component={PostDetailsScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            {/* Create Flow */}
            <ProfileStack.Screen name="SelectType" component={SelectTypeScreen} options={TRANSPARENT_MODAL_OPTIONS} />
            <ProfileStack.Screen name="CreatePost" component={CreatePostScreen} />
            <ProfileStack.Screen name="SelectLocation" component={SelectLocationScreen} />
        </ProfileStack.Navigator>
    );
};

// ============================================================================
// USER TAB NAVIGATOR
// ============================================================================
const Tab = createBottomTabNavigator<UserTabParamList>();

// Empty component for CreateTab (tab press is intercepted, never actually shown)
const EmptyScreen = () => null;

export const UserNavigator: React.FC = () => {
    const { colors, iconSize, spacing, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const unreadCount = useNotificationStore((state) => state.unreadCount);

    // Handler for Create tab press - opens SelectType modal in current tab
    const handleCreatePress = (navigation: any, e: any) => {
        e.preventDefault();
        const state = navigation.getState();
        const currentTabIndex = state?.index ?? 0;
        const currentTabName = state?.routeNames?.[currentTabIndex] ?? 'HomeTab';
        navigation.navigate(currentTabName, { screen: 'SelectType' });
    };

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textTertiary,
                tabBarStyle: {
                    backgroundColor: colors.card,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    height: 60 + insets.bottom,
                    paddingBottom: insets.bottom,
                    paddingTop: spacing.xs,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '500',
                },
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeStackNavigator}
                options={{
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'home' : 'home-outline'}
                            size={iconSize.base}
                            color={color}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="ExploreTab"
                component={ExploreStackNavigator}
                options={{
                    tabBarLabel: 'Explore',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'compass' : 'compass-outline'}
                            size={iconSize.base}
                            color={color}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="CreateTab"
                component={EmptyScreen}
                options={{
                    tabBarLabel: '',
                    tabBarIcon: () => (
                        <View
                            style={[
                                styles.createButton,
                                {
                                    backgroundColor: colors.primary,
                                    borderRadius: radius.full,
                                },
                            ]}
                        >
                            <Ionicons name="add" size={28} color="#ffffff" />
                        </View>
                    ),
                }}
                listeners={({ navigation }) => ({
                    tabPress: (e) => handleCreatePress(navigation, e),
                })}
            />
            <Tab.Screen
                name="ChatTab"
                component={ChatStackNavigator}
                options={({ route }) => {
                    const routeName = getFocusedRouteNameFromRoute(route) ?? 'ChatList';
                    // Hide tab bar on ChatRoom and ChatParticipants screens
                    const hideTabBar = ['ChatRoom', 'ChatParticipants'].includes(routeName);
                    return {
                        tabBarLabel: 'Chat',
                        tabBarStyle: hideTabBar ? { display: 'none' } : {
                            backgroundColor: colors.card,
                            borderTopColor: colors.border,
                            borderTopWidth: 1,
                            height: 60 + insets.bottom,
                            paddingBottom: insets.bottom,
                            paddingTop: spacing.xs,
                        },
                        tabBarIcon: ({ color, focused }) => (
                            <View>
                                <Ionicons
                                    name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
                                    size={iconSize.base}
                                    color={color}
                                />
                                {unreadCount > 0 && (
                                    <View style={[styles.badge, { backgroundColor: colors.error }]}>
                                        <Text style={styles.badgeText}>
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        ),
                    };
                }}
            />
            <Tab.Screen
                name="ProfileTab"
                component={ProfileStackNavigator}
                options={{
                    tabBarLabel: 'Profile',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons
                            name={focused ? 'person' : 'person-outline'}
                            size={iconSize.base}
                            color={color}
                        />
                    ),
                }}
            />
        </Tab.Navigator>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderText: {
        fontSize: 18,
    },
    createButton: {
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -8,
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
