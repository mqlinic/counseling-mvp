const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Counselor = require('../models/Counselor');
const Booking = require('../models/Booking');
const SessionNote = require('../models/SessionNote');

// @route   GET /api/admin/stats
// @desc    Get overview statistics
// @access  Private (Admin only)
router.get('/stats', [auth, authorize('admin')], async (req, res) => {
  try {
    const totalClients = await User.countDocuments({ role: 'user' });
    const totalCounselors = await User.countDocuments({ role: 'counselor' });
    const totalBookings = await Booking.countDocuments();
    const upcomingBookings = await Booking.countDocuments({
      date: { $gte: new Date() },
      status: { $in: ['confirmed', 'paid'] }
    });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    
    // Calculate total revenue
    const revenueResult = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Calculate revenue this month
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthRevenueResult = await Booking.aggregate([
      { 
        $match: { 
          paymentStatus: 'paid',
          createdAt: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthRevenue = monthRevenueResult.length > 0 ? monthRevenueResult[0].total : 0;

    res.json({
      totalClients,
      totalCounselors,
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      totalRevenue,
      monthRevenue
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/clients
// @desc    Get all clients with pagination
// @access  Private (Admin only)
router.get('/clients', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const filter = { role: 'user' };
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const clients = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    // Get booking counts for each client
    const clientsWithStats = await Promise.all(
      clients.map(async (client) => {
        const bookingCount = await Booking.countDocuments({ user: client._id });
        const lastBooking = await Booking.findOne({ user: client._id })
          .sort({ date: -1 })
          .select('date');
        
        return {
          ...client.toObject(),
          bookingCount,
          lastBooking: lastBooking?.date || null
        };
      })
    );

    res.json({
      clients: clientsWithStats,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/counselors
// @desc    Get all counselors with pagination
// @access  Private (Admin only)
router.get('/counselors', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const filter = { role: 'counselor' };
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const counselors = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    // Get booking counts and counselor details
    const counselorsWithStats = await Promise.all(
      counselors.map(async (counselor) => {
        const counselorProfile = await Counselor.findOne({ user: counselor._id });
        const bookingCount = await Booking.countDocuments({ counselor: counselor._id });
        const completedCount = await Booking.countDocuments({ 
          counselor: counselor._id, 
          status: 'completed' 
        });
        const upcomingCount = await Booking.countDocuments({ 
          counselor: counselor._id,
          date: { $gte: new Date() },
          status: { $in: ['confirmed', 'paid'] }
        });
        
        return {
          ...counselor.toObject(),
          specializations: counselorProfile?.specializations || [],
          bookingCount,
          completedCount,
          upcomingCount
        };
      })
    );

    res.json({
      counselors: counselorsWithStats,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get counselors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/bookings
// @desc    Get all bookings with pagination
// @access  Private (Admin only)
router.get('/bookings', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '', type = '' } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    
    if (status) {
      filter.status = status;
    }

    if (type === 'upcoming') {
      filter.date = { $gte: new Date() };
      filter.status = { $in: ['confirmed', 'paid'] };
    } else if (type === 'past') {
      filter.$or = [
        { date: { $lt: new Date() } },
        { status: { $in: ['completed', 'cancelled'] } }
      ];
    }

    const bookings = await Booking.find(filter)
      .populate('user', 'fullName email phoneNumber')
      .populate('counselor', 'fullName email')
      .sort({ date: -1, timeSlot: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/invoices
// @desc    Get all invoices/payments
// @access  Private (Admin only)
router.get('/invoices', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 20, paymentStatus = '' } = req.query;
    const skip = (page - 1) * limit;

    const filter = {};
    
    if (paymentStatus) {
      filter.paymentStatus = paymentStatus;
    }

    const invoices = await Booking.find(filter)
      .populate('user', 'fullName email')
      .populate('counselor', 'fullName email')
      .select('user counselor date timeSlot amount currency paymentStatus paymentIntentId status createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      invoices,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/session-notes
// @desc    Get all session notes
// @access  Private (Admin only)
router.get('/session-notes', [auth, authorize('admin')], async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const notes = await SessionNote.find()
      .populate('client', 'fullName email')
      .populate('counselor', 'fullName email')
      .populate('booking', 'date timeSlot')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await SessionNote.countDocuments();

    res.json({
      notes,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get session notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate/deactivate)
// @access  Private (Admin only)
router.put('/users/:id/status', [auth, authorize('admin')], async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = isActive;
    await user.save();

    res.json({ message: 'User status updated successfully', user });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
