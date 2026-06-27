const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Authentication Token Verification Middleware.
 * Extracts Bearer token, validates its integrity, fetches User attributes (excluding password),
 * and stores user metadata in req.user.
 */
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Access denied. No token provided.');
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'dev_secret_key_1234567890';

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (jwtErr) {
      const error = new Error('Authentication failed. Token is invalid or expired.');
      error.statusCode = 401;
      return next(error);
    }

    // Retrieve user and exclude the password column
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      const error = new Error('User not found.');
      error.statusCode = 401;
      return next(error);
    }

    if (!user.isActive) {
      const error = new Error('Deactivated user account.');
      error.statusCode = 401;
      return next(error);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Admin Access Middleware.
 * Restricts endpoint consumption to users carrying role === 'admin'.
 */
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    const error = new Error('Forbidden. Administrative access required.');
    error.statusCode = 403;
    return next(error);
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin
};
