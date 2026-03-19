import mongoose from 'mongoose';
import { ALL_VERIFICATION_STATUSES, VERIFICATION_STATUS_VERIFIED } from '../constants/index.js';

const checkInSchema = new mongoose.Schema({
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
  
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  
  distanceMeters: Number,
  
  verificationStatus: {
    type: String,
    enum: ALL_VERIFICATION_STATUSES,
    default: VERIFICATION_STATUS_VERIFIED
  },
  
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  proofMedia: {
    url: String,
    publicId: String
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
checkInSchema.index({ userId: 1, postId: 1 }, { unique: true });
checkInSchema.index({ postId: 1, createdAt: -1 });
checkInSchema.index({ userId: 1, createdAt: -1 });

const CheckIn = mongoose.model('CheckIn', checkInSchema);

export default CheckIn;
