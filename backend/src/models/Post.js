import mongoose from 'mongoose';
import {
  ALL_POST_TYPES,
  ALL_EVENT_CATEGORIES,
  ALL_MEDIA_TYPES,
  ALL_POST_STATUSES,
  POST_STATUS_ACTIVE,
  POST_TYPE_EVENT,
  ALL_TICKET_PLATFORMS,
  DEFAULT_CURRENCY,
  DEFAULT_VISIBILITY_RADIUS_METERS,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH
} from '../constants/index.js';

const postSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postType: {
    type: String,
    enum: ALL_POST_TYPES,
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
    },
    address: String,
    placeName: String,
    city: String,
    country: String
  },
  
  content: {
    title: {
      type: String,
      required: true,
      maxlength: MAX_TITLE_LENGTH
    },
    description: {
      type: String,
      maxlength: MAX_DESCRIPTION_LENGTH
    },
    media: [{
      mediaType: {
        type: String,
        enum: ALL_MEDIA_TYPES,
        required: true
      },
      url: {
        type: String,
        required: true
      },
      thumbnailUrl: String,
      publicId: String,
      width: Number,
      height: Number,
      duration: Number
    }],
    tags: [String]
  },
  
  event: {
    startTime: Date,
    endTime: Date,
    category: {
      type: String,
      enum: ALL_EVENT_CATEGORIES
    },
    capacity: Number,
    
    staff: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    
    ticketing: {
      enabled: {
        type: Boolean,
        default: false
      },
      price: {
        type: Number,
        min: 0
      },
      currency: {
        type: String,
        default: DEFAULT_CURRENCY
      },
      totalTickets: Number,
      availableTickets: Number,
      ticketPlatformUrl: String,
      ticketPlatformType: {
        type: String,
        enum: ALL_TICKET_PLATFORMS
      }
    }
  },
  
  visibilityRadiusMeters: {
    type: Number,
    default: DEFAULT_VISIBILITY_RADIUS_METERS,
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  
  metrics: {
    viewCount: {
      type: Number,
      default: 0
    },
    uniqueViewCount: {
      type: Number,
      default: 0
    },
    interestedCount: {
      type: Number,
      default: 0
    },
    attendingCount: {
      type: Number,
      default: 0
    },
    checkInCount: {
      type: Number,
      default: 0
    },
    chatMessageCount: {
      type: Number,
      default: 0
    }
  },
  
  status: {
    type: String,
    enum: ALL_POST_STATUSES,
    default: POST_STATUS_ACTIVE
  },
  expiresAt: {
    type: Date,
    required: true
  },
  
  flagCount: {
    type: Number,
    default: 0
  },
  isFlagged: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
postSchema.index({ 'location.coordinates': '2dsphere' });
postSchema.index({ status: 1, expiresAt: 1, 'location.coordinates': '2dsphere' });
postSchema.index({ postType: 1, status: 1, createdAt: -1 });
postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index
postSchema.index({ 'content.tags': 1 });
postSchema.index({ 'content.title': 'text', 'content.description': 'text', 'content.tags': 'text' });

// Virtual for checking if post is expired
postSchema.virtual('isExpired').get(function() {
  return this.expiresAt < new Date();
});

// Method to check if post is active
postSchema.methods.isActivePost = function() {
  return this.status === POST_STATUS_ACTIVE && !this.isExpired;
};

// Pre-save validation for event posts
postSchema.pre('save', async function() {
  if (this.postType === POST_TYPE_EVENT) {
    if (!this.event || !this.event.startTime || !this.event.endTime) {
      throw new Error('Event posts must have startTime and endTime');
    }
  }
});

const Post = mongoose.model('Post', postSchema);

export default Post;
