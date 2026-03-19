import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import { Post, CheckIn, Ticket, UserPreview, ApiResponse, PaginatedResponse } from '../types';

// ============================================================================
// STAFF SERVICE
// ============================================================================

export interface StaffAssignment {
    eventId: string;
    event: Post;
    assignedAt: string;
}

export const staffService = {
    /**
     * Get my staff assignments
     */
    getMyAssignments: async (): Promise<ApiResponse<StaffAssignment[]>> => {
        const response = await apiClient.get(endpoints.staff.myAssignments);
        return response.data;
    },

    /**
     * Assign staff to an event (manager only)
     */
    assignStaff: async (eventId: string, userId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.post(endpoints.staff.assign(eventId), { userId });
        return response.data;
    },

    /**
     * Remove staff from an event (manager only)
     */
    removeStaff: async (eventId: string, userId: string): Promise<ApiResponse<null>> => {
        const response = await apiClient.delete(endpoints.staff.remove(eventId, userId));
        return response.data;
    },

    /**
     * Get staff for an event
     */
    getEventStaff: async (eventId: string): Promise<ApiResponse<UserPreview[]>> => {
        const response = await apiClient.get(endpoints.staff.eventStaff(eventId));
        return response.data;
    },

    /**
     * Get check-ins for an event (staff)
     */
    getEventCheckIns: async (
        eventId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<CheckIn>> => {
        const response = await apiClient.get(endpoints.staff.eventCheckIns(eventId), {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get tickets for an event (staff)
     */
    getEventTickets: async (
        eventId: string,
        page?: number,
        limit?: number
    ): Promise<PaginatedResponse<Ticket>> => {
        const response = await apiClient.get(endpoints.staff.eventTickets(eventId), {
            params: { page, limit },
        });
        return response.data;
    },
};
