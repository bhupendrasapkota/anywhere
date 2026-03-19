
import {
    ALL_REPORT_TARGET_TYPES,
    ALL_REPORT_REASONS,
    ALL_REPORT_STATUSES,
    ALL_MODERATION_ACTIONS,
    ALL_PRIORITIES,
} from '../constants/enums';

// Types derived from constants
export type ReportTargetType = (typeof ALL_REPORT_TARGET_TYPES)[number];
export type ReportReason = (typeof ALL_REPORT_REASONS)[number];
export type ReportStatus = (typeof ALL_REPORT_STATUSES)[number];
export type ModerationAction = (typeof ALL_MODERATION_ACTIONS)[number];
export type ReportPriority = (typeof ALL_PRIORITIES)[number];

// Target details subdocument
export interface ReportTargetDetails {
    postTitle?: string;
    userName?: string;
    messageText?: string;
}

// Full Report interface
export interface Report {
    _id: string;
    reporterId: string | ReportUser;
    targetType: ReportTargetType;
    targetId: string;
    targetDetails?: ReportTargetDetails;
    reason: ReportReason;
    description?: string;
    evidenceUrls?: string[];
    status: ReportStatus;
    priority: ReportPriority;
    moderatorId?: string | ReportUser;
    moderatorNotes?: string;
    action?: ModerationAction;
    resolvedAt?: string;
    createdAt: string;
    updatedAt: string;
}

// Populated user on report
export interface ReportUser {
    _id: string;
    username: string;
    profile: {
        displayName: string;
    };
}

// Report statistics
export interface ReportStats {
    pending: number;
    underReview: number;
    resolved: number;
    dismissed: number;
    total: number;
}
