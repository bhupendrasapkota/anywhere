import mongoose from 'mongoose';

const blockedUserSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  blockedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Compound index for efficient queries and preventing duplicates
blockedUserSchema.index({ userId: 1, blockedUserId: 1 }, { unique: true });
blockedUserSchema.index({ blockedUserId: 1, userId: 1 });

// Method to check if a user is blocked
blockedUserSchema.statics.isBlocked = async function(userId, blockedUserId) {
  const blocked = await this.findOne({ userId, blockedUserId });
  return !!blocked;
};

const BlockedUser = mongoose.model('BlockedUser', blockedUserSchema);

export default BlockedUser;
