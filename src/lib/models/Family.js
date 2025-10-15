import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema({
  // References
  babyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Baby',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    sparse: true, // Some family members might not have user accounts
    index: true
  },
  
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    sparse: true // Not all family members need email
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  avatar: {
    type: String // URL or path to avatar image
  },
  notes: {
    type: String,
    default: ''
  },
  
  // Relationship & Role
  relationship: {
    type: String,
    enum: ['parent', 'grandparent', 'sibling', 'caregiver', 'other'],
    required: true
  },
  role: {
    type: String,
    enum: ['primary_caregiver', 'caregiver', 'viewer'],
    required: true
  },
  
  // Permissions Object
  permissions: {
    view: {
      type: Boolean,
      default: true
    },
    edit: {
      type: Boolean,
      default: false
    },
    delete: {
      type: Boolean,
      default: false
    },
    invite: {
      type: Boolean,
      default: false
    },
    share: {
      type: Boolean,
      default: true
    }
  },
  
  // Status Management
  status: {
    type: String,
    enum: ['active', 'pending', 'inactive'],
    default: 'active'
  },
  inviteStatus: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'accepted'
  },
  
  // Invitation & Activity Tracking
  invitedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  dateInvited: {
    type: Date,
    default: Date.now
  },
  dateJoined: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
familyMemberSchema.index({ babyId: 1, status: 1 });
familyMemberSchema.index({ userId: 1 }, { sparse: true });
familyMemberSchema.index({ email: 1 }, { sparse: true });
familyMemberSchema.index({ relationship: 1, role: 1 });

// Virtual for checking if member is primary caregiver
familyMemberSchema.virtual('isPrimaryCaregiver').get(function() {
  return this.role === 'primary_caregiver';
});

// Virtual for checking if member can manage family
familyMemberSchema.virtual('canManageFamily').get(function() {
  return this.permissions.invite && this.permissions.delete;
});

// Virtual for display name (falls back to email if no name)
familyMemberSchema.virtual('displayName').get(function() {
  return this.name || this.email || 'Unknown Member';
});

// Pre-save middleware to update lastActive when member data changes
familyMemberSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.lastActive = new Date();
  }
  next();
});

// Instance method to check specific permission
familyMemberSchema.methods.hasPermission = function(permission) {
  return this.permissions[permission] === true;
};

// Instance method to grant permission
familyMemberSchema.methods.grantPermission = function(permission) {
  if (this.permissions.hasOwnProperty(permission)) {
    this.permissions[permission] = true;
    this.markModified('permissions');
  }
};

// Instance method to revoke permission
familyMemberSchema.methods.revokePermission = function(permission) {
  if (this.permissions.hasOwnProperty(permission)) {
    this.permissions[permission] = false;
    this.markModified('permissions');
  }
};

// Static method to find active members for a baby
familyMemberSchema.statics.findActiveMembers = function(babyId) {
  return this.find({
    babyId: babyId,
    status: 'active',
    inviteStatus: 'accepted'
  }).populate('userId', 'name email');
};

// Static method to find primary caregiver for a baby
familyMemberSchema.statics.findPrimaryCaregiver = function(babyId) {
  return this.findOne({
    babyId: babyId,
    role: 'primary_caregiver',
    status: 'active',
    inviteStatus: 'accepted'
  }).populate('userId', 'name email');
};

// Static method to count family members by baby
familyMemberSchema.statics.countMembersByBaby = function(babyId) {
  return this.countDocuments({
    babyId: babyId,
    status: 'active',
    inviteStatus: 'accepted'
  });
};

const FamilyMember = mongoose.models.FamilyMember || mongoose.model('FamilyMember', familyMemberSchema);

export default FamilyMember;