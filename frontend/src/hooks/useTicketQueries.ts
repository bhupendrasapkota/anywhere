import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { ticketService, checkInService } from '../services';
import { PurchaseTicketRequest, TransferTicketRequest, CheckInRequest } from '../types';

// ============================================================================
// TICKET QUERY HOOKS
// ============================================================================

/**
 * Fetch my tickets
 */
export const useMyTickets = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.tickets.my(page),
        queryFn: () => ticketService.getMyTickets(page, limit),
    });
};

/**
 * Fetch ticket by ID
 */
export const useTicket = (ticketId: string) => {
    return useQuery({
        queryKey: queryKeys.tickets.byId(ticketId),
        queryFn: () => ticketService.getById(ticketId),
        enabled: !!ticketId,
    });
};

/**
 * Fetch available tickets for event
 */
export const useAvailableTickets = (eventId: string) => {
    return useQuery({
        queryKey: queryKeys.tickets.available(eventId),
        queryFn: () => ticketService.getAvailable(eventId),
        enabled: !!eventId,
    });
};

/**
 * Fetch ticket analytics for event
 */
export const useTicketAnalytics = (eventId: string) => {
    return useQuery({
        queryKey: queryKeys.tickets.analytics(eventId),
        queryFn: () => ticketService.getAnalytics(eventId),
        enabled: !!eventId,
    });
};

/**
 * Purchase ticket mutation
 */
export const usePurchaseTicket = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            eventId,
            data,
        }: {
            eventId: string;
            data?: PurchaseTicketRequest;
        }) => ticketService.purchase(eventId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.my(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.available(variables.eventId),
            });
        },
    });
};

/**
 * Transfer ticket mutation
 */
export const useTransferTicket = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            ticketId,
            data,
        }: {
            ticketId: string;
            data: TransferTicketRequest;
        }) => ticketService.transfer(ticketId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.byId(variables.ticketId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.my(),
            });
        },
    });
};

/**
 * Cancel ticket mutation
 */
export const useCancelTicket = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ ticketId, reason }: { ticketId: string; reason?: string }) =>
            ticketService.cancel(ticketId, reason),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.byId(variables.ticketId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.my(),
            });
        },
    });
};

/**
 * Verify ticket mutation (staff)
 */
export const useVerifyTicket = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (ticketId: string) => ticketService.verify(ticketId),
        onSuccess: (_, ticketId) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.tickets.byId(ticketId),
            });
        },
    });
};

// ============================================================================
// CHECK-IN QUERY HOOKS
// ============================================================================

/**
 * Fetch my check-in history
 */
export const useMyCheckInHistory = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.checkIns.myHistory(page),
        queryFn: () => checkInService.getMyHistory(page, limit),
    });
};

/**
 * Fetch check-ins for a post
 */
export const usePostCheckIns = (postId: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.checkIns.byPost(postId),
        queryFn: () => checkInService.getByPost(postId, page, limit),
        enabled: !!postId,
    });
};

/**
 * Fetch check-in count for a post
 */
export const useCheckInCount = (postId: string) => {
    return useQuery({
        queryKey: queryKeys.checkIns.count(postId),
        queryFn: () => checkInService.getCount(postId),
        enabled: !!postId,
    });
};

/**
 * Check-in mutation
 */
export const useCheckIn = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ postId, data }: { postId: string; data: CheckInRequest }) =>
            checkInService.checkIn(postId, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.checkIns.myHistory(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.checkIns.byPost(variables.postId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.checkIns.count(variables.postId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.posts.byId(variables.postId),
            });
        },
    });
};

/**
 * Verify check-in mutation (staff)
 */
export const useVerifyCheckIn = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (checkInId: string) => checkInService.verify(checkInId),
        onSuccess: () => {
            // Invalidate all check-in queries as we don't know the postId
            queryClient.invalidateQueries({
                queryKey: ['checkins'],
            });
        },
    });
};
