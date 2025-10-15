import mongoose from 'mongoose';

const BabySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  birthDate: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  birthWeight: {
    type: Number,
    min: 0,
    max: 20 // reasonable max in lbs
  },
  birthLength: {
    type: Number,
    min: 0,
    max: 30 // reasonable max in inches
  },
  currentWeight: {
    type: Number,
    min: 0,
    max: 50 // reasonable max in lbs
  },
  currentLength: {
    type: Number,
    min: 0,
    max: 48 // reasonable max in inches
  },
  bloodType: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
    default: null
  },
  allergies: {
    type: String,
    trim: true,
    default: null
  },
  medicalConditions: {
    type: String,
    trim: true,
    default: null
  },
  profileImage: {
    type: String,
    default: null
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: { createdAt: 'dateCreated', updatedAt: 'dateUpdated' }
});

// Create indexes for better query performance
BabySchema.index({ userId: 1 });
BabySchema.index({ birthDate: 1 });

// Virtual field to calculate baby's age
BabySchema.virtual('age').get(function() {
  const birth = new Date(this.birthDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - birth.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const diffWeeks = Math.floor(diffDays / 7);
  const remainingDays = diffDays % 7;
  
  if (diffWeeks > 0) {
    return `${diffWeeks}w ${remainingDays}d`;
  }
  return `${diffDays} days`;
});

// Ensure virtual fields are serialized
BabySchema.set('toJSON', { virtuals: true });
BabySchema.set('toObject', { virtuals: true });

// Export the model
const Baby = mongoose.models.Baby || mongoose.model('Baby', BabySchema);

export default Baby;