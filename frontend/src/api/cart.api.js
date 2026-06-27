import axiosInstance from './axiosInstance';

/**
 * Retrieves the current customer's shopping cart.
 */
export const getCart = async () => {
  const response = await axiosInstance.get('/cart');
  return response.data;
};

/**
 * Adds a product item to the shopping cart.
 */
export const addToCart = async (productId, quantity = 1) => {
  const response = await axiosInstance.post('/cart/items', { productId, quantity });
  return response.data;
};

/**
 * Updates a specific cart item's quantity.
 */
export const updateCartItem = async (cartItemId, quantity) => {
  const response = await axiosInstance.put(`/cart/items/${cartItemId}`, { quantity });
  return response.data;
};

/**
 * Removes an item from the shopping cart.
 */
export const removeCartItem = async (cartItemId) => {
  const response = await axiosInstance.delete(`/cart/items/${cartItemId}`);
  return response.data;
};

/**
 * Empties all items inside the customer's shopping cart.
 */
export const clearCart = async () => {
  const response = await axiosInstance.delete('/cart');
  return response.data;
};
