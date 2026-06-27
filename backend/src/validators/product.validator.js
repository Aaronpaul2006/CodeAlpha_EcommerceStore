const Joi = require('joi');

// Joi schema validating creation fields for products
const createProductSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().max(2000).required(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).default(0),
  categoryId: Joi.number().integer().positive().required()
});

// Joi schema validating modification fields for products (all optional)
const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(255).optional(),
  description: Joi.string().max(2000).optional(),
  price: Joi.number().positive().optional(),
  stock: Joi.number().integer().min(0).optional(),
  categoryId: Joi.number().integer().positive().optional(),
  isActive: Joi.boolean().optional()
});

module.exports = {
  createProductSchema,
  updateProductSchema
};
