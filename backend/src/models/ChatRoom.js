import mongoose from 'mongoose';
import { DEFAULT_MAX_CHAT_PARTICIPANTS } from '../constants/index.js';

const chatRoomSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    unique: true
  },
  
  participantCount: {
    type: Number,
    default: 0
  },
  maxParticipants: {
    type: Number,
    default: DEFAULT_MAX_CHAT_PARTICIPANTS
  },
  
  lastMessage: {
    content: String,
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    senderName: String,
    timestamp: Date
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
chatRoomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
chatRoomSchema.index({ isActive: 1, expiresAt: 1 });

// Method to check if room is full
chatRoomSchema.methods.isFull = function() {
  return this.participantCount >= this.maxParticipants;
};

// Method to check if room is still active
chatRoomSchema.methods.isRoomActive = function() {
  return this.isActive && this.expiresAt > new Date();
};

const ChatRoom = mongoose.model('ChatRoom', chatRoomSchema);

export default ChatRoom;
