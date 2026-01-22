const express = require('express');
const { body, query } = require('express-validator');
const Counselor = require('../models/Counselor');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/counselors
// @desc    Get all active counselors with filtering
// @access  Public
router.get('/', [
  query('specialization').optional().isString(),
  query('rating').optional().isFloat({ min: 0, max: 5 }),
  query('maxRate').optional().isFloat({ min: 0 }),
  query('language').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], validate, async (req, res) => {
  try {
    const {
      specialization,
      rating,
      maxRate,
      language,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { isActive: true };

    if (specialization) {
      filter.specialization = { $in: [specialization] };
    }

    if (rating) {
      filter['rating.average'] = { $gte: parseFloat(rating) };
    }

    if (maxRate) {
      filter.hourlyRate = { $lte: parseFloat(maxRate) };
    }

    if (language) {
      filter.languages = { $in: [language] };
    }

    const skip = (page - 1) * limit;

    const counselors = await Counselor.find(filter)
      .populate('user', 'name email phone')
      .sort({ 'rating.average': -1, 'rating.count': -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Counselor.countDocuments(filter);

    res.json({
      counselors,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: skip + counselors.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get counselors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/counselors/ensure-profile
// @desc    Ensure current counselor has a profile; create minimal if missing
// @access  Private (Counselor)
router.post('/ensure-profile', auth, authorize('counselor'), async (req, res) => {
  try {
    let counselor = await Counselor.findOne({ user: req.user._id }).populate('user', 'fullName email');
    if (!counselor) {
      // Default scaffold
      const userEmail = (req.user.email || '').toLowerCase();
      const isMaggieLi = userEmail === 'maggiemeiqili@gmail.com';
      const isJeffLai = userEmail === 'laiyuante1219@gmail.com';
      
      let specialization, bio, experience, degree, institution, year, licenseNumber, hourlyRate;
      
      if (isMaggieLi) {
        specialization = ['Anxiety', 'Depression', 'Stress Management'];
        bio = 'Licensed Clinical Psychologist specializing in anxiety and depression.';
        experience = 8;
        degree = 'PhD';
        institution = 'MQlinic University';
        year = 2012;
        licenseNumber = 'LC10001';
        hourlyRate = 75;
      } else if (isJeffLai) {
        specialization = ['Relationship Issues', 'Family Therapy', 'Stress Management'];
        bio = 'Licensed Marriage & Family Therapist focusing on relationships and family stress.';
        experience = 12;
        degree = 'PhD';
        institution = 'MQlinic University';
        year = 2010;
        licenseNumber = 'LC10002';
        hourlyRate = 75;
      } else {
        specialization = ['Stress Management']; // Use valid enum value
        bio = 'Counselor profile created automatically.';
        experience = 0;
        degree = 'N/A';
        institution = 'N/A';
        year = new Date().getFullYear();
        licenseNumber = 'N/A';
        hourlyRate = 0;
      }
      
      // Set timezone based on counselor location
      let timeZone = 'Asia/Taipei'; // Default for Taiwan
      let languages = ['English'];
      
      if (isMaggieLi) {
        timeZone = 'Asia/Shanghai'; // China timezone
        languages = ['English', 'Mandarin', 'Cantonese'];
      } else if (isJeffLai) {
        timeZone = 'Asia/Taipei'; // Taiwan timezone
        languages = ['English', 'Mandarin', 'Taiwanese'];
      }
      
      counselor = new Counselor({
        user: req.user._id,
        specialization,
        experience,
        education: { degree, institution, year },
        license: { number: licenseNumber, state: 'CA', expiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 5)) },
        hourlyRate,
        bio,
        languages,
        timeZone,
        isActive: true
      });
      await counselor.save();
    }

    const populated = await Counselor.findById(counselor._id)
      .populate('user', 'fullName email');
    res.json({ counselor: populated });
  } catch (err) {
    console.error('ensure-profile error:', err);
    res.status(500).json({ message: 'Failed to prepare counselor profile' });
  }
});

// @route   GET /api/counselors/:id
// @desc    Get counselor by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const counselor = await Counselor.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!counselor) {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    if (!counselor.isActive) {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    res.json({ counselor });
  } catch (error) {
    console.error('Get counselor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/counselors/:id/availability
// @desc    Get counselor availability for a specific date
// @access  Public
router.get('/:id/availability', [
  query('date').isISO8601().withMessage('Valid date is required')
], validate, async (req, res) => {
  try {
    const { date } = req.query;
    const selectedDate = new Date(date);

    const counselor = await Counselor.findById(req.params.id);
    if (!counselor || !counselor.isActive) {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    // Get day of week
    const dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const dayAvailability = counselor.availability[dayOfWeek];

    if (!dayAvailability.available) {
      return res.json({
        available: false,
        message: 'Counselor is not available on this day'
      });
    }

    // Define time slots
    const timeSlots = [
      '09:00-10:00', '10:00-11:00', '11:00-12:00',
      '14:00-15:00', '15:00-16:00', '16:00-17:00',
      '17:00-18:00', '18:00-19:00'
    ];

    // Filter available time slots based on counselor's schedule
    const availableSlots = timeSlots.filter(slot => {
      const [slotStart] = slot.split('-');
      const slotStartTime = new Date(`2000-01-01T${slotStart}:00`);
      const dayStartTime = new Date(`2000-01-01T${dayAvailability.start}:00`);
      const dayEndTime = new Date(`2000-01-01T${dayAvailability.end}:00`);
      
      return slotStartTime >= dayStartTime && slotStartTime < dayEndTime;
    });

    res.json({
      available: true,
      date: selectedDate.toISOString().split('T')[0],
      timeSlots: availableSlots,
      counselorSchedule: {
        start: dayAvailability.start,
        end: dayAvailability.end
      }
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/counselors
// @desc    Create counselor profile (for counselors)
// @access  Private (Counselor)
router.post('/', [
  auth,
  authorize('counselor'),
  body('specialization')
    .isArray({ min: 1 })
    .withMessage('At least one specialization is required'),
  body('specialization.*')
    .isIn([
      'Anxiety', 'Depression', 'Stress Management', 'Relationship Issues',
      'Trauma', 'Grief and Loss', 'Addiction', 'Eating Disorders',
      'PTSD', 'OCD', 'Bipolar Disorder', 'Schizophrenia',
      'Family Therapy', 'Couples Therapy', 'Child and Adolescent',
      'Elderly Care', 'Career Counseling', 'Life Coaching'
    ])
    .withMessage('Invalid specialization'),
  body('experience')
    .isInt({ min: 0 })
    .withMessage('Experience must be a non-negative integer'),
  body('education.degree')
    .notEmpty()
    .withMessage('Degree is required'),
  body('education.institution')
    .notEmpty()
    .withMessage('Institution is required'),
  body('education.year')
    .isInt({ min: 1950, max: new Date().getFullYear() })
    .withMessage('Valid graduation year is required'),
  body('license.number')
    .notEmpty()
    .withMessage('License number is required'),
  body('license.state')
    .notEmpty()
    .withMessage('License state is required'),
  body('license.expiryDate')
    .isISO8601()
    .withMessage('Valid license expiry date is required'),
  body('hourlyRate')
    .isFloat({ min: 0 })
    .withMessage('Hourly rate must be a positive number'),
  body('bio')
    .isLength({ min: 50, max: 1000 })
    .withMessage('Bio must be between 50 and 1000 characters'),
  body('languages')
    .optional()
    .isArray()
    .withMessage('Languages must be an array')
], validate, async (req, res) => {
  try {
    // Check if counselor profile already exists
    const existingCounselor = await Counselor.findOne({ user: req.user._id });
    if (existingCounselor) {
      return res.status(400).json({ message: 'Counselor profile already exists' });
    }

    const counselorData = {
      user: req.user._id,
      ...req.body
    };

    const counselor = new Counselor(counselorData);
    await counselor.save();

    const populatedCounselor = await Counselor.findById(counselor._id)
      .populate('user', 'name email phone');

    res.status(201).json({
      message: 'Counselor profile created successfully',
      counselor: populatedCounselor
    });
  } catch (error) {
    console.error('Create counselor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/counselors/:id
// @desc    Update counselor profile
// @access  Private (Counselor)
router.put('/:id', [
  auth,
  authorize('counselor'),
  body('specialization')
    .optional()
    .isArray({ min: 1 })
    .withMessage('At least one specialization is required'),
  body('hourlyRate')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Hourly rate must be a positive number'),
  body('bio')
    .optional()
    .isLength({ min: 50, max: 1000 })
    .withMessage('Bio must be between 50 and 1000 characters')
], validate, async (req, res) => {
  try {
    const counselor = await Counselor.findById(req.params.id);
    
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Check if user owns this profile
    if (counselor.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const updatedCounselor = await Counselor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'name email phone');

    res.json({
      message: 'Counselor profile updated successfully',
      counselor: updatedCounselor
    });
  } catch (error) {
    console.error('Update counselor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 

// Development helper: seed demo counselors
// NOTE: Only enable in non-production environments
if (process.env.NODE_ENV !== 'production') {
  const User = require('../models/User');

  router.post('/seed-demo', async (req, res) => {
    try {
      // If there are already counselors, skip
      const existing = await Counselor.countDocuments();
      if (existing >= 2) {
        return res.json({ message: 'Counselors already seeded' });
      }

      const demoCounselors = [
        {
          fullName: 'Dr. Sarah Johnson',
          email: 'demo_counselor1@MQlinic.local',
          bio: 'Licensed Clinical Psychologist specializing in anxiety and depression.',
          specialization: ['Anxiety', 'Depression', 'Stress Management'],
          hourlyRate: 70
        },
        {
          fullName: 'Dr. Michael Chen',
          email: 'demo_counselor2@MQlinic.local',
          bio: 'Licensed Marriage & Family Therapist focusing on relationships and family stress.',
          specialization: ['Relationship Issues', 'Family Therapy', 'Stress Management'],
          hourlyRate: 60
        }
      ];

      const created = [];
      for (const d of demoCounselors) {
        let user = await User.findOne({ email: d.email });
        if (!user) {
          user = new User({
            fullName: d.fullName,
            preferredName: d.fullName,
            dateOfBirth: new Date('1985-01-01'),
            email: d.email,
            password: 'Password123!', // hashed by pre-save
            gdprConsent: true,
            informedConsent: true,
            gdprConsentDate: new Date(),
            informedConsentDate: new Date(),
            role: 'counselor',
            isActive: true
          });
          await user.save();
        }

        let counselor = await Counselor.findOne({ user: user._id });
        if (!counselor) {
          counselor = new Counselor({
            user: user._id,
            specialization: d.specialization,
            experience: 8,
            education: { degree: 'PhD', institution: 'MQlinic University', year: 2012 },
            license: { number: 'LC' + Math.floor(Math.random() * 100000), state: 'CA', expiryDate: new Date('2030-01-01') },
            hourlyRate: d.hourlyRate,
            bio: d.bio,
            languages: ['English'],
            isActive: true
          });
          await counselor.save();
        }
        created.push(counselor);
      }

      res.json({ message: 'Seeded demo counselors', counselors: created });
    } catch (err) {
      console.error('Seed counselors error:', err);
      res.status(500).json({ message: 'Failed to seed counselors' });
    }
  });
}