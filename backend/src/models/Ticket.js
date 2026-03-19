import mongoose from 'mongoose';
import {
  ALL_PAYMENT_GATEWAYS,
  ALL_PAYMENT_STATUSES,
  PAYMENT_STATUS_PENDING,
  ALL_TICKET_STATUSES,
  TICKET_STATUS_ACTIVE,
  TICKET_STATUS_USED,
  TICKET_STATUS_CANCELLED
} from '../constants/index.js';

const ticketSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  
  ticketNumber: {
    type: String,
    unique: true,
    required: true
  },
  qrCodeData: {
    type: String,
    required: true
  },
  
  pricing: {
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      required: true
    },
    fees: {
      type: Number,
      default: 0
    }
  },
  
  payment: {
    transactionId: {
      type: String,
      unique: true,
      sparse: true
    },
    gateway: {
      type: String,
      enum: ALL_PAYMENT_GATEWAYS
    },
    status: {
      type: String,
      enum: ALL_PAYMENT_STATUSES,
      default: PAYMENT_STATUS_PENDING
    },
    paidAt: Date
  },
  
  ticketStatus: {
    type: String,
    enum: ALL_TICKET_STATUSES,
    default: TICKET_STATUS_ACTIVE
  },
  
  usedAt: Date,
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  cancelledAt: Date,
  cancellationReason: String
}, {
  timestamps: true
});

// Indexes
ticketSchema.index({ userId: 1, ticketStatus: 1 });
ticketSchema.index({ eventId: 1, ticketStatus: 1 });
ticketSchema.index({ ticketStatus: 1, createdAt: -1 });

// Static method to generate ticket number
ticketSchema.statics.generateTicketNumber = function() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TICKET-${timestamp}-${random}`;
};

// Method to mark ticket as used
ticketSchema.methods.markAsUsed = function(staffId) {
  this.ticketStatus = TICKET_STATUS_USED;
  this.usedAt = new Date();
  this.usedBy = staffId;
  return this.save();
};

// Method to cancel ticket
ticketSchema.methods.cancel = function(reason) {
  this.ticketStatus = TICKET_STATUS_CANCELLED;
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  return this.save();
};

const Ticket = mongoose.model('Ticket', ticketSchema);

export default Ticket;
