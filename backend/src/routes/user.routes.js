const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

// Apply auth verify token and admin role checks
router.use(verifyToken);
router.use(isAdmin);

router.get('/', userController.getAllUsers);
router.put('/:id/deactivate', userController.toggleUserActive);

module.exports = router;
