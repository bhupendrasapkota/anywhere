
import { NavigatorScreenParams } from '@react-navigation/native';
import { PostType, EventCategory } from './post';

// ============================================================================
// AUTH STACK - Unauthenticated users
// ============================================================================
export type AuthStackParamList = {
    Welcome: undefined;
    Login: undefined;
    Register: undefined;
    ForgotPassword: undefined;
    ResetPassword: { email: string };
    VerifyEmail: { email: string };
};

// ============================================================================
// USER STACK - Regular authenticated users
// ============================================================================

// Main Tab Navigator for users
export type UserTabParamList = {
    HomeTab: NavigatorScreenParams<HomeStackParamList>;
    ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
    CreateTab: undefined;
    ChatTab: NavigatorScreenParams<ChatStackParamList>;
    ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// Home Stack (Feed)
export type HomeStackParamList = {
    Feed: undefined;
    PostDetails: { postId: string };
    UserProfile: { userId: string };
    TrendingEvents: undefined;
    UpcomingEvents: undefined;
    // Create flow
    SelectType: undefined;
    CreatePost: {
        postType: PostType;
        selectedLocation?: {
            latitude: number;
            longitude: number;
            address?: string;
            placeName?: string;
        };
    };
    SelectLocation: { latitude?: number; longitude?: number; address?: string };
};

// Explore Stack (Map & Search)
export type ExploreStackParamList = {
    Map: { latitude?: number; longitude?: number };
    Search: { query?: string };
    EventsByCategory: { category: EventCategory };
    PostDetails: { postId: string };
    UserProfile: { userId: string };
    // Create flow
    SelectType: undefined;
    CreatePost: {
        postType: PostType;
        selectedLocation?: {
            latitude: number;
            longitude: number;
            address?: string;
            placeName?: string;
        };
    };
    SelectLocation: { latitude?: number; longitude?: number; address?: string };
    ClusterPosts: {
        posts: Array<{
            _id: string;
            postType: 'event' | 'moment';
            content?: {
                title?: string;
                media?: Array<{
                    url?: string;
                    thumbnailUrl?: string;
                }>;
            };
            metrics?: {
                interestedCount?: number;
                attendingCount?: number;
                viewCount?: number;
            };
        }>;
        locationName?: string;
    };
};

// Create Stack (Post creation)
export type CreateStackParamList = {
    SelectType: undefined;
    CreatePost: { postType: PostType };
    SelectLocation: { returnScreen: keyof CreateStackParamList };
    EventDetails: undefined;
    TicketSetup: undefined;
    MediaUpload: undefined;
    Preview: undefined;
};

// Chat Stack
export type ChatStackParamList = {
    ChatList: undefined;
    ChatRoom: { postId: string; postTitle: string; chatRoomId?: string };
    ChatParticipants: { postId: string };
    UserProfile: { userId: string };
    // Create flow
    SelectType: undefined;
    CreatePost: { postType: PostType };
    SelectLocation: { latitude?: number; longitude?: number; address?: string };
};

// Profile Stack
export type ProfileStackParamList = {
    MyProfile: undefined;
    EditProfile: undefined;
    Settings: undefined;
    NotificationSettings: undefined;
    PrivacySettings: undefined;
    MyPosts: undefined;
    MyTickets: undefined;
    MyCheckIns: undefined;
    MyInterests: undefined;
    BlockedUsers: undefined;
    ChangePassword: undefined;
    DeleteAccount: undefined;
    // View post details from check-ins
    PostDetails: { postId: string };
    // Create flow
    SelectType: undefined;
    CreatePost: { postType: PostType };
    SelectLocation: { latitude?: number; longitude?: number; address?: string };
};

// ============================================================================
// STAFF STACK - Event staff members
// ============================================================================
export type StaffStackParamList = {
    StaffDashboard: undefined;
    MyAssignments: undefined;
    EventDetails: { eventId: string };
    ScanTicket: { eventId: string };
    VerifyCheckIn: { eventId: string };
    EventCheckIns: { eventId: string };
    EventTickets: { eventId: string };
};

// ============================================================================
// MANAGER STACK - Event managers
// ============================================================================
export type ManagerStackParamList = {
    ManagerDashboard: undefined;
    MyEvents: undefined;
    EventAnalytics: { eventId: string };
    ManageStaff: { eventId: string };
    AssignStaff: { eventId: string };
    TicketSales: { eventId: string };
};

// ============================================================================
// ADMIN STACK - System administrators
// ============================================================================
export type AdminStackParamList = {
    AdminDashboard: undefined;
    // User Management
    UserManagement: undefined;
    UserDetails: { userId: string };
    // Reports
    ReportsList: undefined;
    ReportDetails: { reportId: string };
    // Analytics
    OverviewAnalytics: undefined;
    UserAnalytics: undefined;
    PostAnalytics: undefined;
    RevenueAnalytics: undefined;
    GeoAnalytics: undefined;
    // System
    ActivityLogs: undefined;
    ActiveSessions: undefined;
    Broadcast: undefined;
};

// ============================================================================
// ROOT NAVIGATOR
// ============================================================================
export type RootStackParamList = {
    // Auth flow (unauthenticated)
    Auth: NavigatorScreenParams<AuthStackParamList>;

    // Main app (authenticated users)
    User: NavigatorScreenParams<UserTabParamList>;

    // Role-specific stacks
    Staff: NavigatorScreenParams<StaffStackParamList>;
    Manager: NavigatorScreenParams<ManagerStackParamList>;
    Admin: NavigatorScreenParams<AdminStackParamList>;

    // Modal screens (accessible from anywhere)
    Notifications: undefined;
    PostDetails: { postId: string };
    TicketDetails: { ticketId: string };
    TicketQR: { ticketId: string; qrData: string };
    CheckInSuccess: { postId: string; checkInId: string };
    Report: { targetType: 'post' | 'user' | 'message'; targetId: string };
};

// ============================================================================
// TYPE HELPERS
// ============================================================================

// For useNavigation hook
declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList { }
    }
}

// Screen props helpers
export type AuthScreenProps<T extends keyof AuthStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<AuthStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<AuthStackParamList, T>;
};

export type HomeScreenProps<T extends keyof HomeStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<HomeStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<HomeStackParamList, T>;
};

export type ExploreScreenProps<T extends keyof ExploreStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<ExploreStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<ExploreStackParamList, T>;
};

export type ChatScreenProps<T extends keyof ChatStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<ChatStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<ChatStackParamList, T>;
};

export type ProfileScreenProps<T extends keyof ProfileStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<ProfileStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<ProfileStackParamList, T>;
};

export type AdminScreenProps<T extends keyof AdminStackParamList> = {
    navigation: import('@react-navigation/native').NavigationProp<AdminStackParamList, T>;
    route: import('@react-navigation/native').RouteProp<AdminStackParamList, T>;
};
