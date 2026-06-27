const { sendError } = require('../utils/response.utils');

/**
 * Global Express error handling middleware.
 * Catches all thrown/passed errors and formats them as standard JSON.
 */
const errorHandler = (err, req, res, next) => {
  // Log the full error to stdout/stderr for logging tools
  console.error('[Error Handler Log]:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // Handle Joi validation errors
  if (err.isJoi || (err.details && Array.isArray(err.details) && err.name === 'ValidationError')) {
    statusCode = 400;
    message = 'Validation Error';
    errors = err.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
  }

  // Handle Sequelize errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    message = 'Database Validation Error';
    errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
  }

  // Hide detailed errors/stack trace in production for security
  if (process.env.NODE_ENV === 'production') {
    if (statusCode === 500) {
      message = 'An unexpected internal server error occurred';
    }
  }

  return sendError(res, message, statusCode, errors);
};

module.exports = errorHandler;
