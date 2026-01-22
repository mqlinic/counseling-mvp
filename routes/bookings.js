const express = require('express');
const { body, query } = require('express-validator');
const Booking = require('../models/Booking');
const Counselor = require('../models/Counselor');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const validate = require('../middleware/validation');

const router = express.Router();
const { fromZonedTime } = require('date-fns-tz');

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', [
  auth,
  body('date')
    .isISO8601()
    .withMessage('Valid date is required'),
  body('timeSlot')
    .matches(/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('timeSlot must be HH:MM-HH:MM'),
  body('timeZone')
    .optional()
    .isString()
    .withMessage('timeZone must be a valid IANA zone string'),
  body('duration')
    .optional()
    .isIn([30, 60, 90, 120])
    .withMessage('Duration must be 30, 60, 90, or 120 minutes'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
], validate, async (req, res) => {
  try {
    const { counselorId, counselorName, counselorEmail, date, timeSlot, duration = 60, notes, timeZone } = req.body;
    const selectedDate = new Date(date);

    // Check if date is in the future
    if (selectedDate <= new Date()) {
      return res.status(400).json({ message: 'Booking date must be in the future' });
    }

    // Clean up expired pending bookings (older than 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    try {
      const deleted = await Booking.deleteMany({
        status: 'pending',
        paymentStatus: 'pending',
        createdAt: { $lt: fifteenMinutesAgo }
      });
      if (deleted.deletedCount > 0) {
        console.log(`🗑️ Cleaned up ${deleted.deletedCount} expired pending booking(s)`);
      }
    } catch (cleanupError) {
      console.error('Cleanup error:', cleanupError);
      // Continue even if cleanup fails
    }

    let counselor = null;
    if (counselorId) {
      counselor = await Counselor.findById(counselorId).populate('user', 'fullName email');
      if (!counselor || !counselor.isActive) {
        counselor = null; // allow free-form counselor via email/name
      }
    }
    
    // If no counselor found by ID but we have an email, try to find by email
    if (!counselor && counselorEmail) {
      const user = await User.findOne({ email: counselorEmail.toLowerCase(), role: 'counselor' });
      if (user) {
        counselor = await Counselor.findOne({ user: user._id }).populate('user', 'fullName email');
      }
    }

    // Check if counselor is available on this date and time (only when we have a linked counselor)
    if (counselor && !counselor.isAvailable(selectedDate, timeSlot)) {
      return res.status(400).json({ message: 'Counselor is not available at this time' });
    }

    // Compute start/end times from the provided range
    const [startStr, endStr] = timeSlot.split('-');
    const [sh, sm] = startStr.split(':').map(Number);
    const [eh, em] = endStr.split(':').map(Number);
    // Build local wall time strings and convert to UTC using provided timeZone (default Europe/London)
    const tz = timeZone || 'Europe/London';
    const dateStr = selectedDate.toISOString().slice(0, 10); // YYYY-MM-DD
    const startAtUtc = fromZonedTime(`${dateStr}T${startStr}:00`, tz);
    const endAtUtc = fromZonedTime(`${dateStr}T${endStr}:00`, tz);
    const startAt = new Date(startAtUtc);
    const endAt = new Date(endAtUtc);
    if (!(endAt > startAt)) {
      return res.status(400).json({ message: 'Invalid time range' });
    }

    // If we have a linked counselor, ensure their schedule allows it and no overlaps
    if (counselor) {
      if (!counselor.isAvailable(selectedDate, timeSlot)) {
        return res.status(400).json({ message: 'Counselor is not available at this time' });
      }
      // Only check for confirmed and paid bookings (ignore pending/cancelled)
      const clash = await Booking.findOne({
        counselor: counselor.user._id,
        date: selectedDate,
        status: { $in: ['confirmed', 'paid'] },
        $expr: {
          $and: [
            { $lt: ['$startAt', endAt] },
            { $gt: ['$endAt', startAt] }
          ]
        }
      });
      if (clash) {
        return res.status(400).json({ message: 'This time slot is already booked' });
      }
    }

    // Calculate amount based on duration and hourly rate
    // GBP 75 per hour default
    const defaultRatePerHour = 75;
    const effectiveRate = counselor && counselor.hourlyRate >= 1 ? counselor.hourlyRate : defaultRatePerHour;
    const amount = (effectiveRate * duration) / 60;

    // Cancel ALL existing pending bookings for this user
    // This ensures user can only have 1 pending booking at a time
    // Prevents users from blocking multiple time slots
    try {
      const deleted = await Booking.deleteMany({
        user: req.user._id,
        status: 'pending',
        paymentStatus: 'pending'
      });
      if (deleted.deletedCount > 0) {
        console.log(`🗑️ Cancelled ${deleted.deletedCount} old pending booking(s) for user ${req.user._id}`);
      }
    } catch (cleanupError) {
      console.error('Cleanup pending bookings error:', cleanupError);
      // Continue even if cleanup fails
    }

    // Create booking
    const booking = new Booking({
      user: req.user._id,
      counselor: counselor ? counselor.user._id : undefined,
      counselorName: counselor ? counselor.user?.fullName : counselorName,
      counselorEmail: counselor ? counselor.user?.email : counselorEmail,
      date: selectedDate,
      timeSlot,
      startAt,
      endAt,
      startAtUtc,
      endAtUtc,
      displayTimeZone: tz,
      clientTimeZone: tz,
      counselorTimeZone: counselor ? (counselor.timeZone || 'Europe/London') : tz,
      duration,
      amount,
      notes,
      // Start as pending - only becomes paid after successful payment
      status: 'pending',
      paymentStatus: 'pending'
    });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('user', 'fullName preferredName email phoneNumber dateOfBirth gender nationality country city')
      .populate('counselor', 'fullName email phoneNumber');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    console.error('Create booking error:', error?.stack || error);
    res.status(500).json({ message: error?.message || 'Server error' });
  }
});

