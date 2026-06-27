const { Product, Category } = require('../models');
const { Op } = require('sequelize');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Retrieves a paginated list of active products.
 * Filters: search (iLike matching on name), categoryId, price bounds.
 * Sort options: price_asc, price_desc, newest.
 */
const getAll = async (req, res) => {
  const { search, categoryId, minPrice, maxPrice, sort, page = 1, limit = 12, includeInactive } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, parseInt(limit, 10));
  const offset = (pageNum - 1) * limitNum;

  // Build the querying filter object (only load active catalog items unless includeInactive is specified)
  const where = {};
  if (includeInactive !== 'true') {
    where.isActive = true;
  }

  // Case-insensitive search using iLike
  if (search) {
    where.name = {
      [Op.iLike]: `%${search}%`
    };
  }

  // Filter by category
  if (categoryId) {
    where.categoryId = parseInt(categoryId, 10);
  }

  // Filter by price range
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = parseFloat(minPrice);
    if (maxPrice) where.price[Op.lte] = parseFloat(maxPrice);
  }

  // Configure sorting
  let order = [['createdAt', 'DESC']];
  if (sort === 'price_asc') {
    order = [['price', 'ASC']];
  } else if (sort === 'price_desc') {
    order = [['price', 'DESC']];
  } else if (sort === 'newest') {
    order = [['createdAt', 'DESC']];
  }

  // Fetch count and list items
  const { count, rows: products } = await Product.findAndCountAll({
    where,
    order,
    limit: limitNum,
    offset,
    include: [
      {
        model: Category,
        attributes: ['name']
      }
    ]
  });

  const totalPages = Math.ceil(count / limitNum);

  return res.status(200).json({
    success: true,
    message: 'Products retrieved successfully.',
    data: { products },
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: pageNum,
      limit: limitNum
    }
  });
};

/**
 * Retrieves a single active product by ID.
 */
const getById = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findOne({
    where: { id, isActive: true },
    include: [
      {
        model: Category,
        attributes: ['name']
      }
    ]
  });

  if (!product) {
    const error = new Error('Product not found or has been deactivated.');
    error.statusCode = 404;
    throw error;
  }

  return sendSuccess(res, 'Product retrieved successfully.', { product }, 200);
};

/**
 * Creates a new product (admin only).
 */
const create = async (req, res) => {
  const { name, description, price, stock, categoryId } = req.body;

  // Confirm Category exists before linking
  const category = await Category.findByPk(categoryId);
  if (!category) {
    const error = new Error('Category not found.');
    error.statusCode = 400;
    throw error;
  }

  // Map file upload path if provided by Multer
  let imageUrl = null;
  if (req.file) {
    imageUrl = `/uploads/images/${req.file.filename}`;
  }

  const product = await Product.create({
    name,
    description,
    price: parseFloat(price),
    stock: parseInt(stock, 10),
    categoryId: parseInt(categoryId, 10),
    imageUrl
  });

  return sendSuccess(res, 'Product created successfully.', { product }, 201);
};

/**
 * Updates product attributes (admin only).
 */
const update = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, categoryId, isActive } = req.body;

  const product = await Product.findByPk(id);
  if (!product) {
    const error = new Error('Product not found.');
    error.statusCode = 404;
    throw error;
  }

  // Check category validity if changed
  if (categoryId !== undefined) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      const error = new Error('Category not found.');
      error.statusCode = 400;
      throw error;
    }
    product.categoryId = parseInt(categoryId, 10);
  }

  if (name !== undefined) product.name = name;
  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = parseFloat(price);
  if (stock !== undefined) product.stock = parseInt(stock, 10);
  if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;

  // Check for newly uploaded file
  if (req.file) {
    product.imageUrl = `/uploads/images/${req.file.filename}`;
  }

  await product.save();

  // Reload to attach parent Category attributes
  const updatedProduct = await Product.findByPk(id, {
    include: [{ model: Category, attributes: ['name'] }]
  });

  return sendSuccess(res, 'Product updated successfully.', { product: updatedProduct }, 200);
};

/**
 * Soft deletes a product (admin only).
 */
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  const product = await Product.findByPk(id);
  if (!product) {
    const error = new Error('Product not found.');
    error.statusCode = 404;
    throw error;
  }

  // Implement soft deletion by disabling isActive flag
  product.isActive = false;
  await product.save();

  return sendSuccess(res, 'Product soft-deleted successfully.', null, 200);
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteProduct
};
