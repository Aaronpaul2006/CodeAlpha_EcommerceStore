const express = require('express');
const router = express.Router();

const categoryController = require('../controllers/category.controller');
const validate = require('../middleware/validate.middleware');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const { createCategorySchema } = require('../validators/category.validator');

// Public catalog routes
router.get('/', categoryController.getAll);

// Admin-only management routes
router.post('/', verifyToken, isAdmin, validate(createCategorySchema), categoryController.create);
router.delete('/:id', verifyToken, isAdmin, categoryController.delete);

module.exports = router;
