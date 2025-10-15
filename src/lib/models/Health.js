import mongoose from 'mongoose';

const HealthSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recordDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  recordType: {
    type: String,
    enum: ['daily_check', 'appointment', 'medication', 'symptom'],
    required: true
  },
  
  // Daily check-in fields
  moodRating: {
    type: Number,
    min: 1,
    max: 5,
    required: function() { return this.recordType === 'daily_check'; }
  },
  energyLevel: {
    type: Number,
    min: 1,
    max: 5,
    required: function() { return this.recordType === 'daily_check'; }
  },
  painLevel: {
    type: Number,
    min: 0,
    max: 10
  },
  sleepQuality: {
    type: Number,
    min: 1,
    max: 5
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  
  // Physical symptoms
  symptoms: [{
    type: String,
    trim: true
  }],
  
  // Breastfeeding specific
  breastfeedingIssues: [{
    type: String,
    trim: true
  }],
  pumpingSessions: {
    type: Number,
    min: 0,
    max: 20
  },
  
  // Medication tracking
  medication: {
    type: String,
    trim: true,
    required: function() { return this.recordType === 'medication'; }
  },
  dosage: {
    type: String,
    trim: true
  },
  medicationTime: {
    type: String // stored as "HH:MM" format
  },
  
  // Appointment tracking
  appointmentType: {
    type: String,
    enum: ['postpartum_check', 'lactation', 'mental_health', 'general'],
    required: function() { return this.recordType === 'appointment'; }
  },
  provider: {
    type: String,
    trim: true
  },
  appointmentDate: {
    type: Date
  },
  
  // General fields
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'low'
  },
  resolved: {
    type: Boolean,
    default: false
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: {
    type: Date
  }
}, {
  timestamps: { createdAt: 'dateCreated', updatedAt: 'dateUpdated' }
});

// Create indexes for better query performance
HealthSchema.index({ userId: 1, recordDate: -1 });
HealthSchema.index({ recordType: 1 });
HealthSchema.index({ appointmentDate: 1 });

// Export the model
const Health = mongoose.models.Health || mongoose.model('Health', HealthSchema);

export default Health;