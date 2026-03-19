import mongoose from 'mongoose';
import { ALL_MESSAGE_TYPES, MESSAGE_TYPE_TEXT, MAX_MESSAGE_LENGTH } from '../constants/index.js';

const messageSchema = new mongoose.Schema({
  chatRoomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatRoom',
    required: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Denormalized for performance
  senderName: {
    type: String,
    required: true
  },
  senderAvatar: String,
  
  messageType: {
    type: String,
    enum: ALL_MESSAGE_TYPES,
    default: MESSAGE_TYPE_TEXT
  },
  
  content: {
    text: {
      type: String,
      maxlength: MAX_MESSAGE_LENGTH
    },
    media: {
      url: String,
      publicId: String,
      thumbnailUrl: String
    }
  },
  
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  
  readByCount: {
    type: Number,
    default: 0
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
messageSchema.index({ chatRoomId: 1, createdAt: -1 });
messageSchema.index({ chatRoomId: 1, isDeleted: 1, createdAt: -1 });
messageSchema.index({ senderId: 1 });

// Method to soft delete
messageSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

const Message = mongoose.model('Message', messageSchema);

export default Message;
