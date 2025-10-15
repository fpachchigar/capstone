import mongoose from 'mongoose';

const GrowthSchema = new mongoose.Schema({
  babyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Baby',
    required: true
  },
  measurementDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  weight: {
    type: Number,
    min: 0,
    max: 50, // reasonable max in lbs
    required: true
  },
  length: {
    type: Number,
    min: 0,
    max: 48, // reasonable max in inches
    required: true
  },
  headCircumference: {
    type: Number,
    min: 0,
    max: 30 // reasonable max in inches
  },
  
  // Growth percentiles (optional, can be calculated)
  weightPercentile: {
    type: Number,
    min: 0,
    max: 100
  },
  lengthPercentile: {
    type: Number,
    min: 0,
    max: 100
  },
  headCircumferencePercentile: {
    type: Number,
    min: 0,
    max: 100
  },
  
  // Development milestones achieved at this measurement
  milestones: [{
    type: String,
    trim: true
  }],
  
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  measuredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  location: {
    type: String,
    enum: ['home', 'clinic', 'hospital'],
    default: 'home'
  }
}, {
  timestamps: { createdAt: 'dateCreated', updatedAt: 'dateUpdated' }
});

// Create indexes for better query performance
GrowthSchema.index({ babyId: 1, measurementDate: -1 });
GrowthSchema.index({ measurementDate: -1 });

// Export the model
const Growth = mongoose.models.Growth || mongoose.model('Growth', GrowthSchema);

export default Growth;