const Joi = require('joi');

// Schema for adding items to the cart
const addItemSchema = Joi.object({
  productId: Joi.string().uuid().required(),
  quantity: Joi.number().integer().min(1).default(1).optional()
});

// Schema for updating a cart item's quantity
const updateItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required()
});

module.exports = {
  addItemSchema,
  updateItemSchema
};
