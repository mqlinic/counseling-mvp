const mongoose = require('mongoose');

const sessionNoteSchema = new mongoose.Schema({
  // References
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  counselor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Note content
  content: {
    type: String,
    required: [true, 'Note content is required'],
    maxlength: [5000, 'Note cannot exceed 5000 characters']
  },
  
  // Note type
  noteType: {
    type: String,
    enum: ['pre-session', 'during-session', 'post-session', 'general'],
    default: 'general'
  },
  
  // Privacy settings
  isPrivate: {
    type: Boolean,
    default: false // If true, only the counselor who wrote it can see it
  },
  
  // Timestamps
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

// Indexes for efficient queries
sessionNoteSchema.index({ booking: 1, createdAt: -1 });
sessionNoteSchema.index({ client: 1, createdAt: -1 });
sessionNoteSchema.index({ counselor: 1, createdAt: -1 });

// Method to check if user can view this note
sessionNoteSchema.methods.canBeViewedBy = function(user) {
  // Admin can view all notes
  if (user.role === 'admin') return true;
  
  // If private, only the counselor who wrote it can view
  if (this.isPrivate) {
    return this.counselor.toString() === user._id.toString();
  }
  
  // Any counselor can view non-private notes
  if (user.role === 'counselor') return true;
  
  return false;
};

module.exports = mongoose.model('SessionNote', sessionNoteSchema);

