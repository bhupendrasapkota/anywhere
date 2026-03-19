import apiClient from '../api/client';
import { endpoints } from '../api/endpoints';
import {
    Report,
    ReportStats,
    ModerationAction,
    ApiResponse,
    PaginatedResponse,
    CreateReportRequest,
} from '../types';

// ============================================================================
// REPORT SERVICE
// ============================================================================

export const reportService = {
    /**
     * Create a report
     */
    create: async (data: CreateReportRequest, evidenceUris?: string[]): Promise<ApiResponse<Report>> => {
        if (evidenceUris && evidenceUris.length > 0) {
            const formData = new FormData();
            formData.append('targetType', data.targetType);
            formData.append('targetId', data.targetId);
            formData.append('reason', data.reason);
            if (data.description) {
                formData.append('description', data.description);
            }

            evidenceUris.forEach((uri, index) => {
                formData.append('evidence', {
                    uri,
                    type: 'image/jpeg',
                    name: `evidence_${index}.jpg`,
                } as unknown as Blob);
            });

            const response = await apiClient.post(endpoints.reports.create, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            return response.data;
        }

        const response = await apiClient.post(endpoints.reports.create, data);
        return response.data;
    },

    /**
     * Get my submitted reports
     */
    getMyReports: async (page?: number, limit?: number): Promise<PaginatedResponse<Report>> => {
        const response = await apiClient.get(endpoints.reports.myReports, {
            params: { page, limit },
        });
        return response.data;
    },

    /**
     * Get pending reports count (admin/staff)
     */
    getPendingCount: async (): Promise<ApiResponse<{ count: number }>> => {
        const response = await apiClient.get(endpoints.reports.pending);
        return response.data;
    },

    /**
     * Get report statistics (admin/staff)
     */
    getStats: async (): Promise<ApiResponse<ReportStats>> => {
        const response = await apiClient.get(endpoints.reports.stats);
        return response.data;
    },

    /**
     * Get all reports (admin/staff)
     */
    getAll: async (
        page?: number,
        limit?: number,
        status?: string
    ): Promise<PaginatedResponse<Report>> => {
        const response = await apiClient.get(endpoints.reports.list, {
            params: { page, limit, status },
        });
        return response.data;
    },

    /**
     * Get report by ID (admin/staff)
     */
    getById: async (reportId: string): Promise<ApiResponse<Report>> => {
        const response = await apiClient.get(endpoints.reports.byId(reportId));
        return response.data;
    },

    /**
     * Resolve a report (admin/staff)
     */
    resolve: async (
        reportId: string,
        action: ModerationAction,
        notes?: string
    ): Promise<ApiResponse<Report>> => {
        const response = await apiClient.put(endpoints.reports.resolve(reportId), {
            action,
            notes,
        });
        return response.data;
    },

    /**
     * Dismiss a report (admin/staff)
     */
    dismiss: async (reportId: string, notes?: string): Promise<ApiResponse<Report>> => {
        const response = await apiClient.put(endpoints.reports.dismiss(reportId), { notes });
        return response.data;
    },
};
