const express = require('express');
const router = express.Router();

const productController = require('../controllers/product.controller');
const validate = require('../middleware/validate.middleware');
const upload = require('../middleware/upload.middleware');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');
const { createProductSchema, updateProductSchema } = require('../validators/product.validator');

// Public access routes
router.get('/', productController.getAll);
router.get('/:id', productController.getById);

// Admin-only routes (Verify token + check admin privileges)
// Multer parses multipart text fields into req.body before Joi schema checks run
router.post(
  '/',
  verifyToken,
  isAdmin,
  upload.single('image'),
  validate(createProductSchema),
  productController.create
);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  upload.single('image'),
  validate(updateProductSchema),
  productController.update
);

router.delete('/:id', verifyToken, isAdmin, productController.delete);

module.exports = router;
