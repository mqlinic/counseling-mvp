const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./config/database');
const User = require('./models/User');
const Counselor = require('./models/Counselor');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com' 
    : 'http://localhost:3000',
  credentials: true
}));
// Behind CRA proxy during dev
app.set('trust proxy', 1);

// Rate limiting - More lenient in development
const isDevelopment = !process.env.NODE_ENV || process.env.NODE_ENV === 'development';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDevelopment ? 500 : 100, // 500 in dev, 100 in production
  message: 'Too many requests from this IP, please try again later. Please wait 15 minutes before trying again.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests',
      message: 'You have exceeded the request limit. Please wait 15 minutes before trying again.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000 - Date.now() / 1000)
    });
  }
});
app.use('/api/', limiter);

console.log(`🛡️ Rate limiting enabled: ${isDevelopment ? '500' : '100'} requests per 15 minutes (${isDevelopment ? 'Development' : 'Production'} mode)`);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/counselors', require('./routes/counselors'));
app.use('/api/email', require('./routes/email'));
app.use('/api/session-notes', require('./routes/sessionNotes'));
app.use('/api/availability', require('./routes/availability'));
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint for monitoring
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    version: '1.0.0'
  });
});

// API status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    message: 'MQlinic API is operational',
    timestamp: new Date().toISOString()
  });
});

// Serve static files from React build
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Auto-seed demo counselors in development so the app has valid IDs
async function ensureDemoCounselors() {
  if (process.env.NODE_ENV === 'production') return;
  try {
    const count = await Counselor.countDocuments();
    if (count >= 2) return;

    const demos = [
      {
        fullName: 'Dr. Sarah Johnson',
        email: 'demo.counselor1@MQlinic.com',
        specialization: ['Anxiety', 'Depression', 'Stress Management'],
        bio: 'Licensed Clinical Psychologist specializing in anxiety and depression.'
      },
      {
        fullName: 'Dr. Michael Chen',
        email: 'demo.counselor2@MQlinic.com',
        specialization: ['Relationship Issues', 'Family Therapy', 'Stress Management'],
        bio: 'Licensed Marriage & Family Therapist focusing on relationships and family stress.'
      }
    ];

    for (const d of demos) {
      let user = await User.findOne({ email: d.email });
      if (!user) {
        user = new User({
          fullName: d.fullName,
          preferredName: d.fullName,
          dateOfBirth: new Date('1985-01-01'),
          email: d.email,
          password: 'Password123!',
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
          hourlyRate: 120,
          bio: d.bio,
          languages: ['English'],
          isActive: true
        });
        await counselor.save();
      }
    }
    console.log('Demo counselors ensured');
  } catch (err) {
    console.error('Failed to seed demo counselors:', err.message);
  }
}

ensureDemoCounselors();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
}); 