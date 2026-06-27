const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { generateToken } = require('../utils/jwt.utils');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Register a new user.
 * Returns the created user object (excluding password) and a signed JWT.
 */
const register = async (req, res) => {
  const { name, email, password, address, phone } = req.body;

  // Prevent duplicate registration
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    const error = new Error('A user with this email address already exists.');
    error.statusCode = 400;
    throw error;
  }

  // Create the database record (beforeCreate hook hashes the password)
  const user = await User.create({
    name,
    email,
    password,
    address,
    phone
  });

  const userData = user.toJSON();
  const token = generateToken({ id: user.id, email: user.email, role: user.role });

  return sendSuccess(res, 'User registered successfully', { user: userData, token }, 201);
};

/**
 * Authenticate credentials.
 * Returns the matched user object (excluding password) and a signed JWT.
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  // Search user by email
  const user = await User.findOne({ where: { email } });
  if (!user || !user.isActive) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  // Assert password match
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  const userData = user.toJSON();
  const token = generateToken({ id: user.id, email: user.email, role: user.role });

  return sendSuccess(res, 'Logged in successfully', { user: userData, token }, 200);
};

/**
 * Retrieves the currently logged-in user profile.
 */
const getMe = async (req, res) => {
  // req.user has already been set by the verifyToken middleware (with password excluded)
  return sendSuccess(res, 'User profile retrieved successfully', { user: req.user }, 200);
};

/**
 * Updates profile metadata fields (name, address, phone).
 */
const updateProfile = async (req, res) => {
  const { name, address, phone } = req.body;
  
  const user = await User.findByPk(req.user.id);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  // Conditionally assign updated inputs
  if (name !== undefined) user.name = name;
  if (address !== undefined) user.address = address;
  if (phone !== undefined) user.phone = phone;

  await user.save();

  const updatedUser = user.toJSON();
  return sendSuccess(res, 'Profile updated successfully', { user: updatedUser }, 200);
};

/**
 * Verifies current password and updates it to the new password.
 */
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Fetch full user record to retrieve the password hash
  const user = await User.findByPk(req.user.id);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  // Validate existing credentials
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    const error = new Error('Incorrect current password.');
    error.statusCode = 400;
    throw error;
  }

  // Set new password (beforeUpdate hook will re-hash it automatically)
  user.password = newPassword;
  await user.save();

  return sendSuccess(res, 'Password changed successfully', null, 200);
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword
};
