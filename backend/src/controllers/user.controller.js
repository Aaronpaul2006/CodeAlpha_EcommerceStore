const { User, Order } = require('../models');
const { sendSuccess } = require('../utils/response.utils');

/**
 * Administrative controller to list all registered users with their order count and order histories.
 */
const getAllUsers = async (req, res) => {
  const users = await User.findAll({
    attributes: ['id', 'name', 'email', 'role', 'isActive', 'createdAt'],
    include: [
      {
        model: Order,
        attributes: ['id', 'totalAmount', 'status', 'createdAt'] // Fetch basic order details
      }
    ],
    order: [['createdAt', 'DESC']]
  });

  // Map order attributes onto each user response record
  const mappedUsers = users.map((user) => {
    const jsonUser = user.toJSON();
    jsonUser.orderCount = user.Orders ? user.Orders.length : 0;
    // Sort recent orders descending by date
    jsonUser.recentOrders = (user.Orders || []).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    delete jsonUser.Orders; // Remove raw orders association
    return jsonUser;
  });

  return sendSuccess(res, 'Users retrieved successfully', { users: mappedUsers }, 200);
};

/**
 * Administrative controller to toggle user active status.
 * Employs a safety guard to prevent admins from deactivating their own session.
 */
const toggleUserActive = async (req, res) => {
  const { id } = req.params;

  if (id === req.user.id) {
    const error = new Error('You cannot deactivate your own administrative account.');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findByPk(id);
  if (!user) {
    const error = new Error('User not found.');
    error.statusCode = 404;
    throw error;
  }

  // Toggle active flag
  user.isActive = !user.isActive;
  await user.save();

  return sendSuccess(
    res, 
    `User account ${user.isActive ? 'activated' : 'deactivated'} successfully.`, 
    { user: { id: user.id, name: user.name, isActive: user.isActive } }, 
    200
  );
};

module.exports = {
  getAllUsers,
  toggleUserActive
};
