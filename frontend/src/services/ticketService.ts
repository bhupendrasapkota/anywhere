import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    Ticket,
    TicketAnalytics,
    ApiResponse,
    PaginatedResponse,
    PurchaseTicketRequest,
    TransferTicketRequest,
} from '../types';

// ============================================================================
// TICKET SERVICE
// ============================================================================

export const ticketService = {
    /**
     * Get my tickets
     */
    getMyTickets: async (page?: number, limit?: number): Promise<PaginatedResponse<Ticket>> => {
        const response = await apiClient.get(endpoints.tickets.my, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get available tickets for an event
     */
    getAvailable: async (eventId: string): Promise<ApiResponse<{ available: number; total: number }>> => {
        const response = await apiClient.get(endpoints.tickets.available(eventId));
        return response.data;
    },

    /**
     * Purchase ticket for an event
     */
    purchase: async (eventId: string, data?: PurchaseTicketRequest): Promise<ApiResponse<Ticket>> => {
        const response = await apiClient.post(endpoints.tickets.purchase(eventId), data);
        return response.data;
    },

    /**
     * Get ticket by ID
     */
    getById: async (ticketId: string): Promise<ApiResponse<Ticket>> => {
        const response = await apiClient.get(endpoints.tickets.byId(ticketId));
        return response.data;
    },

    /**
     * Verify ticket (staff only)
     */
    verify: async (ticketId: string): Promise<ApiResponse<Ticket>> => {
        const response = await apiClient.post(endpoints.tickets.verify(ticketId));
        return response.data;
    },

    /**
     * Transfer ticket to another user
     */
    transfer: async (ticketId: string, data: TransferTicketRequest): Promise<ApiResponse<Ticket>> => {
        const response = await apiClient.post(endpoints.tickets.transfer(ticketId), data);
        return response.data;
    },

    /**
     * Cancel ticket
     */
    cancel: async (ticketId: string, reason?: string): Promise<ApiResponse<Ticket>> => {
        const response = await apiClient.put(endpoints.tickets.cancel(ticketId), { reason });
        return response.data;
    },

    /**
     * Get tickets for an event (manager/staff)
     */
    getEventTickets: async (
        eventId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<Ticket>> => {
        const response = await apiClient.get(endpoints.tickets.eventTickets(eventId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get ticket analytics for an event
     */
    getAnalytics: async (eventId: string): Promise<ApiResponse<TicketAnalytics>> => {
        const response = await apiClient.get(endpoints.tickets.analytics(eventId));
        return response.data;
    },
};
