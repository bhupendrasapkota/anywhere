import mongoose from 'mongoose';
import {
  ALL_ROLES,
  ROLE_USER,
  ALL_ACCOUNT_STATUSES,
  ACCOUNT_STATUS_ACTIVE,
  ACCOUNT_STATUS_SUSPENDED,
  MIN_USERNAME_LENGTH,
  MAX_USERNAME_LENGTH,
  MAX_DISPLAYNAME_LENGTH,
  MAX_BIO_LENGTH,
  DEFAULT_DISCOVERY_RADIUS_METERS,
  MIN_DISCOVERY_RADIUS_METERS,
  MAX_DISCOVERY_RADIUS_METERS
} from '../constants/index.js';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    minlength: MIN_USERNAME_LENGTH,
    maxlength: MAX_USERNAME_LENGTH
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationCode: String,
  emailVerificationExpires: Date,
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  passwordResetCode: String,
  passwordResetExpires: Date,
  role: {
    type: String,
    enum: ALL_ROLES,
    default: ROLE_USER
  },
  
  profile: {
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: MAX_DISPLAYNAME_LENGTH
    },
    avatar: {
      url: String,
      publicId: String
    },
    bio: {
      type: String,
      maxlength: MAX_BIO_LENGTH
    },
    phone: String
  },
  
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    },
    updatedAt: Date
  },
  
  settings: {
    notificationsEnabled: {
      type: Boolean,
      default: true
    },
    locationSharingEnabled: {
      type: Boolean,
      default: true
    },
    discoveryRadiusMeters: {
      type: Number,
      default: DEFAULT_DISCOVERY_RADIUS_METERS,
      min: MIN_DISCOVERY_RADIUS_METERS,
      max: MAX_DISCOVERY_RADIUS_METERS
    }
  },
  
  stats: {
    postsCount: {
      type: Number,
      default: 0
    },
    eventsCount: {
      type: Number,
      default: 0
    },
    checkInsCount: {
      type: Number,
      default: 0
    },
    reputationScore: {
      type: Number,
      default: 0
    }
  },
  
  accountStatus: {
    type: String,
    enum: ALL_ACCOUNT_STATUSES,
    default: ACCOUNT_STATUS_ACTIVE
  },
  suspendedUntil: Date,
  
  lastLoginAt: Date,
  lastActiveAt: Date,
  refreshToken: String
}, {
  timestamps: true
});

// Indexes
userSchema.index({ 'location.coordinates': '2dsphere' });
userSchema.index({ role: 1 });
userSchema.index({ accountStatus: 1 });
userSchema.index({ accountStatus: 1, lastActiveAt: 1 });

// Virtual for full profile
userSchema.virtual('fullProfile').get(function() {
  return {
    username: this.username,
    displayName: this.profile.displayName,
    avatar: this.profile.avatar,
    bio: this.profile.bio,
    role: this.role,
    stats: this.stats
  };
});

// Method to check if user is active
userSchema.methods.isActive = function() {
  return this.accountStatus === ACCOUNT_STATUS_ACTIVE;
};

// Method to check if suspension is still valid
userSchema.methods.isSuspended = function() {
  if (this.accountStatus === ACCOUNT_STATUS_SUSPENDED && this.suspendedUntil) {
    return new Date() < this.suspendedUntil;
  }
  return this.accountStatus === ACCOUNT_STATUS_SUSPENDED;
};

const User = mongoose.model('User', userSchema);

export default User;
