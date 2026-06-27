const express = require('express');
const router = express.Router();

const orderController = require('../controllers/order.controller');
const validate = require('../middleware/validate.middleware');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const { placeOrderSchema, updateOrderStatusSchema } = require('../validators/order.validator');

// Secure all endpoints under verifyToken middleware scope
router.use(verifyToken);

router.post('/', validate(placeOrderSchema), orderController.placeOrder);
router.get('/me', orderController.getMyOrders);
router.get('/admin', isAdmin, orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.put('/:id/status', isAdmin, validate(updateOrderStatusSchema), orderController.updateOrderStatus);

module.exports = router;
