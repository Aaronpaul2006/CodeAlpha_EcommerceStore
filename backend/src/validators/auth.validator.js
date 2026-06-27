const Joi = require('joi');

// Schema for registration: validates name, email, and strong password
const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(6)
    .pattern(/[0-9]/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain at least one number.'
    })
});

// Schema for signing in: email and password are required
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Schema for profile modifications: name, address, and phone are optional
const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  address: Joi.string().optional().allow(''),
  phone: Joi.string().optional().allow('')
});

// Schema for password changes: matches min-length rules
const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string()
    .min(6)
    .pattern(/[0-9]/)
    .required()
    .messages({
      'string.pattern.base': 'New password must contain at least one number.'
    })
});

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema
};
