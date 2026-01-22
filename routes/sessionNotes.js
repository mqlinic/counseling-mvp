const express = require('express');
const router = express.Router();
const { body, param, query, validationResult } = require('express-validator');
const SessionNote = require('../models/SessionNote');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// @route   POST /api/session-notes
// @desc    Create a new session note
// @access  Private (Counselor, Admin)
router.post('/', [
  auth,
  authorize('counselor', 'admin'),
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('content').trim().notEmpty().withMessage('Note content is required')
    .isLength({ max: 5000 }).withMessage('Note cannot exceed 5000 characters'),
  body('noteType').optional().isIn(['pre-session', 'during-session', 'post-session', 'general'])
    .withMessage('Invalid note type'),
  body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean')
], validate, async (req, res) => {
  try {
    const { bookingId, content, noteType, isPrivate } = req.body;

    // Verify booking exists and get client info
    const booking = await Booking.findById(bookingId).populate('user counselor');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Verify the counselor is authorized for this booking (unless admin)
    if (req.user.role === 'counselor' && booking.counselor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to add notes for this booking' });
    }

    const sessionNote = new SessionNote({
      booking: bookingId,
      client: booking.user._id,
      counselor: req.user._id,
      content,
      noteType: noteType || 'general',
      isPrivate: isPrivate || false
    });

    await sessionNote.save();

    const populatedNote = await SessionNote.findById(sessionNote._id)
      .populate('counselor', 'fullName email')
      .populate('client', 'fullName email')
      .populate('booking', 'date timeSlot');

    res.status(201).json({
      message: 'Note created successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Create session note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/session-notes/booking/:bookingId
// @desc    Get all notes for a specific booking
// @access  Private (Counselor, Admin)
router.get('/booking/:bookingId', [
  auth,
  authorize('counselor', 'admin'),
  param('bookingId').isMongoId().withMessage('Valid booking ID is required')
], validate, async (req, res) => {
  try {
    const { bookingId } = req.params;

    // Verify booking exists
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const notes = await SessionNote.find({ booking: bookingId })
      .populate('counselor', 'fullName email')
      .sort({ createdAt: -1 });

    // Filter notes based on user permissions
    const visibleNotes = notes.filter(note => note.canBeViewedBy(req.user));

    res.json({ notes: visibleNotes });
  } catch (error) {
    console.error('Get booking notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/session-notes/client/:clientId
// @desc    Get all notes for a specific client across all sessions
// @access  Private (Counselor, Admin)
router.get('/client/:clientId', [
  auth,
  authorize('counselor', 'admin'),
  param('clientId').isMongoId().withMessage('Valid client ID is required')
], validate, async (req, res) => {
  try {
    const { clientId } = req.params;

    // Verify client exists
    const client = await User.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const notes = await SessionNote.find({ client: clientId })
      .populate('counselor', 'fullName email')
      .populate('booking', 'date timeSlot status')
      .sort({ createdAt: -1 });

    // Filter notes based on user permissions
    const visibleNotes = notes.filter(note => note.canBeViewedBy(req.user));

    res.json({ notes: visibleNotes });
  } catch (error) {
    console.error('Get client notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/session-notes/:id
// @desc    Get a specific note by ID
// @access  Private (Counselor, Admin)
router.get('/:id', [
  auth,
  authorize('counselor', 'admin'),
  param('id').isMongoId().withMessage('Valid note ID is required')
], validate, async (req, res) => {
  try {
    const note = await SessionNote.findById(req.params.id)
      .populate('counselor', 'fullName email')
      .populate('client', 'fullName email')
      .populate('booking', 'date timeSlot status');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user can view this note
    if (!note.canBeViewedBy(req.user)) {
      return res.status(403).json({ message: 'Not authorized to view this note' });
    }

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/session-notes/:id
// @desc    Update a session note
// @access  Private (Counselor who created it, Admin)
router.put('/:id', [
  auth,
  authorize('counselor', 'admin'),
  param('id').isMongoId().withMessage('Valid note ID is required'),
  body('content').optional().trim().notEmpty().withMessage('Note content cannot be empty')
    .isLength({ max: 5000 }).withMessage('Note cannot exceed 5000 characters'),
  body('noteType').optional().isIn(['pre-session', 'during-session', 'post-session', 'general'])
    .withMessage('Invalid note type'),
  body('isPrivate').optional().isBoolean().withMessage('isPrivate must be a boolean')
], validate, async (req, res) => {
  try {
    const note = await SessionNote.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Only the counselor who created it or admin can edit
    if (req.user.role !== 'admin' && note.counselor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this note' });
    }

    const { content, noteType, isPrivate } = req.body;

    if (content !== undefined) note.content = content;
    if (noteType !== undefined) note.noteType = noteType;
    if (isPrivate !== undefined) note.isPrivate = isPrivate;

    await note.save();

    const updatedNote = await SessionNote.findById(note._id)
      .populate('counselor', 'fullName email')
      .populate('client', 'fullName email')
      .populate('booking', 'date timeSlot status');

    res.json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/session-notes/:id
// @desc    Delete a session note
// @access  Private (Counselor who created it, Admin)
router.delete('/:id', [
  auth,
  authorize('counselor', 'admin'),
  param('id').isMongoId().withMessage('Valid note ID is required')
], validate, async (req, res) => {
  try {
    const note = await SessionNote.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Only the counselor who created it or admin can delete
    if (req.user.role !== 'admin' && note.counselor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this note' });
    }

    await SessionNote.findByIdAndDelete(req.params.id);

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

