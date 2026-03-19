import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    Modal,
    Dimensions,
    Animated,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import QRCode from 'react-native-qrcode-svg';

import { useTheme } from '../../theme';
import { ticketService } from '../../services';
import { LoadingSpinner, EmptyState } from '../../components';
import { Ticket, TicketEvent } from '../../types';
import { formatRelativeTime } from '../../utils';
import {
    TICKET_STATUS_ACTIVE,
    TICKET_STATUS_USED,
    TICKET_STATUS_CANCELLED,
} from '../../constants/enums';

// ============================================================================
// TICKET CARD COMPONENT
// ============================================================================
interface TicketCardProps {
    ticket: Ticket;
    colors: any;
    onPress: () => void;
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket, colors, onPress }) => {
    const event = ticket.eventId as TicketEvent;
    const eventTitle = event?.content?.title || 'Event';
    const eventDate = event?.event?.startTime;
    const location = event?.location?.placeName || event?.location?.address;

    const isActive = ticket.ticketStatus === TICKET_STATUS_ACTIVE;
    const isUsed = ticket.ticketStatus === TICKET_STATUS_USED;
    const isCancelled = ticket.ticketStatus === TICKET_STATUS_CANCELLED;

    const getStatusColor = () => {
        if (isActive) return '#34C759';
        if (isUsed) return colors.primary;
        if (isCancelled) return colors.error;
        return colors.textTertiary;
    };

    const getStatusText = () => {
        if (isActive) return 'Active';
        if (isUsed) return 'Used';
        if (isCancelled) return 'Cancelled';
        return ticket.ticketStatus;
    };

    return (
        <TouchableOpacity
            style={[styles.ticketCard, { backgroundColor: colors.card }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* Left side - Event info */}
            <View style={styles.ticketInfo}>
                <Text style={[styles.ticketTitle, { color: colors.text }]} numberOfLines={2}>
                    {eventTitle}
                </Text>

                {eventDate && (
                    <View style={styles.ticketMeta}>
                        <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                        <Text style={[styles.ticketMetaText, { color: colors.textSecondary }]}>
                            {new Date(eventDate).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </Text>
                    </View>
                )}

                {location && (
                    <View style={styles.ticketMeta}>
                        <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                        <Text style={[styles.ticketMetaText, { color: colors.textSecondary }]} numberOfLines={1}>
                            {location}
                        </Text>
                    </View>
                )}

                <View style={styles.ticketFooter}>
                    <Text style={[styles.ticketNumber, { color: colors.textTertiary }]}>
                        #{ticket.ticketNumber.slice(-8)}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '20' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor() }]}>
                            {getStatusText()}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Right side - QR indicator */}
            <View style={[styles.qrSection, { borderLeftColor: colors.border }]}>
                <Ionicons name="qr-code" size={32} color={colors.primary} />
                <Text style={[styles.viewText, { color: colors.primary }]}>View</Text>
            </View>
        </TouchableOpacity>
    );
};

// ============================================================================
// TICKET DETAIL MODAL - Bottom Sheet Style
// ============================================================================
const SHEET_HEIGHT = Dimensions.get('window').height * 0.85;

interface TicketDetailModalProps {
    ticket: Ticket | null;
    visible: boolean;
    onClose: () => void;
    colors: any;
}

const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ ticket, visible, onClose, colors }) => {
    const insets = useSafeAreaInsets();
    const slideAnim = React.useRef(new Animated.Value(SHEET_HEIGHT)).current;

    // Animate on open/close
    React.useEffect(() => {
        if (visible) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: SHEET_HEIGHT,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [visible, slideAnim]);

    if (!ticket) return null;

    const event = ticket.eventId as TicketEvent;
    const eventTitle = event?.content?.title || 'Event';
    const eventDate = event?.event?.startTime;
    const location = event?.location?.placeName || event?.location?.address;
    const isActive = ticket.ticketStatus === TICKET_STATUS_ACTIVE;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.sheetOverlay}>
                {/* Backdrop */}
                <TouchableOpacity
                    style={styles.sheetBackdrop}
                    onPress={onClose}
                    activeOpacity={1}
                />

                {/* Sheet */}
                <Animated.View
                    style={[
                        styles.sheet,
                        {
                            backgroundColor: colors.background,
                            transform: [{ translateY: slideAnim }],
                        },
                    ]}
                >
                    {/* Handle */}
                    <View style={styles.sheetHandle} />

                    {/* Close Button */}
                    <TouchableOpacity
                        style={[styles.sheetCloseBtn, { backgroundColor: colors.surface }]}
                        onPress={onClose}
                    >
                        <Ionicons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>

                    {/* Scrollable Content */}
                    <ScrollView
                        style={styles.sheetScroll}
                        contentContainerStyle={[styles.sheetContent, { paddingBottom: insets.bottom + 24 }]}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* QR Code */}
                        <View style={[styles.qrContainer, { backgroundColor: '#fff' }]}>
                            <QRCode
                                value={ticket.qrCodeData}
                                size={Dimensions.get('window').width * 0.55}
                                backgroundColor="#fff"
                                color="#000"
                            />
                        </View>

                        {/* Ticket Number */}
                        <Text style={[styles.fullTicketNumber, { color: colors.text }]}>
                            {ticket.ticketNumber}
                        </Text>

                        {/* Status */}
                        <View style={[
                            styles.statusBadgeLarge,
                            { backgroundColor: isActive ? '#34C75920' : colors.surface }
                        ]}>
                            <Ionicons
                                name={isActive ? 'checkmark-circle' : 'close-circle'}
                                size={20}
                                color={isActive ? '#34C759' : colors.textTertiary}
                            />
                            <Text style={[
                                styles.statusTextLarge,
                                { color: isActive ? '#34C759' : colors.textTertiary }
                            ]}>
                                {isActive ? 'Valid Ticket' : ticket.ticketStatus}
                            </Text>
                        </View>

                        {/* Divider */}
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />

                        {/* Event Details */}
                        <View style={styles.eventDetails}>
                            <Text style={[styles.eventTitle, { color: colors.text }]}>{eventTitle}</Text>

                            {eventDate && (
                                <View style={styles.detailRow}>
                                    <Ionicons name="calendar" size={18} color={colors.primary} />
                                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                                        {new Date(eventDate).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })}
                                    </Text>
                                </View>
                            )}

                            {eventDate && (
                                <View style={styles.detailRow}>
                                    <Ionicons name="time" size={18} color={colors.primary} />
                                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                                        {new Date(eventDate).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </Text>
                                </View>
                            )}

                            {location && (
                                <View style={styles.detailRow}>
                                    <Ionicons name="location" size={18} color={colors.primary} />
                                    <Text style={[styles.detailText, { color: colors.textSecondary }]}>
                                        {location}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Price */}
                        {ticket.pricing && (
                            <View style={[styles.priceSection, { backgroundColor: colors.surface }]}>
                                <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Paid</Text>
                                <Text style={[styles.priceValue, { color: colors.text }]}>
                                    {ticket.pricing.currency} {ticket.pricing.amount.toFixed(2)}
                                </Text>
                            </View>
                        )}
                    </ScrollView>
                </Animated.View>
            </View>
        </Modal>
    );
};

