import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/queryClient';
import { reportService } from '../services';
import { CreateReportRequest, ModerationAction } from '../types';

// ============================================================================
// REPORT QUERY HOOKS
// ============================================================================

/**
 * Fetch my submitted reports
 */
export const useMyReports = (page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.reports.my(page),
        queryFn: () => reportService.getMyReports(page, limit),
    });
};

/**
 * Fetch all reports (admin/staff)
 */
export const useAllReports = (status?: string, page?: number, limit?: number) => {
    return useQuery({
        queryKey: queryKeys.reports.all(status, page),
        queryFn: () => reportService.getAll(page, limit, status),
    });
};

/**
 * Fetch report by ID (admin/staff)
 */
export const useReport = (reportId: string) => {
    return useQuery({
        queryKey: queryKeys.reports.byId(reportId),
        queryFn: () => reportService.getById(reportId),
        enabled: !!reportId,
    });
};

/**
 * Fetch report statistics (admin/staff)
 */
export const useReportStats = () => {
    return useQuery({
        queryKey: queryKeys.reports.stats,
        queryFn: () => reportService.getStats(),
    });
};

/**
 * Fetch pending reports count (admin/staff)
 */
export const usePendingReportsCount = () => {
    return useQuery({
        queryKey: queryKeys.reports.pending,
        queryFn: () => reportService.getPendingCount(),
    });
};

/**
 * Create report mutation
 */
export const useCreateReport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            data,
            evidenceUris,
        }: {
            data: CreateReportRequest;
            evidenceUris?: string[];
        }) => reportService.create(data, evidenceUris),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.my(),
            });
        },
    });
};

/**
 * Resolve report mutation (admin/staff)
 */
export const useResolveReport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            reportId,
            action,
            notes,
        }: {
            reportId: string;
            action: ModerationAction;
            notes?: string;
        }) => reportService.resolve(reportId, action, notes),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.byId(variables.reportId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.all(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.stats,
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.pending,
            });
        },
    });
};

/**
 * Dismiss report mutation (admin/staff)
 */
export const useDismissReport = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ reportId, notes }: { reportId: string; notes?: string }) =>
            reportService.dismiss(reportId, notes),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.byId(variables.reportId),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.all(),
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.stats,
            });
            queryClient.invalidateQueries({
                queryKey: queryKeys.reports.pending,
            });
        },
    });
};
