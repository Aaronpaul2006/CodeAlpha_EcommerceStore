import axiosInstance from './axiosInstance';

/**
 * Retrieves catalog products using pagination, category, price, or sort parameters.
 */
export const getProducts = async (params) => {
  const response = await axiosInstance.get('/products', { params });
  return response.data;
};

/**
 * Retrieves a single active product detail by ID.
 */
export const getProductById = async (id) => {
  const response = await axiosInstance.get(`/products/${id}`);
  return response.data;
};

/**
 * Searches products by search term.
 */
export const searchProducts = async (query) => {
  const response = await axiosInstance.get('/products', { params: { search: query } });
  return response.data;
};

/**
 * Admin creates a new product (using FormData).
 */
export const createProductAdmin = async (formData) => {
  const response = await axiosInstance.post('/products', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

/**
 * Admin updates a product (using FormData).
 */
export const updateProductAdmin = async (id, formData) => {
  const response = await axiosInstance.put(`/products/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

/**
 * Admin soft deletes a product.
 */
export const deleteProductAdmin = async (id) => {
  const response = await axiosInstance.delete(`/products/${id}`);
  return response.data;
};