// ============================================================================
// MAIN SCREEN
// ============================================================================
export const MyTicketsScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [filter, setFilter] = useState<'all' | 'active' | 'used'>('all');

    // Fetch tickets
    const {
        data,
        isLoading,
        refetch,
        isRefetching,
    } = useQuery({
        queryKey: ['myTickets'],
        queryFn: () => ticketService.getMyTickets(),
    });

    const allTickets = (data?.data as any)?.tickets || [];

    // Filter tickets
    const tickets = allTickets.filter((ticket: Ticket) => {
        if (filter === 'all') return true;
        if (filter === 'active') return ticket.ticketStatus === TICKET_STATUS_ACTIVE;
        if (filter === 'used') return ticket.ticketStatus === TICKET_STATUS_USED;
        return true;
    });

    const renderTicket = useCallback(({ item }: { item: Ticket }) => (
        <TicketCard
            ticket={item}
            colors={colors}
            onPress={() => setSelectedTicket(item)}
        />
    ), [colors]);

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
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Tickets</Text>
                <View style={{ width: 32 }} />
            </View>

            {/* Filter Tabs */}
            <View style={[styles.filterContainer, { backgroundColor: colors.card }]}>
                {(['all', 'active', 'used'] as const).map((f) => (
                    <TouchableOpacity
                        key={f}
                        style={[
                            styles.filterTab,
                            filter === f && { backgroundColor: colors.primary + '20' },
                        ]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[
                            styles.filterText,
                            { color: filter === f ? colors.primary : colors.textSecondary },
                        ]}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Tickets List */}
            <FlatList
                data={tickets}
                keyExtractor={(item) => item._id}
                renderItem={renderTicket}
                contentContainerStyle={[
                    styles.listContent,
                    tickets.length === 0 && styles.emptyList,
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
                        icon="ticket-outline"
                        title="No Tickets"
                        description={filter === 'all'
                            ? "You haven't purchased any tickets yet."
                            : `No ${filter} tickets found.`}
                    />
                }
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            />

            {/* Ticket Detail Modal */}
            <TicketDetailModal
                ticket={selectedTicket}
                visible={!!selectedTicket}
                onClose={() => setSelectedTicket(null)}
                colors={colors}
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

    // Filter
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    filterTab: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // List
    listContent: { padding: 16 },
    emptyList: { flex: 1 },

    // Ticket Card
    ticketCard: {
        flexDirection: 'row',
        borderRadius: 16,
        overflow: 'hidden',
    },
    ticketInfo: {
        flex: 1,
        padding: 16,
    },
    ticketTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 8,
    },
    ticketMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    ticketMetaText: {
        fontSize: 13,
        flex: 1,
    },
    ticketFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
    },
    ticketNumber: {
        fontSize: 12,
        fontFamily: 'monospace',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    qrSection: {
        width: 80,
        alignItems: 'center',
        justifyContent: 'center',
        borderLeftWidth: 1,
        borderStyle: 'dashed',
    },
    viewText: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 4,
    },

    // Bottom Sheet Modal
    sheetOverlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    sheetBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: Dimensions.get('window').height * 0.85,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
    },
    sheetHandle: {
        alignSelf: 'center',
        width: 40,
        height: 4,
        backgroundColor: 'rgba(128,128,128,0.4)',
        borderRadius: 2,
        marginTop: 10,
        marginBottom: 8,
    },
    sheetCloseBtn: {
        position: 'absolute',
        top: 16,
        right: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    sheetScroll: {
        flex: 1,
        marginTop: 24,
    },
    sheetContent: {
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 24,
    },

    // QR Code
    qrContainer: {
        padding: 24,
        borderRadius: 16,
        marginBottom: 20,
    },
    fullTicketNumber: {
        fontSize: 14,
        fontFamily: 'monospace',
        letterSpacing: 1,
        marginBottom: 16,
    },
    statusBadgeLarge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginBottom: 24,
    },
    statusTextLarge: {
        fontSize: 15,
        fontWeight: '600',
    },
    divider: {
        width: '100%',
        height: 1,
        marginBottom: 24,
    },
    eventDetails: {
        width: '100%',
        marginBottom: 24,
    },
    eventTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    detailText: {
        fontSize: 15,
        flex: 1,
    },
    priceSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: 16,
        borderRadius: 12,
    },
    priceLabel: {
        fontSize: 15,
    },
    priceValue: {
        fontSize: 18,
        fontWeight: '700',
    },
});

export default MyTicketsScreen;
