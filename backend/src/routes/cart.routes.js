const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cart.controller');
const validate = require('../middleware/validate.middleware');
const { verifyToken } = require('../middleware/auth.middleware');
const { addItemSchema, updateItemSchema } = require('../validators/cart.validator');

// Secure all endpoints under verifyToken middleware scope
router.use(verifyToken);

router.get('/', cartController.getCart);
router.post('/items', validate(addItemSchema), cartController.addItem);
router.put('/items/:cartItemId', validate(updateItemSchema), cartController.updateItem);
router.delete('/items/:cartItemId', cartController.removeItem);
router.delete('/', cartController.clearCart);

module.exports = router;
