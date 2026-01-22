const express = require('express');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const {
  isFirestoreEnabled,
  toPublicUser,
  findById: findUserById,
  findOneByEmail: findUserByEmail,
  findOneByGoogleId,
  createOrUpdateGoogleUser,
} = require('../repositories/userRepository');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validation');
const { sendPasswordResetEmail } = require('../utils/email');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('fullName')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('gdprConsent')
    .isBoolean()
    .custom(value => value === true)
    .withMessage('GDPR consent is required'),
  body('informedConsent')
    .isBoolean()
    .custom(value => value === true)
    .withMessage('Informed consent is required')
], validate, async (req, res) => {
  try {
    const { 
      fullName, 
      preferredName, 
      dateOfBirth, 
      gender, 
      nationality, 
      phoneNumber, 
      email, 
      country, 
      city, 
      address,
      postcode,
      password, 
      gdprConsent, 
      informedConsent,
      googleId,
      googleEmail,
      profileImage
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Validate age (must be 18+)
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (age < 18 || (age === 18 && monthDiff < 0)) {
      return res.status(400).json({ message: 'You must be at least 18 years old to register' });
    }

    // Create new user
    const userData = {
      fullName,
      preferredName,
      dateOfBirth: birthDate,
      gender,
      nationality,
      phoneNumber,
      email,
      country,
      city,
      address,
      postcode,
      gdprConsent,
      informedConsent,
      gdprConsentDate: new Date(),
      informedConsentDate: new Date()
    };

    // Add password only if provided (not Google sign-in)
    if (password) {
      userData.password = password;
    }

    // Add Google data if provided
    if (googleId) {
      userData.googleId = googleId;
      userData.googleEmail = googleEmail;
      userData.profileImage = profileImage;
    }

    const user = new User(userData);

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        preferredName: user.preferredName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        nationality: user.nationality,
        country: user.country,
        city: user.city,
        address: user.address,
        postcode: user.postcode,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
], validate, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = isFirestoreEnabled() ? await findUserByEmail(email) : await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if user is active
    if (user.isActive === false) {
      return res.status(400).json({ message: 'Account is deactivated' });
    }

    if (isFirestoreEnabled()) {
      return res.status(400).json({ message: 'Password login not enabled in Firestore mode' });
    }

    // Check password (Mongo only)
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Elevate to counselor role if whitelisted
    try {
      const raw = process.env.COUNSELOR_WHITELIST || '';
      const wl = raw.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
      if (wl.length > 0 && wl.includes((email || '').toLowerCase())) {
        if (user.role !== 'counselor') {
          user.role = 'counselor';
          await user.save();
        }
      }
    } catch (e) {
      // non-fatal
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        preferredName: user.preferredName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        nationality: user.nationality,
        country: user.country,
        city: user.city,
        address: user.address,
        postcode: user.postcode,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    let user;
    if (isFirestoreEnabled()) {
      user = await findUserById(req.user._id || req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json({ user: toPublicUser(user) });
    }
    user = await User.findById(req.user._id);
    res.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        preferredName: user.preferredName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        nationality: user.nationality,
        country: user.country,
        city: user.city,
        address: user.address,
        postcode: user.postcode,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  auth,
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('preferredName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Preferred name must be less than 100 characters'),
  body('phoneNumber')
    .optional()
    .trim()
    .isLength({ min: 10, max: 15 })
    .withMessage('Please provide a valid phone number')
], validate, async (req, res) => {
  try {
    const { 
      fullName, 
      preferredName, 
      phoneNumber, 
      nationality, 
      country, 
      city, 
      address, 
      postcode,
      gender,
      dateOfBirth
    } = req.body;
    const updateFields = {};

    if (fullName) updateFields.fullName = fullName;
    if (preferredName !== undefined) updateFields.preferredName = preferredName;
    if (phoneNumber) updateFields.phoneNumber = phoneNumber;
    if (nationality) updateFields.nationality = nationality;
    if (country) updateFields.country = country;
    if (city) updateFields.city = city;
    if (address !== undefined) updateFields.address = address;
    if (postcode !== undefined) updateFields.postcode = postcode;
    if (gender) updateFields.gender = gender;
    if (dateOfBirth) updateFields.dateOfBirth = dateOfBirth;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateFields,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        preferredName: user.preferredName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        nationality: user.nationality,
        country: user.country,
        city: user.city,
        address: user.address,
        postcode: user.postcode,
        gender: user.gender,
        dateOfBirth: user.dateOfBirth,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', [
  auth,
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters long')
], validate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/withdraw-consent
// @desc    Withdraw GDPR and informed consent
// @access  Private
router.post('/withdraw-consent', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.withdrawConsent();

    res.json({ 
      message: 'Consent withdrawn successfully',
      note: 'Your account will be deactivated. Contact support if you wish to reactivate.'
    });
  } catch (error) {
    console.error('Withdraw consent error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/consent-status
// @desc    Get user consent status
// @access  Private
router.get('/consent-status', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      gdprConsent: user.gdprConsent,
      gdprConsentDate: user.gdprConsentDate,
      informedConsent: user.informedConsent,
      informedConsentDate: user.informedConsentDate,
      consentWithdrawn: user.consentWithdrawn,
      consentWithdrawnDate: user.consentWithdrawnDate
    });
  } catch (error) {
    console.error('Get consent status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/google
// @desc    Google OAuth login/register
// @access  Public
router.post('/google', [
  body('googleId').notEmpty().withMessage('Google ID is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('name').notEmpty().withMessage('Name is required')
], validate, async (req, res) => {
  try {
    console.log('=== Google OAuth Request ===');
    console.log('Request body:', req.body);
    const { googleId, email, name, imageUrl } = req.body;

    let user;
    if (isFirestoreEnabled()) {
      user = await createOrUpdateGoogleUser({ googleId, email, name, imageUrl });
    } else {
      // Fallback to Mongo path
      user = await createOrUpdateGoogleUser({ googleId, email, name, imageUrl });
    }

    const userId = user._id || user.id;

    // Elevate to counselor role if whitelisted (Mongo path)
    try {
      const raw = process.env.COUNSELOR_WHITELIST || '';
      const wl = raw.split(',').map(e => e.trim().toLowerCase()).filter(Boolean);
      if (wl.length > 0 && wl.includes((email || '').toLowerCase())) {
        if (user.role !== 'counselor' && user.save) {
          user.role = 'counselor';
          await user.save();
        }
      }
    } catch (e) {
      // non-fatal
    }
    const token = generateToken(userId);
    const responseUser = isFirestoreEnabled() ? toPublicUser(user) : {
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      preferredName: user.preferredName,
      phoneNumber: user.phoneNumber,
      profileImage: user.profileImage,
      role: user.role
    };

    res.json({
      message: 'Google login successful',
      token,
      user: responseUser,
    });
  } catch (error) {
    console.error('=== Google OAuth Error ===', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Request password reset
// @access  Public
router.post('/forgot-password', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
], validate, async (req, res) => {
  try {
    const { email } = req.body;

    // Check if user exists
    const user = isFirestoreEnabled() ? await findUserByEmail(email) : await User.findOne({ email });
    
    if (!user) {
      // User-friendly message for unregistered emails
      return res.status(400).json({ 
        message: 'No account found with this email address. Please check your email or create a new account.' 
      });
    }

    // Create password reset request
    const resetRequest = await PasswordReset.createResetRequest(email);
    
    // Send password reset email
    try {
      await sendPasswordResetEmail(email, resetRequest.token);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      return res.status(500).json({ 
        message: 'Failed to send reset email. Please try again later.' 
      });
    }

    res.json({ 
      message: 'Password reset link has been sent to your email address.' 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password with token
// @access  Public
router.post('/reset-password', [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
], validate, async (req, res) => {
  try {
    const { token, password } = req.body;

    // Validate and consume the reset token
    const resetRequest = await PasswordReset.validateAndConsumeToken(token);
    
    if (!resetRequest) {
      return res.status(400).json({ 
        message: 'Invalid or expired reset token' 
      });
    }

    // Find the user
    const user = isFirestoreEnabled() ? await findUserByEmail(resetRequest.email) : await User.findOne({ email: resetRequest.email });
    
    if (!user) {
      return res.status(400).json({ 
        message: 'User not found' 
      });
    }

    // Update the user's password
    user.password = password;
    await user.save();

    res.json({ 
      message: 'Password has been reset successfully' 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/validate-reset-token/:token
// @desc    Validate reset token
// @access  Public
router.get('/validate-reset-token/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const resetRequest = await PasswordReset.findOne({ 
      token, 
      used: false, 
      expiresAt: { $gt: new Date() } 
    });

    if (!resetRequest) {
      return res.status(400).json({ 
        valid: false,
        message: 'Invalid or expired reset token' 
      });
    }

    res.json({ 
      valid: true,
      message: 'Token is valid' 
    });
  } catch (error) {
    console.error('Validate reset token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 