const { sequelize, Order, OrderItem, Product, Cart, CartItem, User } = require('../models');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Places a new order from the user's shopping cart.
 * Uses a Sequelize transaction to ensure ACID consistency during stock updates and cart clearing.
 */
const placeOrder = async (req, res) => {
  const { shippingAddress, paymentMode = 'COD' } = req.body;

  let t;
  try {
    t = await sequelize.transaction();

    // 1. Fetch user's cart including items and associated products
    const cart = await Cart.findOne({
      where: { userId: req.user.id },
      include: [
        {
          model: CartItem,
          include: [Product]
        }
      ],
      transaction: t
    });

    if (!cart || !cart.CartItems || cart.CartItems.length === 0) {
      const error = new Error('Cannot place an order. Your shopping cart is empty.');
      error.statusCode = 400;
      throw error;
    }

    // Filter out inactive products
    const activeItems = cart.CartItems.filter(item => item.Product && item.Product.isActive);
    if (activeItems.length === 0) {
      const error = new Error('Cannot place an order. Your cart items are no longer active.');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify stock levels for each item
    for (const item of activeItems) {
      if (item.Product.stock < item.quantity) {
        const error = new Error(`Insufficient stock for product: "${item.Product.name}". Available: ${item.Product.stock}, requested: ${item.quantity}.`);
        error.statusCode = 400;
        throw error;
      }
    }

    // 3. Compute totalAmount
    let totalAmount = 0;
    for (const item of activeItems) {
      totalAmount += item.quantity * parseFloat(item.Product.price);
    }
    totalAmount = Math.round(totalAmount * 100) / 100;

    // 4. Create the Order
    const order = await Order.create(
      {
        userId: req.user.id,
        totalAmount,
        shippingAddress,
        paymentMode,
        status: 'pending'
      },
      { transaction: t }
    );

    // 5. Create OrderItems and decrement stock levels
    for (const item of activeItems) {
      // Snapshot price inside unitPrice
      await OrderItem.create(
        {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: parseFloat(item.Product.price)
        },
        { transaction: t }
      );

      // Decrement product inventory
      await item.Product.update(
        {
          stock: item.Product.stock - item.quantity
        },
        { transaction: t }
      );
    }

    // 6. Clear shopping cart items
    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction: t
    });

    // Commit all changes
    await t.commit();

    // Fetch created order complete with order items and products for the response
    const completeOrder = await Order.findByPk(order.id, {
      include: [
        {
          model: OrderItem,
          include: [Product]
        }
      ]
    });

    return sendSuccess(res, 'Order placed successfully.', { order: completeOrder }, 201);
  } catch (error) {
    if (t) await t.rollback();
    throw error;
  }
};

/**
 * Retrieves all orders for the authenticated user, newest first.
 */
const getMyOrders = async (req, res) => {
  const orders = await Order.findAll({
    where: { userId: req.user.id },
    include: [
      {
        model: OrderItem,
        include: [
          {
            model: Product,
            attributes: ['id', 'name', 'imageUrl']
          }
        ]
      }
    ],
    order: [['createdAt', 'DESC']]
  });

  return sendSuccess(res, 'Orders retrieved successfully.', { orders }, 200);
};

/**
 * Retrieves details for a specific order. Enforces ownership or admin role security check.
 */
const getOrderById = async (req, res) => {
  const { id } = req.params;

  const order = await Order.findByPk(id, {
    include: [
      {
        model: OrderItem,
        include: [Product]
      }
    ]
  });

  if (!order) {
    const error = new Error('Order not found.');
    error.statusCode = 404;
    throw error;
  }

  // Ensure owner or admin check
  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    const error = new Error('Access denied. You do not own this order.');
    error.statusCode = 403;
    throw error;
  }

  return sendSuccess(res, 'Order retrieved successfully.', { order }, 200);
};

/**
 * Retrieves a list of all orders. (Admin only)
 * Filters: status. Pagination: page, limit.
 */
const getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 12 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.max(1, parseInt(limit, 10));
  const offset = (pageNum - 1) * limitNum;

  const where = {};
  if (status) {
    where.status = status;
  }

  const { count, rows: orders } = await Order.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    limit: limitNum,
    offset,
    include: [
      {
        model: User,
        attributes: ['name', 'email']
      },
      {
        model: OrderItem,
        include: [
          {
            model: Product,
            attributes: ['name', 'imageUrl']
          }
        ]
      }
    ]
  });

  const totalPages = Math.ceil(count / limitNum);

  return res.status(200).json({
    success: true,
    message: 'Orders retrieved successfully.',
    data: { orders },
    pagination: {
      totalItems: count,
      totalPages,
      currentPage: pageNum,
      limit: limitNum
    }
  });
};

/**
 * Updates an order status. (Admin only)
 * Restores product stock levels if transitioning to 'cancelled'.
 */
const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = await Order.findByPk(id, {
    include: [OrderItem]
  });

  if (!order) {
    const error = new Error('Order not found.');
    error.statusCode = 404;
    throw error;
  }

  // Avoid unnecessary query if status is identical
  if (order.status === status) {
    return sendSuccess(res, 'Order status is already set to this value.', { order }, 200);
  }

  let t;
  try {
    t = await sequelize.transaction();

    // Restore inventory if status transitions to cancelled from another state
    if (status === 'cancelled' && order.status !== 'cancelled') {
      for (const item of order.OrderItems) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        if (product) {
          await product.update(
            {
              stock: product.stock + item.quantity
            },
            { transaction: t }
          );
        }
      }
    }

    order.status = status;
    await order.save({ transaction: t });

    await t.commit();
  } catch (error) {
    if (t) await t.rollback();
    throw error;
  }

  // Fetch updated order detail
  const updatedOrder = await Order.findByPk(id, {
    include: [
      {
        model: OrderItem,
        include: [Product]
      }
    ]
  });

  return sendSuccess(res, 'Order status updated successfully.', { order: updatedOrder }, 200);
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
};
