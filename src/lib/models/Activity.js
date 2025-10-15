import mongoose from 'mongoose';

const ActivitySchema = new mongoose.Schema({
  babyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Baby',
    required: true
  },
  type: {
    type: String,
    enum: ['feeding', 'sleep', 'diaper', 'milestone'],
    required: true
  },
  dateTime: {
    type: Date,
    default: Date.now
  },
  
  // Feeding specific fields
  feedingType: {
    type: String,
    enum: ['breast', 'bottle', 'solid'],
    required: function() { return this.type === 'feeding'; }
  },
  amount: {
    type: Number,
    min: 0,
    max: 20, // reasonable max in oz
    required: function() { 
      return this.type === 'feeding' && ['bottle', 'solid'].includes(this.feedingType);
    }
  },
  duration: {
    type: Number,
    min: 0,
    max: 120, // reasonable max in minutes
    required: function() {
      return this.type === 'feeding' && this.feedingType === 'breast';
    }
  },
  side: {
    type: String,
    enum: ['left', 'right', 'both'],
    required: function() {
      return this.type === 'feeding' && this.feedingType === 'breast';
    }
  },
  
  // Sleep specific fields
  startTime: {
    type: String, // stored as "HH:MM" format
    required: function() { return this.type === 'sleep'; }
  },
  endTime: {
    type: String, // stored as "HH:MM" format
  },
  sleepDuration: {
    type: Number, // in minutes
    min: 0,
    max: 1440 // max 24 hours
  },
  sleepQuality: {
    type: String,
    enum: ['good', 'fair', 'poor'],
    default: 'good'
  },
  
  // Diaper specific fields
  diaperType: {
    type: String,
    enum: ['wet', 'dirty', 'both'],
    required: function() { return this.type === 'diaper'; }
  },
  
  // Milestone specific fields
  milestone: {
    type: String,
    trim: true,
    required: function() { return this.type === 'milestone'; }
  },
  description: {
    type: String,
    trim: true
  },
  
  // Common fields
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: { createdAt: 'dateCreated', updatedAt: 'dateUpdated' }
});

// Create compound indexes for better query performance
// Compound indexes on babyId cover single-field queries on babyId as well
ActivitySchema.index({ babyId: 1, dateTime: -1 });
ActivitySchema.index({ babyId: 1, type: 1 });
ActivitySchema.index({ dateTime: -1 });

// Pre-save middleware to calculate sleep duration if not provided
ActivitySchema.pre('save', function(next) {
  if (this.type === 'sleep' && this.startTime && this.endTime && !this.sleepDuration) {
    const start = new Date(`1970-01-01T${this.startTime}`);
    const end = new Date(`1970-01-01T${this.endTime}`);
    let duration = (end - start) / (1000 * 60); // minutes
    
    // Handle overnight sleep
    if (duration < 0) {
      duration += 24 * 60;
    }
    
    this.sleepDuration = duration;
  }
  next();
});

// Export the model
const Activity = mongoose.models.Activity || mongoose.model('Activity', ActivitySchema);

export default Activity;