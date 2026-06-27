const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const { verifyToken } = require('../middleware/auth.middleware');
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema
} = require('../validators/auth.validator');

// Public endpoints
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);

// Protected endpoints (require authentication token)
router.get('/me', verifyToken, authController.getMe);
router.put('/profile', verifyToken, validate(updateProfileSchema), authController.updateProfile);
router.put('/change-password', verifyToken, validate(changePasswordSchema), authController.changePassword);

module.exports = router;
