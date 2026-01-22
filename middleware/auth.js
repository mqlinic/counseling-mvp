const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isFirestoreEnabled, findById: findUserById } = require('../repositories/userRepository');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    let user;
    if (isFirestoreEnabled()) {
      user = await findUserById(decoded.userId);
    } else {
      user = await User.findById(decoded.userId);
    }

    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    if (user.isActive === false) {
      return res.status(401).json({ message: 'User account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'You do not have permission to perform this action' 
      });
    }

    // Counselor whitelist (enforced; uses env or default test email)
    if (roles.includes('counselor')) {
      const raw = process.env.COUNSELOR_WHITELIST || 'maggiemeiqili@gmail.com';
      const allowedEmails = raw
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      const userEmail = (req.user.email || '').toLowerCase();
      if (!allowedEmails.includes(userEmail)) {
        return res.status(403).json({ message: 'Counselor access restricted' });
      }
    }

    next();
  };
};

module.exports = { auth, authorize }; 