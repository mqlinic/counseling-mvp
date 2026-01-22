const mongoose = require('mongoose');
const crypto = require('crypto');

const passwordResetSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 15 * 60 * 1000) // 15 minutes from now
  },
  used: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
passwordResetSchema.index({ email: 1 });
passwordResetSchema.index({ token: 1 });
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired tokens

// Static method to generate a secure token
passwordResetSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Static method to create a password reset request
passwordResetSchema.statics.createResetRequest = async function(email) {
  // Delete any existing reset requests for this email
  await this.deleteMany({ email });
  
  // Generate new token
  const token = this.generateToken();
  
  // Create new reset request
  const resetRequest = new this({
    email,
    token
  });
  
  await resetRequest.save();
  return resetRequest;
};

// Static method to validate and consume a reset token
passwordResetSchema.statics.validateAndConsumeToken = async function(token) {
  const resetRequest = await this.findOne({ 
    token, 
    used: false, 
    expiresAt: { $gt: new Date() } 
  });
  
  if (!resetRequest) {
    return null;
  }
  
  // Mark token as used
  resetRequest.used = true;
  await resetRequest.save();
  
  return resetRequest;
};

module.exports = mongoose.model('PasswordReset', passwordResetSchema);
