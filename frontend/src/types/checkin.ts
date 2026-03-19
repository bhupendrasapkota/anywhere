
import { ALL_VERIFICATION_STATUSES } from '../constants/enums';

// Type derived from constants
export type VerificationStatus = (typeof ALL_VERIFICATION_STATUSES)[number];

// Location for check-in (GeoJSON)
export interface CheckInLocation {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
}

// Proof media subdocument
export interface CheckInProofMedia {
    url?: string;
    publicId?: string;
}

// Full CheckIn interface
export interface CheckIn {
    _id: string;
    userId: string | CheckInUser;
    postId: string | CheckInPost;
    location: CheckInLocation;
    distanceMeters?: number;
    verificationStatus: VerificationStatus;
    verifiedBy?: string;
    proofMedia?: CheckInProofMedia;
    createdAt: string;
}

// Populated user on check-in
export interface CheckInUser {
    _id: string;
    username: string;
    profile: {
        displayName: string;
        avatar?: {
            url?: string;
        };
    };
}

// Populated post on check-in
export interface CheckInPost {
    _id: string;
    content: {
        title: string;
    };
    location?: {
        placeName?: string;
        coordinates: [number, number];
    };
}

// Check-in count response
export interface CheckInCount {
    count: number;
    postId: string;
}
