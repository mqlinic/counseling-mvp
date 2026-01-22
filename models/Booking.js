const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  counselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  counselorName: {
    type: String,
    trim: true
  },
  counselorEmail: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Booking date is required']
  },
  timeSlot: {
    type: String,
    required: [true, 'Time slot is required'],
    validate: {
      validator: function(v) {
        // Validate HH:MM-HH:MM format
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]-([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v);
      },
      message: 'Time slot must be in HH:MM-HH:MM format'
    }
  },
  // Time zone context
  displayTimeZone: { type: String, default: 'Europe/London' },
  clientTimeZone: { type: String, default: 'Europe/London' },
  counselorTimeZone: { type: String, default: 'Europe/London' },
  duration: {
    type: Number,
    default: 60, // minutes
    enum: [30, 60, 90, 120]
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'paid', 'completed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required']
  },
  currency: {
    type: String,
    default: 'gbp'
  },
  meetingLink: {
    type: String,
    default: null
  },
  calendarEventId: {
    type: String,
    default: null
  },
  // Computed times for overlap checks
  startAt: {
    type: Date
  },
  endAt: {
    type: Date
  },
  // UTC canonical times
  startAtUtc: { type: Date },
  endAtUtc: { type: Date },
  notes: {
    type: String,
    maxlength: 500
  },
  cancellationReason: {
    type: String,
    maxlength: 200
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
bookingSchema.index({ date: 1, timeSlot: 1, counselor: 1 });
bookingSchema.index({ user: 1, date: 1 });
bookingSchema.index({ status: 1 });

// Virtual for formatted date
bookingSchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for formatted time
bookingSchema.virtual('formattedTime').get(function() {
  return this.timeSlot;
});

// Method to check if booking is in the past
bookingSchema.methods.isPast = function() {
  const now = new Date();
  const bookingDateTime = new Date(this.date);
  const [hours, minutes] = this.timeSlot.split('-')[0].split(':');
  bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  return bookingDateTime < now;
};

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const bookingDateTime = new Date(this.date);
  const [hours, minutes] = this.timeSlot.split('-')[0].split(':');
  bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  
  // Can cancel up to 24 hours before the appointment
  const cancellationDeadline = new Date(bookingDateTime.getTime() - 24 * 60 * 60 * 1000);
  
  return now < cancellationDeadline && this.status !== 'cancelled';
};

module.exports = mongoose.model('Booking', bookingSchema); 