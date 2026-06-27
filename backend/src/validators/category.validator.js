const Joi = require('joi');

// Joi schema validating name and description for Category creation
const createCategorySchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500).optional().allow('')
});

module.exports = {
  createCategorySchema
};
