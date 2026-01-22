const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  fullName: {
    type: String,
    required: [true, 'Full legal name is required'],
    trim: true
  },
  preferredName: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  gender: {
    type: String,
    trim: true
  },

  // Location & Nationality
  nationality: {
    type: String,
    trim: true
  },
  country: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  postcode: {
    type: String,
    trim: true
  },

  // Contact Information
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phoneNumber: {
    type: String,
    trim: true
  },

  // Security
  password: {
    type: String,
    required: function() {
      // Password is required only if user is not using Google OAuth
      return !this.googleId;
    },
    minlength: [8, 'Password must be at least 8 characters long']
  },

  // Role & Status
  role: {
    type: String,
    enum: ['user', 'counselor', 'admin'],
    default: 'user'
  },
  isActive: {
    type: Boolean,
    default: true
  },

  // GDPR & Consent
  gdprConsent: {
    type: Boolean,
    required: [true, 'GDPR consent is required'],
    default: false
  },
  gdprConsentDate: {
    type: Date,
    default: Date.now
  },
  informedConsent: {
    type: Boolean,
    required: [true, 'Informed consent is required'],
    default: false
  },
  informedConsentDate: {
    type: Date,
    default: Date.now
  },
  consentWithdrawn: {
    type: Boolean,
    default: false
  },
  consentWithdrawnDate: {
    type: Date
  },

  // Google OAuth
  googleId: {
    type: String,
    sparse: true
  },
  googleEmail: {
    type: String,
    sparse: true
  },
  profileImage: {
    type: String,
    trim: true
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

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get user without password
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

// Method to withdraw consent
userSchema.methods.withdrawConsent = function() {
  this.consentWithdrawn = true;
  this.consentWithdrawnDate = new Date();
  this.gdprConsent = false;
  this.informedConsent = false;
  return this.save();
};

// Method to check if user is 18+
userSchema.methods.isAdult = function() {
  if (!this.dateOfBirth) return false;
  const today = new Date();
  const age = today.getFullYear() - this.dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - this.dateOfBirth.getMonth();
  return age > 18 || (age === 18 && monthDiff >= 0);
};

module.exports = mongoose.model('User', userSchema); 