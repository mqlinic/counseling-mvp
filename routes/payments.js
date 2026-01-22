const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { body } = require('express-validator');
const Booking = require('../models/Booking');
const { auth } = require('../middleware/auth');
const validate = require('../middleware/validation');
const { sendPaymentConfirmationEmail } = require('../utils/email');

const router = express.Router();

// @route   POST /api/payments/create-payment-intent
// @desc    Create a payment intent for a booking
// @access  Private
router.post('/create-payment-intent', [
  auth,
  body('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required')
], validate, async (req, res) => {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ message: 'Stripe secret key not configured' });
    }
    const { bookingId } = req.body;

    // Get booking
    const booking = await Booking.findById(bookingId)
      .populate('user', 'fullName email')
      .populate('counselor', 'fullName email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to pay for this booking' });
    }

    // Check if booking is payable (pending or confirmed, but not cancelled/expired)
    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ message: 'This booking is no longer available for payment' });
    }

    // Check if payment is already made
    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Payment already completed' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(booking.amount * 100), // Convert to cents
      currency: booking.currency || 'gbp',
      metadata: {
        bookingId: booking._id.toString(),
        userId: booking.user._id.toString(),
        counselorId: booking.counselor ? booking.counselor._id.toString() : '',
        date: booking.date.toISOString(),
        timeSlot: booking.timeSlot
      },
      description: `Counseling session with ${(booking.counselor && booking.counselor.fullName) || booking.counselorName || 'Counselor'} on ${booking.date.toLocaleDateString()} at ${booking.timeSlot}`
    });

    // Update booking with payment intent ID
    booking.paymentIntentId = paymentIntent.id;
    await booking.save();

    return res.json({
      clientSecret: paymentIntent.client_secret,
      amount: booking.amount,
      currency: booking.currency || 'gbp'
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
});

// @route   POST /api/payments/confirm-payment
// @desc    Confirm payment and update booking status
// @access  Private
router.post('/confirm-payment', [
  auth,
  body('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
  body('paymentIntentId')
    .notEmpty()
    .withMessage('Payment intent ID is required')
], validate, async (req, res) => {
  try {
    const { bookingId, paymentIntentId } = req.body;

    // Get booking
    const booking = await Booking.findById(bookingId)
      .populate('user', 'fullName email')
      .populate('counselor', 'fullName email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to confirm this payment' });
    }

    // Verify payment intent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    // Update booking status
    booking.status = 'paid';
    booking.paymentStatus = 'paid';
    await booking.save();

    // Send confirmation email
    try {
      await sendPaymentConfirmationEmail(booking);
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Don't fail the request if email fails
    }

    res.json({
      message: 'Payment confirmed successfully',
      booking
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhooks
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
      
      case 'charge.refunded':
        await handleRefund(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
});

// Handle successful payment
const handlePaymentSuccess = async (paymentIntent) => {
  try {
    const bookingId = paymentIntent.metadata.bookingId;
    
    const booking = await Booking.findById(bookingId)
      .populate('user', 'name email')
      .populate('counselor', 'name email');

    if (!booking) {
      console.error('Booking not found for payment intent:', paymentIntent.id);
      return;
    }

    // Update booking status
    booking.status = 'paid';
    booking.paymentStatus = 'paid';
    await booking.save();

    // Send confirmation email
    try {
      await sendPaymentConfirmationEmail(booking);
    } catch (emailError) {
      console.error('Email sending error:', emailError);
    }
  } catch (error) {
    console.error('Handle payment success error:', error);
  }
};

// Handle failed payment
const handlePaymentFailure = async (paymentIntent) => {
  try {
    const bookingId = paymentIntent.metadata.bookingId;
    
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      console.error('Booking not found for payment intent:', paymentIntent.id);
      return;
    }

    // Update booking status
    booking.paymentStatus = 'failed';
    await booking.save();
  } catch (error) {
    console.error('Handle payment failure error:', error);
  }
};

// Handle refund
const handleRefund = async (charge) => {
  try {
    const paymentIntentId = charge.payment_intent;
    
    const booking = await Booking.findOne({ paymentIntentId });
    if (!booking) {
      console.error('Booking not found for charge:', charge.id);
      return;
    }

    // Update booking status
    booking.paymentStatus = 'refunded';
    await booking.save();
  } catch (error) {
    console.error('Handle refund error:', error);
  }
};

// @route   POST /api/payments/refund
// @desc    Process refund for a booking
// @access  Private (Admin/Counselor)
router.post('/refund', [
  auth,
  body('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
  body('reason')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Refund reason cannot exceed 200 characters')
], validate, async (req, res) => {
  try {
    const { bookingId, reason } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate('user', 'name email')
      .populate('counselor', 'name email');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is authorized (admin or the counselor)
    if (req.user.role !== 'admin' && 
        booking.counselor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to process refund' });
    }

    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Booking is not paid' });
    }

    if (!booking.paymentIntentId) {
      return res.status(400).json({ message: 'No payment intent found for this booking' });
    }

    // Process refund through Stripe
    const refund = await stripe.refunds.create({
      payment_intent: booking.paymentIntentId,
      reason: 'requested_by_customer',
      metadata: {
        bookingId: booking._id.toString(),
        reason: reason || 'No reason provided'
      }
    });

    // Update booking status
    booking.paymentStatus = 'refunded';
    await booking.save();

    res.json({
      message: 'Refund processed successfully',
      refundId: refund.id,
      booking
    });
  } catch (error) {
    console.error('Process refund error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/payments/history
// @desc    Get user's payment history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Get all paid bookings for the user
    const bookings = await Booking.find({
      user: req.user._id,
      paymentStatus: { $in: ['paid', 'refunded'] }
    })
      .populate('user', 'fullName email')
      .populate('counselor', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments({
      user: req.user._id,
      paymentStatus: { $in: ['paid', 'refunded'] }
    });

    // Calculate total spent
    const totalSpent = await Booking.aggregate([
      {
        $match: {
          user: req.user._id,
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    res.json({
      payments: bookings,
      totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        hasNext: skip + bookings.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/payments/receipt/:bookingId
// @desc    Get receipt for a specific booking
// @access  Private
router.get('/receipt/:bookingId', auth, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate('user', 'fullName email phoneNumber')
      .populate('counselor', 'fullName email phoneNumber');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this receipt' });
    }

    // Check if booking is paid
    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'No receipt available for unpaid booking' });
    }

    res.json({
      receipt: {
        bookingId: booking._id,
        receiptNumber: `MQ-${booking._id.toString().slice(-8).toUpperCase()}`,
        date: booking.date,
        timeSlot: booking.timeSlot,
        duration: booking.duration,
        amount: booking.amount,
        currency: booking.currency.toUpperCase(),
        paymentStatus: booking.paymentStatus,
        paymentDate: booking.createdAt,
        user: booking.user,
        counselor: booking.counselor,
        notes: booking.notes
      }
    });
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 