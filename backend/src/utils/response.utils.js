/**
 * Sends a standardized success JSON response.
 * 
 * @param {object} res - Express response object
 * @param {string} message - Success message
 * @param {any} data - Payload data to send in the response
 * @param {number} statusCode - HTTP status code (default: 200)
 * @returns {object} Express response
 */
const sendSuccess = (res, message = 'Success', data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Sends a standardized error JSON response.
 * 
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {any} errors - Any specific validation errors or error details
 * @returns {object} Express response
 */
const sendError = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors !== null && errors !== undefined) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendError
};
