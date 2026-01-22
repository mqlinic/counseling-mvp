const mongoose = require('mongoose');

const counselorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  specialization: {
    type: [String],
    required: [true, 'At least one specialization is required'],
    enum: [
      'Anxiety', 'Depression', 'Stress Management', 'Relationship Issues',
      'Trauma', 'Grief and Loss', 'Addiction', 'Eating Disorders',
      'PTSD', 'OCD', 'Bipolar Disorder', 'Schizophrenia',
      'Family Therapy', 'Couples Therapy', 'Child and Adolescent',
      'Elderly Care', 'Career Counseling', 'Life Coaching'
    ]
  },
  experience: {
    type: Number,
    required: [true, 'Years of experience is required'],
    min: [0, 'Experience cannot be negative']
  },
  education: {
    degree: {
      type: String,
      required: [true, 'Degree is required']
    },
    institution: {
      type: String,
      required: [true, 'Institution is required']
    },
    year: {
      type: Number,
      required: [true, 'Graduation year is required']
    }
  },
  license: {
    number: {
      type: String,
      required: [true, 'License number is required']
    },
    state: {
      type: String,
      required: [true, 'License state is required']
    },
    expiryDate: {
      type: Date,
      required: [true, 'License expiry date is required']
    }
  },
  hourlyRate: {
    type: Number,
    required: [true, 'Hourly rate is required'],
    min: [0, 'Hourly rate cannot be negative']
  },
  availability: {
    // Optional per-weekday fallback window (kept for convenience)
    monday: { start: { type: String, default: '09:00' }, end: { type: String, default: '18:00' }, available: { type: Boolean, default: true } },
    tuesday: { start: { type: String, default: '09:00' }, end: { type: String, default: '18:00' }, available: { type: Boolean, default: true } },
    wednesday: { start: { type: String, default: '09:00' }, end: { type: String, default: '18:00' }, available: { type: Boolean, default: true } },
    thursday: { start: { type: String, default: '09:00' }, end: { type: String, default: '18:00' }, available: { type: Boolean, default: true } },
    friday: { start: { type: String, default: '09:00' }, end: { type: String, default: '18:00' }, available: { type: Boolean, default: true } },
    saturday: { start: { type: String, default: '10:00' }, end: { type: String, default: '16:00' }, available: { type: Boolean, default: false } },
    sunday: { start: { type: String, default: '10:00' }, end: { type: String, default: '16:00' }, available: { type: Boolean, default: false } }
  },
  // Specific time slots for each date (counselor sets monthly)
  // Example: { '2026-01-12': ['09:00', '10:00', '14:00', '15:00'] }
  // This stores the START time of each 1-hour slot
  specificAvailability: {
    type: Map,
    of: [String],
    default: () => new Map()
  },
  bio: {
    type: String,
    required: [true, 'Bio is required'],
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  languages: {
    type: [String],
    default: ['English']
  },
  timeZone: {
    type: String,
    default: 'Asia/Taipei' // Default timezone for Taiwan-based counselors
  },
  isActive: {
    type: Boolean,
    default: true
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  profileImage: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
counselorSchema.index({ specialization: 1 });
counselorSchema.index({ 'availability.monday.available': 1 });
counselorSchema.index({ rating: -1 });
counselorSchema.index({ isActive: 1 });

// Virtual for formatted experience
counselorSchema.virtual('experienceText').get(function() {
  if (this.experience === 1) {
    return '1 year';
  }
  return `${this.experience} years`;
});

// Method to check if counselor is available on a specific date and time
counselorSchema.methods.isAvailable = function(date, timeSlot) {
  const iso = date.toISOString().split('T')[0];

  // Check specific availability set by counselor
  const slots = this.specificAvailability?.get?.(iso);
  if (Array.isArray(slots) && slots.length > 0) {
    // timeSlot is either "HH:MM" or "HH:MM-HH:MM"
    const startTime = timeSlot.includes('-') ? timeSlot.split('-')[0] : timeSlot;
    return slots.includes(startTime);
  }

  return false; // No availability set for this date
};

// Method to get all available time slots for a specific date
counselorSchema.methods.getAvailableSlots = function(date) {
  const iso = date.toISOString().split('T')[0];
  return this.specificAvailability?.get?.(iso) || [];
};

// Method to update rating
counselorSchema.methods.updateRating = function(newRating) {
  const totalRating = this.rating.average * this.rating.count + newRating;
  this.rating.count += 1;
  this.rating.average = totalRating / this.rating.count;
  return this.save();
};

module.exports = mongoose.model('Counselor', counselorSchema); 