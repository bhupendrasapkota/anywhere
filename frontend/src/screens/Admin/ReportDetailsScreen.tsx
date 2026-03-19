import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { AdminStackParamList, Report, ModerationAction } from '../../types';
import { useTheme } from '../../theme';
import { reportService } from '../../services';
import { LoadingSpinner, ConfirmationModal } from '../../components';
import { useToast } from '../../store';
import { formatRelativeTime, formatDate } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type RouteProps = RouteProp<AdminStackParamList, 'ReportDetails'>;

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ReportDetailsScreen: React.FC = () => {
    const navigation = useNavigation();
    const route = useRoute<RouteProps>();
    const { reportId } = route.params;
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();
    const queryClient = useQueryClient();

    // =========================================================================
    // STATE
    // =========================================================================
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showDismissModal, setShowDismissModal] = useState(false);
    const [selectedAction, setSelectedAction] = useState<ModerationAction | null>(null);
    const [notes, setNotes] = useState('');

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: reportData,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['adminReport', reportId],
        queryFn: () => reportService.getById(reportId),
    });

    const report: Report | undefined = reportData?.data as Report | undefined;

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const resolveMutation = useMutation({
        mutationFn: () => reportService.resolve(reportId, selectedAction!, notes),
        onSuccess: () => {
            toast.success('Report resolved');
            queryClient.invalidateQueries({ queryKey: ['adminReport', reportId] });
            queryClient.invalidateQueries({ queryKey: ['adminReports'] });
            queryClient.invalidateQueries({ queryKey: ['adminReportStats'] });
            setShowResolveModal(false);
            setSelectedAction(null);
            setNotes('');
        },
        onError: () => toast.error('Failed to resolve report'),
    });

    const dismissMutation = useMutation({
        mutationFn: () => reportService.dismiss(reportId, notes),
        onSuccess: () => {
            toast.success('Report dismissed');
            queryClient.invalidateQueries({ queryKey: ['adminReport', reportId] });
            queryClient.invalidateQueries({ queryKey: ['adminReports'] });
            queryClient.invalidateQueries({ queryKey: ['adminReportStats'] });
            setShowDismissModal(false);
            setNotes('');
        },
        onError: () => toast.error('Failed to dismiss report'),
    });

    // =========================================================================
    // HELPERS
    // =========================================================================
    const getStatusColor = (status?: string) => {
        switch (status) {
            case 'pending': return '#FF9500';
            case 'resolved': return '#34C759';
            case 'dismissed': return '#8E8E93';
            default: return '#007AFF';
        }
    };

    const actions: { value: ModerationAction; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
        { value: 'warning_issued', label: 'Issue Warning', icon: 'warning-outline', color: '#FF9500' },
        { value: 'content_removed', label: 'Remove Content', icon: 'trash-outline', color: '#FF3B30' },
        { value: 'user_suspended', label: 'Suspend User', icon: 'pause-circle-outline', color: '#FF9500' },
        { value: 'user_banned', label: 'Ban User', icon: 'ban-outline', color: '#FF3B30' },
        { value: 'no_action', label: 'No Action Needed', icon: 'checkmark-circle-outline', color: '#34C759' },
    ];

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

    if (!report) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.background }]}>
                <Text style={{ color: colors.text }}>Report not found</Text>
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Report Details</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(report.status) }]}>
                        {report.status?.toUpperCase()}
                    </Text>
                </View>
            </View>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
                }
            >
                {/* Report Info Card */}
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>Report Information</Text>

                    <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Type</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]}>
                            {report.targetType?.charAt(0).toUpperCase() + report.targetType?.slice(1)}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Reason</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]}>
                            {report.reason?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Submitted</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]}>
                            {formatDate(report.createdAt)} ({formatRelativeTime(report.createdAt)})
                        </Text>
                    </View>

                    {report.description && (
                        <View style={styles.descriptionBox}>
                            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Description</Text>
                            <Text style={[styles.description, { color: colors.text }]}>
                                {report.description}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Target Info */}
                <View style={[styles.card, { backgroundColor: colors.card }]}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>Reported Content</Text>
                    <View style={[styles.targetBox, { backgroundColor: colors.surface }]}>
                        <Ionicons
                            name={report.targetType === 'user' ? 'person' : 'document-text'}
                            size={24}
                            color={colors.textSecondary}
                        />
                        <Text style={[styles.targetId, { color: colors.textSecondary }]}>
                            ID: {report.targetId}
                        </Text>
                    </View>
                </View>

                {/* Resolution Info (if resolved/dismissed) */}
                {report.status !== 'pending' && (
                    <View style={[styles.card, { backgroundColor: colors.card }]}>
                        <Text style={[styles.cardTitle, { color: colors.text }]}>Resolution</Text>
                        {report.action && (
                            <View style={styles.infoRow}>
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Action</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {report.action?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                                </Text>
                            </View>
                        )}
                        {report.moderatorNotes && (
                            <View style={styles.descriptionBox}>
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Notes</Text>
                                <Text style={[styles.description, { color: colors.text }]}>
                                    {report.moderatorNotes}
                                </Text>
                            </View>
                        )}
                        {report.resolvedAt && (
                            <View style={styles.infoRow}>
                                <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Resolved</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {formatDate(report.resolvedAt)}
                                </Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Action Buttons (only for pending) */}
                {report.status === 'pending' && (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: '#34C759' }]}
                            onPress={() => setShowResolveModal(true)}
                        >
                            <Ionicons name="checkmark-circle" size={20} color="#fff" />
                            <Text style={styles.actionBtnText}>Resolve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionBtn, { backgroundColor: '#8E8E93' }]}
                            onPress={() => setShowDismissModal(true)}
                        >
                            <Ionicons name="close-circle" size={20} color="#fff" />
                            <Text style={styles.actionBtnText}>Dismiss</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>

            {/* Resolve Modal */}
            {showResolveModal && (
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Resolve Report</Text>
                        <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                            Select an action to take
                        </Text>

                        {actions.map((action) => (
                            <TouchableOpacity
                                key={action.value}
                                style={[
                                    styles.actionOption,
                                    { borderColor: selectedAction === action.value ? colors.primary : colors.border },
                                    selectedAction === action.value && { backgroundColor: colors.primary + '10' },
                                ]}
                                onPress={() => setSelectedAction(action.value)}
                            >
                                <Ionicons name={action.icon} size={20} color={action.color} />
                                <Text style={[styles.actionOptionText, { color: colors.text }]}>{action.label}</Text>
                                {selectedAction === action.value && (
                                    <Ionicons name="checkmark" size={18} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                        ))}

                        <TextInput
                            style={[styles.notesInput, { backgroundColor: colors.surface, color: colors.text }]}
                            placeholder="Add notes (optional)"
                            placeholderTextColor={colors.textTertiary}
                            value={notes}
                            onChangeText={setNotes}
                            multiline
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalBtn, { backgroundColor: colors.surface }]}
                                onPress={() => { setShowResolveModal(false); setSelectedAction(null); setNotes(''); }}
                            >
                                <Text style={{ color: colors.text }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                                onPress={() => resolveMutation.mutate()}
                                disabled={!selectedAction || resolveMutation.isPending}
                            >
                                <Text style={{ color: '#fff' }}>
                                    {resolveMutation.isPending ? 'Resolving...' : 'Resolve'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            {/* Dismiss Modal */}
            <ConfirmationModal
                visible={showDismissModal}
                onClose={() => { setShowDismissModal(false); setNotes(''); }}
                onConfirm={() => dismissMutation.mutate()}
                title="Dismiss Report"
                message="Are you sure you want to dismiss this report? No action will be taken."
                confirmText="Dismiss"
                cancelText="Cancel"
                type="info"
                icon="close-circle"
                loading={dismissMutation.isPending}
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
    scrollView: { flex: 1 },
    scrollContent: { padding: 16, paddingBottom: 32 },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 11, fontWeight: '600' },

    card: { borderRadius: 16, padding: 16, marginBottom: 16 },
    cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 14 },

    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    infoLabel: { fontSize: 14 },
    infoValue: { fontSize: 14, fontWeight: '500', flex: 1, textAlign: 'right' },

    descriptionBox: { paddingTop: 12 },
    description: { fontSize: 14, lineHeight: 20, marginTop: 6 },

    targetBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: 12,
    },
    targetId: { fontSize: 13 },

    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 14,
    },
    actionBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

    modalOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: { width: '100%', borderRadius: 20, padding: 20 },
    modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4, textAlign: 'center' },
    modalSubtitle: { fontSize: 14, marginBottom: 16, textAlign: 'center' },

    actionOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 8,
    },
    actionOptionText: { flex: 1, fontSize: 15 },

    notesInput: {
        borderRadius: 12,
        padding: 14,
        minHeight: 80,
        marginTop: 8,
        textAlignVertical: 'top',
    },

    modalButtons: { flexDirection: 'row', gap: 12, marginTop: 16 },
    modalBtn: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ReportDetailsScreen;
