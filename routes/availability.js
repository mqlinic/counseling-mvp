const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const Counselor = require('../models/Counselor');
const { auth, authorize } = require('../middleware/auth');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// @route   GET /api/availability/my-availability
// @desc    Get counselor's own availability
// @access  Private (Counselor)
router.get('/my-availability', [
  auth,
  authorize('counselor', 'admin')
], async (req, res) => {
  try {
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Convert Map to plain object for JSON response
    const availability = {};
    if (counselor.specificAvailability) {
      for (const [date, slots] of counselor.specificAvailability.entries()) {
        availability[date] = slots;
      }
    }

    res.json({ availability });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/availability/set-availability
// @desc    Set/update availability for specific dates
// @access  Private (Counselor)
router.post('/set-availability', [
  auth,
  authorize('counselor', 'admin'),
  body('availability').isObject().withMessage('Availability must be an object'),
], validate, async (req, res) => {
  try {
    const { availability } = req.body; // { "2026-01-12": ["09:00", "10:00", "14:00"] }
    
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Validate date format and time slots
    for (const [date, slots] of Object.entries(availability)) {
      // Validate date format YYYY-MM-DD
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: `Invalid date format: ${date}. Use YYYY-MM-DD` });
      }

      // Validate slots array
      if (!Array.isArray(slots)) {
        return res.status(400).json({ message: `Slots must be an array for date: ${date}` });
      }

      // Validate time format HH:MM
      for (const slot of slots) {
        if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(slot)) {
          return res.status(400).json({ message: `Invalid time format: ${slot}. Use HH:MM` });
        }
      }
    }

    // Update counselor's availability
    counselor.specificAvailability = new Map(Object.entries(availability));
    await counselor.save();

    res.json({ 
      message: 'Availability updated successfully',
      availability 
    });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/availability/add-slots
// @desc    Add time slots to a specific date
// @access  Private (Counselor)
router.post('/add-slots', [
  auth,
  authorize('counselor', 'admin'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format'),
  body('slots').isArray().withMessage('Slots must be an array'),
  body('slots.*').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Each slot must be in HH:MM format')
], validate, async (req, res) => {
  try {
    const { date, slots } = req.body;
    
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Get existing slots or create new array
    const existingSlots = counselor.specificAvailability.get(date) || [];
    
    // Add new slots (avoid duplicates)
    const uniqueSlots = [...new Set([...existingSlots, ...slots])].sort();
    
    counselor.specificAvailability.set(date, uniqueSlots);
    await counselor.save();

    res.json({ 
      message: 'Slots added successfully',
      date,
      slots: uniqueSlots 
    });
  } catch (error) {
    console.error('Add slots error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/availability/remove-slots
// @desc    Remove time slots from a specific date
// @access  Private (Counselor)
router.delete('/remove-slots', [
  auth,
  authorize('counselor', 'admin'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format'),
  body('slots').isArray().withMessage('Slots must be an array')
], validate, async (req, res) => {
  try {
    const { date, slots } = req.body;
    
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Get existing slots
    const existingSlots = counselor.specificAvailability.get(date) || [];
    
    // Remove specified slots
    const remainingSlots = existingSlots.filter(slot => !slots.includes(slot));
    
    if (remainingSlots.length === 0) {
      // Remove the date entirely if no slots left
      counselor.specificAvailability.delete(date);
    } else {
      counselor.specificAvailability.set(date, remainingSlots);
    }
    
    await counselor.save();

    res.json({ 
      message: 'Slots removed successfully',
      date,
      remainingSlots 
    });
  } catch (error) {
    console.error('Remove slots error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/availability/counselor/:email
// @desc    Get public availability for a counselor by email (for booking page)
// @access  Public
router.get('/counselor/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    // Find counselor by user email
    const User = require('../models/User');
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    const counselor = await Counselor.findOne({ user: user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    // Convert Map to plain object
    const availability = {};
    if (counselor.specificAvailability) {
      for (const [date, slots] of counselor.specificAvailability.entries()) {
        availability[date] = slots;
      }
    }

    res.json({ availability });
  } catch (error) {
    console.error('Get counselor availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

