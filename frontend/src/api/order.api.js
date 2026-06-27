import axiosInstance from './axiosInstance';

/**
 * Places a checkout order.
 */
export const placeOrder = async (orderData) => {
  const response = await axiosInstance.post('/orders', orderData);
  return response.data;
};

/**
 * Retrieves a list of orders placed by the current user.
 */
export const getMyOrders = async () => {
  const response = await axiosInstance.get('/orders/me');
  return response.data;
};

/**
 * Retrieves specific order details by ID (enforcing ownership checks).
 */
export const getOrderById = async (id) => {
  const response = await axiosInstance.get(`/orders/${id}`);
  return response.data;
};

/**
 * Admin retrieves all customer orders.
 */
export const getAllOrdersAdmin = async () => {
  const response = await axiosInstance.get('/orders/admin');
  return response.data;
};

/**
 * Admin updates order status.
 */
export const updateOrderStatus = async (id, status) => {
  const response = await axiosInstance.put(`/orders/${id}/status`, { status });
  return response.data;
};
