import mongoose from 'mongoose';

const chatParticipantSchema = new mongoose.Schema({
  chatRoomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChatRoom',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  joinedAt: {
    type: Date,
    default: Date.now
  },
  lastSeenAt: Date,
  lastMessageReadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  unreadCount: {
    type: Number,
    default: 0
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  leftAt: Date
});

// Indexes
chatParticipantSchema.index({ chatRoomId: 1, userId: 1 }, { unique: true });
chatParticipantSchema.index({ userId: 1, isActive: 1 });
chatParticipantSchema.index({ chatRoomId: 1, isActive: 1 });

// Static method to get active participants count
chatParticipantSchema.statics.getActiveCount = async function(chatRoomId) {
  return await this.countDocuments({ chatRoomId, isActive: true });
};

// Method to mark as left
chatParticipantSchema.methods.leave = function() {
  this.isActive = false;
  this.leftAt = new Date();
  return this.save();
};

const ChatParticipant = mongoose.model('ChatParticipant', chatParticipantSchema);

export default ChatParticipant;
