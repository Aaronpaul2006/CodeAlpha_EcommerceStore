const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT token containing the provided payload.
 * 
 * @param {object} payload - Data payload to encode inside the token
 * @returns {string} Signed JSON Web Token
 */
const generateToken = (payload) => {
  const secret = process.env.JWT_SECRET || 'dev_secret_key_1234567890';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  
  return jwt.sign(payload, secret, { expiresIn });
};

module.exports = {
  generateToken
};
