import mongoose from 'mongoose';
import { ALL_INTERACTION_TYPES } from '../constants/index.js';

const postInteractionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  interactionType: {
    type: String,
    enum: ALL_INTERACTION_TYPES,
    required: true
  },
  
  isFirstView: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
postInteractionSchema.index({ userId: 1, postId: 1, interactionType: 1 }, { unique: true });
postInteractionSchema.index({ userId: 1, createdAt: -1 });

// Static method to get interaction count for a post
postInteractionSchema.statics.countInteractions = async function(postId, interactionType) {
  return await this.countDocuments({ postId, interactionType });
};

// Static method to check if user has interacted with post
postInteractionSchema.statics.hasInteracted = async function(userId, postId, interactionType) {
  const interaction = await this.findOne({ userId, postId, interactionType });
  return !!interaction;
};

const PostInteraction = mongoose.model('PostInteraction', postInteractionSchema);

export default PostInteraction;
