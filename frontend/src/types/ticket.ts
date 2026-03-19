
import {
    ALL_PAYMENT_GATEWAYS,
    ALL_PAYMENT_STATUSES,
    ALL_TICKET_STATUSES,
} from '../constants/enums';

// Types derived from constants
export type PaymentGateway = (typeof ALL_PAYMENT_GATEWAYS)[number];
export type PaymentStatus = (typeof ALL_PAYMENT_STATUSES)[number];
export type TicketStatus = (typeof ALL_TICKET_STATUSES)[number];

// Pricing subdocument
export interface TicketPricing {
    amount: number;
    currency: string;
    fees: number;
}

// Payment subdocument
export interface TicketPayment {
    transactionId?: string;
    gateway?: PaymentGateway;
    status: PaymentStatus;
    paidAt?: string;
}

// Full Ticket interface
export interface Ticket {
    _id: string;
    userId: string | TicketUser;
    eventId: string | TicketEvent;
    ticketNumber: string;
    qrCodeData: string;
    pricing: TicketPricing;
    payment: TicketPayment;
    ticketStatus: TicketStatus;
    usedAt?: string;
    usedBy?: string;
    cancelledAt?: string;
    cancellationReason?: string;
    createdAt: string;
    updatedAt: string;
}

// Populated user on ticket
export interface TicketUser {
    _id: string;
    username: string;
    email: string;
    profile: {
        displayName: string;
    };
}

// Populated event on ticket
export interface TicketEvent {
    _id: string;
    content: {
        title: string;
    };
    event?: {
        startTime: string;
        endTime: string;
    };
    location?: {
        placeName?: string;
        address?: string;
    };
}

// Ticket analytics
export interface TicketAnalytics {
    totalTickets: number;
    soldTickets: number;
    usedTickets: number;
    cancelledTickets: number;
    totalRevenue: number;
    utilizationRate: number;
}
