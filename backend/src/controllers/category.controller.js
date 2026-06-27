const { Category, Product } = require('../models');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Retrieves all categories.
 */
const getAll = async (req, res) => {
  const categories = await Category.findAll({
    order: [['name', 'ASC']]
  });
  return sendSuccess(res, 'Categories retrieved successfully', { categories }, 200);
};

/**
 * Creates a new category (admin only).
 */
const create = async (req, res) => {
  const { name, description } = req.body;

  const existingCategory = await Category.findOne({ where: { name } });
  if (existingCategory) {
    const error = new Error('Category with this name already exists.');
    error.statusCode = 400;
    throw error;
  }

  const category = await Category.create({ name, description });
  return sendSuccess(res, 'Category created successfully', { category }, 201);
};

/**
 * Deletes a category (admin only).
 * Performs integrity check first: blocks deletion if there are active products referencing it.
 */
const deleteCategory = async (req, res) => {
  const { id } = req.params;

  const category = await Category.findByPk(id);
  if (!category) {
    const error = new Error('Category not found.');
    error.statusCode = 404;
    throw error;
  }

  // Check if any products are associated with this category (active or inactive)
  const productCount = await Product.count({
    where: {
      categoryId: id
    }
  });

  if (productCount > 0) {
    const error = new Error('Cannot delete category. It contains products.');
    error.statusCode = 400;
    throw error;
  }

  await category.destroy();
  return sendSuccess(res, 'Category deleted successfully', null, 200);
};

module.exports = {
  getAll,
  create,
  delete: deleteCategory
};