// @route   GET /api/bookings
// @desc    Get user's bookings
// @access  Private
router.get('/', [
  auth,
  query('status').optional().isIn(['pending', 'confirmed', 'paid', 'completed', 'cancelled']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], validate, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };
    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'fullName email phoneNumber')
      .populate('counselor', 'fullName email phoneNumber')
      .sort({ date: -1, timeSlot: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: skip + bookings.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'fullName preferredName email phoneNumber dateOfBirth gender nationality country city')
      .populate('counselor', 'fullName email phoneNumber');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is the counselor
    if (booking.user._id.toString() !== req.user._id.toString() && 
        booking.counselor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bookings/:id/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/:id/cancel', [
  auth,
  body('reason')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Cancellation reason cannot exceed 200 characters')
], validate, async (req, res) => {
  try {
    const { reason } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate('user', 'fullName preferredName email phoneNumber dateOfBirth gender nationality country city')
      .populate('counselor', 'fullName email phoneNumber');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({ message: 'Booking cannot be cancelled at this time' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = reason;
    await booking.save();

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/counselor/schedule
// @desc    Get counselor's schedule (for counselors)
// @access  Private (Counselor)
router.get('/counselor/schedule', [
  auth,
  authorize('counselor'),
  query('date').optional().isISO8601(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 })
], validate, async (req, res) => {
  try {
    const { date, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Get counselor profile
    const counselor = await Counselor.findOne({ user: req.user._id });
    if (!counselor) {
      return res.status(404).json({ message: 'Counselor profile not found' });
    }

    const filter = { counselor: req.user._id };
    if (date) {
      const selectedDate = new Date(date);
      const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'fullName preferredName email phoneNumber dateOfBirth gender nationality country city')
      .sort({ date: 1, timeSlot: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: skip + bookings.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get counselor schedule error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/bookings/:id/confirm
// @desc    Confirm a booking (for counselors)
// @access  Private (Counselor)
router.put('/:id/confirm', auth, authorize('counselor'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'fullName preferredName email phoneNumber dateOfBirth gender nationality country city')
      .populate('counselor', 'fullName email phoneNumber');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is the counselor for this booking
    if (booking.counselor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to confirm this booking' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking is not in pending status' });
    }

    booking.status = 'confirmed';
    await booking.save();

    res.json({
      message: 'Booking confirmed successfully',
      booking
    });
  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/bookings/counselor-availability/:email
// @desc    Get booked time slots for a counselor (public - for calendar display)
// @access  Public
router.get('/counselor-availability/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    // Find all confirmed/paid bookings for this counselor
    const bookings = await Booking.find({
      counselorEmail: email,
      status: { $in: ['confirmed', 'paid'] }, // Only confirmed bookings
      date: { $gte: new Date() } // Only future bookings
    }).select('date timeSlot startAtUtc endAtUtc clientTimeZone');

    // Group by date and extract booked time slots
    const bookedSlots = {};
    bookings.forEach(booking => {
      const dateStr = booking.date.toISOString().split('T')[0]; // YYYY-MM-DD
      if (!bookedSlots[dateStr]) {
        bookedSlots[dateStr] = [];
      }
      
      // Extract start time from timeSlot (format: "HH:MM-HH:MM")
      const startTime = booking.timeSlot.split('-')[0]; // "10:00"
      bookedSlots[dateStr].push(startTime);
    });

    res.json({ bookedSlots });
  } catch (error) {
    console.error('Get counselor availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 