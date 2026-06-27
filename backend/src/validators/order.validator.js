const Joi = require('joi');

// Validator for placing a new order
const placeOrderSchema = Joi.object({
  shippingAddress: Joi.string().min(5).max(1000).required(),
  paymentMode: Joi.string().valid('COD', 'Card').default('COD').optional()
});

// Validator for admin updating the order status
const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled').required()
});

module.exports = {
  placeOrderSchema,
  updateOrderStatusSchema
};
