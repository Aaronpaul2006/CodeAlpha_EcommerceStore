const { sendError } = require('../utils/response.utils');

/**
 * Validation Middleware generator.
 * Compares req.body with the provided Joi schema with all errors compiled (abortEarly: false).
 * Returns HTTP 400 with structured validation details if check fails.
 * 
 * @param {object} schema - Joi validation schema object
 * @returns {function} Express middleware handler
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return sendError(res, 'Validation Error', 400, errorDetails);
    }
    
    next();
  };
};

module.exports = validate;
