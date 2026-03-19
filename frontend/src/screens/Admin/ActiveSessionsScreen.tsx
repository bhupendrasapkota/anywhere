import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useTheme } from '../../theme';
import { adminService, ActiveSession } from '../../services/adminService';
import { LoadingSpinner, EmptyState, ConfirmationModal } from '../../components';
import { useToast } from '../../store';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// SESSION CARD COMPONENT
// ============================================================================
interface SessionCardProps {
    session: ActiveSession;
    colors: any;
    onTerminate: () => void;
}

const SessionCard: React.FC<SessionCardProps> = ({ session, colors, onTerminate }) => {
    const getDeviceIcon = (device?: string): keyof typeof Ionicons.glyphMap => {
        if (!device) return 'phone-portrait';
        const lower = device.toLowerCase();
        if (lower.includes('iphone') || lower.includes('ios')) return 'phone-portrait';
        if (lower.includes('android')) return 'phone-portrait';
        if (lower.includes('ipad') || lower.includes('tablet')) return 'tablet-portrait';
        if (lower.includes('mac') || lower.includes('windows')) return 'desktop';
        return 'globe';
    };

    return (
        <View style={[styles.sessionCard, { backgroundColor: colors.card }]}>
            <View style={[styles.sessionIcon, { backgroundColor: colors.success + '15' }]}>
                <Ionicons name={getDeviceIcon(session.deviceInfo)} size={20} color={colors.success} />
            </View>
            <View style={styles.sessionInfo}>
                <Text style={[styles.sessionUser, { color: colors.text }]}>
                    @{session.user?.username || 'Unknown'}
                </Text>
                <Text style={[styles.sessionEmail, { color: colors.textSecondary }]}>
                    {session.user?.email || 'No email'}
                </Text>
                <View style={styles.sessionMeta}>
                    <Ionicons name="time-outline" size={12} color={colors.textTertiary} />
                    <Text style={[styles.sessionMetaText, { color: colors.textTertiary }]}>
                        Active {formatRelativeTime(session.lastActivityAt)}
                    </Text>
                </View>
                {session.ipAddress && (
                    <View style={styles.sessionMeta}>
                        <Ionicons name="globe-outline" size={12} color={colors.textTertiary} />
                        <Text style={[styles.sessionMetaText, { color: colors.textTertiary }]}>
                            {session.ipAddress}
                        </Text>
                    </View>
                )}
            </View>
            <TouchableOpacity
                style={[styles.terminateBtn, { backgroundColor: colors.error + '15' }]}
                onPress={onTerminate}
            >
                <Ionicons name="power" size={18} color={colors.error} />
            </TouchableOpacity>
        </View>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ActiveSessionsScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();

    // =========================================================================
    // STATE
    // =========================================================================
    const [selectedSession, setSelectedSession] = useState<ActiveSession | null>(null);
    const [showModal, setShowModal] = useState(false);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: sessionsData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminActiveSessions'],
        queryFn: () => adminService.getActiveSessions(1, 50),
    });

    const sessions: ActiveSession[] = (sessionsData?.data as any)?.sessions || [];

    // =========================================================================
    // MUTATION
    // =========================================================================
    const terminateMutation = useMutation({
        mutationFn: (sessionId: string) => adminService.terminateSession(sessionId),
        onSuccess: () => {
            toast.success('Session terminated');
            queryClient.invalidateQueries({ queryKey: ['adminActiveSessions'] });
            setShowModal(false);
            setSelectedSession(null);
        },
        onError: () => toast.error('Failed to terminate session'),
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleTerminatePress = useCallback((session: ActiveSession) => {
        setSelectedSession(session);
        setShowModal(true);
    }, []);

    const handleConfirmTerminate = useCallback(() => {
        if (selectedSession) {
            terminateMutation.mutate(selectedSession._id);
        }
    }, [selectedSession, terminateMutation]);

    const renderSession = useCallback(({ item }: { item: ActiveSession }) => (
        <SessionCard
            session={item}
            colors={colors}
            onTerminate={() => handleTerminatePress(item)}
        />
    ), [colors, handleTerminatePress]);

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

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Active Sessions</Text>
                <View style={[styles.countBadge, { backgroundColor: colors.success + '20' }]}>
                    <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
                    <Text style={[styles.countText, { color: colors.success }]}>{sessions.length}</Text>
                </View>
            </View>

            {/* Sessions List */}
            <FlatList
                data={sessions}
                keyExtractor={(item) => item._id}
                renderItem={renderSession}
                contentContainerStyle={[
                    styles.listContent,
                    sessions.length === 0 && styles.emptyList,
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching}
                        onRefresh={refetch}
                        tintColor={colors.primary}
                    />
                }
                ListEmptyComponent={
                    <EmptyState
                        icon="globe-outline"
                        title="No Active Sessions"
                        description="No users are currently online."
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            />

            {/* Terminate Modal */}
            <ConfirmationModal
                visible={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedSession(null);
                }}
                onConfirm={handleConfirmTerminate}
                title="Terminate Session"
                message={`Force logout @${selectedSession?.user?.username}? They will need to log in again.`}
                confirmText="Terminate"
                cancelText="Cancel"
                type="danger"
                icon="power"
                loading={terminateMutation.isPending}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    // Header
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
    countBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 6,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    countText: { fontSize: 13, fontWeight: '600' },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },

    // Session Card
    sessionCard: {
        flexDirection: 'row',
        padding: 14,
        borderRadius: 14,
        gap: 12,
        alignItems: 'center',
    },
    sessionIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sessionInfo: {
        flex: 1,
    },
    sessionUser: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 2,
    },
    sessionEmail: {
        fontSize: 12,
        marginBottom: 6,
    },
    sessionMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    sessionMetaText: {
        fontSize: 11,
    },
    terminateBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ActiveSessionsScreen;
