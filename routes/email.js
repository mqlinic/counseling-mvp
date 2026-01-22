const express = require('express');
const { sendPaymentConfirmationEmail } = require('../utils/email');
const Booking = require('../models/Booking');
const { auth, authorize } = require('../middleware/auth');
const fetch = require('node-fetch');

const router = express.Router();

// @route   POST /api/email/test
// @desc    Test email functionality
// @access  Public
router.post('/test', async (req, res) => {
  try {
    // This is just for testing - in production, you'd get this from a real booking
    const testBooking = {
      _id: 'test-booking-id',
      user: {
        name: 'Test User',
        email: req.body.email || 'test@example.com'
      },
      counselor: {
        user: {
          name: 'Dr. Jane Smith'
        }
      },
      date: new Date(),
      timeSlot: '14:00-15:00',
      duration: 60,
      amount: 100,
      save: async () => {}
    };

    await sendPaymentConfirmationEmail(testBooking);
    
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ message: 'Failed to send test email' });
  }
});

module.exports = router; 

// --- AI Meeting Summary Endpoint ---
// @route   POST /api/email/meeting-summary
// @desc    Generate AI meeting summary for a booking (counselors only)
// @access  Private (Counselor)
router.post('/meeting-summary', auth, authorize('counselor'), async (req, res) => {
  try {
    const { bookingId, notes } = req.body || {};
    if (!bookingId) {
      return res.status(400).json({ message: 'bookingId is required' });
    }

    const booking = await Booking.findById(bookingId)
      .populate('user', 'fullName email')
      .populate({
        path: 'counselor',
        populate: { path: 'user', select: 'fullName email' }
      });

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Ensure the requester is the counselor for this booking
    if (!booking.counselor || booking.counselor.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to summarize this booking' });
    }

    // Compose context
    const context = {
      date: booking.date,
      timeSlot: booking.timeSlot,
      duration: booking.duration,
      client: booking.user?.fullName || 'Client',
      counselor: booking.counselor?.user?.fullName || 'Counselor',
      counselorNotes: notes || booking.notes || ''
    };

    // Try Gemini first if configured
    let summary = '';
    const sysPrompt = `You are a licensed therapist's assistant. Create a clear, empathetic, and clinically useful summary of a therapy session for the counselor's internal records.
Include:
- Session context (date/time/duration)
- Presenting concerns and key themes
- Interventions/techniques
- Client response and progress markers
- Risks/safeguarding (if any)
- Homework or follow-up
Keep it concise (150-250 words) and avoid PHI beyond first names.`;

    async function tryGemini() {
      if (!process.env.GEMINI_API_KEY) return null;
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=' + process.env.GEMINI_API_KEY;
      const payload = {
        contents: [{
          parts: [{ text: sysPrompt + '\n\nSession Data:\n' + JSON.stringify(context, null, 2) }]
        }]
      };
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) return null;
      const data = await r.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return text || null;
    }

    async function tryOpenAI() {
      if (!process.env.OPENAI_API_KEY) return null;
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: 'Session Data\n' + JSON.stringify(context, null, 2) }
          ],
          temperature: 0.4,
          max_tokens: 400
        })
      });
      if (!r.ok) return null;
      const data = await r.json();
      const text = data?.choices?.[0]?.message?.content;
      return text || null;
    }

    summary = await tryGemini();
    if (!summary) summary = await tryOpenAI();
    if (!summary) summary = 'AI summary service is not configured. Please set GEMINI_API_KEY or OPENAI_API_KEY.';

    return res.json({
      summary,
      booking: {
        id: booking._id,
        user: booking.user?.fullName,
        counselor: booking.counselor?.user?.fullName,
        date: booking.date,
        timeSlot: booking.timeSlot,
      }
    });
  } catch (err) {
    console.error('Meeting summary error:', err);
    return res.status(500).json({ message: 'Failed to generate summary' });
  }
});
