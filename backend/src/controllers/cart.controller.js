const { Cart, CartItem, Product } = require('../models');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Helper to fetch detailed cart, filter out inactive items, calculate subtotals, and update database.
 */
const getCartDetails = async (userId) => {
  // Find or construct a cart for the user
  const [cart] = await Cart.findOrCreate({
    where: { userId }
  });

  // Fetch all cart items including product details
  const cartItems = await CartItem.findAll({
    where: { cartId: cart.id },
    include: [
      {
        model: Product,
        attributes: ['id', 'name', 'price', 'imageUrl', 'stock', 'isActive']
      }
    ],
    order: [['createdAt', 'ASC']]
  });

  // Partition items into active and inactive products lists
  const activeItems = [];
  const inactiveIds = [];

  for (const item of cartItems) {
    if (item.Product && item.Product.isActive) {
      activeItems.push(item);
    } else {
      inactiveIds.push(item.id);
    }
  }

  // Background sweep: clean up deleted or inactive cart items from database
  if (inactiveIds.length > 0) {
    await CartItem.destroy({
      where: { id: inactiveIds }
    });
  }

  // Calculate cart subtotal (using float conversions for decimal math)
  let subtotal = 0;
  for (const item of activeItems) {
    subtotal += item.quantity * parseFloat(item.Product.price);
  }

  // Round subtotal to standard two decimal places
  subtotal = Math.round(subtotal * 100) / 100;

  return {
    cart: {
      id: cart.id,
      userId: cart.userId,
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
      items: activeItems
    },
    subtotal
  };
};

/**
 * Retrieves the current user's shopping cart.
 */
const getCart = async (req, res) => {
  const cartData = await getCartDetails(req.user.id);
  return sendSuccess(res, 'Cart retrieved successfully.', cartData, 200);
};

/**
 * Adds an item to the shopping cart, updating quantities or creating new entries.
 */
const addItem = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const parsedQty = parseInt(quantity, 10);

  // Validate target product exists and is active
  const product = await Product.findOne({
    where: { id: productId, isActive: true }
  });
  
  if (!product) {
    const error = new Error('Product not found or is currently inactive.');
    error.statusCode = 404;
    throw error;
  }

  // Assert requested quantity doesn't exceed stock limits
  if (parsedQty > product.stock) {
    const error = new Error(`Requested quantity exceeds available stock (${product.stock}).`);
    error.statusCode = 400;
    throw error;
  }

  const [cart] = await Cart.findOrCreate({
    where: { userId: req.user.id }
  });

  // Check if item exists in user's cart
  let cartItem = await CartItem.findOne({
    where: { cartId: cart.id, productId }
  });

  if (cartItem) {
    const targetQty = cartItem.quantity + parsedQty;
    if (targetQty > product.stock) {
      const error = new Error(`Cannot add items. Total cart quantity (${targetQty}) exceeds stock (${product.stock}).`);
      error.statusCode = 400;
      throw error;
    }
    cartItem.quantity = targetQty;
    await cartItem.save();
  } else {
    await CartItem.create({
      cartId: cart.id,
      productId,
      quantity: parsedQty
    });
  }

  const cartData = await getCartDetails(req.user.id);
  return sendSuccess(res, 'Item added to cart successfully.', cartData, 200);
};

/**
 * Updates a cart item's quantity with stock bounds and ownership checks.
 */
const updateItem = async (req, res) => {
  const { cartItemId } = req.params;
  const { quantity } = req.body;
  const parsedQty = parseInt(quantity, 10);

  const cartItem = await CartItem.findByPk(cartItemId, {
    include: [
      {
        model: Product,
        attributes: ['stock', 'isActive']
      },
      {
        model: Cart,
        attributes: ['userId']
      }
    ]
  });

  if (!cartItem) {
    const error = new Error('Cart item not found.');
    error.statusCode = 404;
    throw error;
  }

  // Ownership verification check
  if (cartItem.Cart.userId !== req.user.id) {
    const error = new Error('Access denied. You do not own this cart item.');
    error.statusCode = 403;
    throw error;
  }

  // Verify product validity
  if (!cartItem.Product || !cartItem.Product.isActive) {
    const error = new Error('The product associated with this item is no longer active.');
    error.statusCode = 400;
    throw error;
  }

  // Stock check bounds
  if (parsedQty > cartItem.Product.stock) {
    const error = new Error(`Requested quantity exceeds available stock (${cartItem.Product.stock}).`);
    error.statusCode = 400;
    throw error;
  }

  cartItem.quantity = parsedQty;
  await cartItem.save();

  const cartData = await getCartDetails(req.user.id);
  return sendSuccess(res, 'Cart item updated successfully.', cartData, 200);
};

/**
 * Removes an item from the cart after verifying ownership.
 */
const removeItem = async (req, res) => {
  const { cartItemId } = req.params;

  const cartItem = await CartItem.findByPk(cartItemId, {
    include: [
      {
        model: Cart,
        attributes: ['userId']
      }
    ]
  });

  if (!cartItem) {
    const error = new Error('Cart item not found.');
    error.statusCode = 404;
    throw error;
  }

  // Ownership verification check
  if (cartItem.Cart.userId !== req.user.id) {
    const error = new Error('Access denied. You do not own this cart item.');
    error.statusCode = 403;
    throw error;
  }

  await cartItem.destroy();

  const cartData = await getCartDetails(req.user.id);
  return sendSuccess(res, 'Item removed from cart successfully.', cartData, 200);
};

/**
 * Empties all items inside the current user's shopping cart.
 */
const clearCart = async (req, res) => {
  const [cart] = await Cart.findOrCreate({
    where: { userId: req.user.id }
  });

  await CartItem.destroy({
    where: { cartId: cart.id }
  });

  return sendSuccess(res, 'Shopping cart cleared successfully.', null, 200);
};

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
