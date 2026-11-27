const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getToken = (req) => {
  const h = req.headers.authorization;
  return h && h.startsWith('Bearer ') ? h.split(' ')[1] : null;
};

// Route requires a logged-in user
const protect = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return res.status(401).json({ message: 'Please log in first' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Attach user if a token is present, but don't block guests
const optionalAuth = async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
      req.user = await User.findById(decoded.id);
    } catch {
      /* ignore - treat as guest */
    }
  }
  next();
};

module.exports = { protect, optionalAuth };
