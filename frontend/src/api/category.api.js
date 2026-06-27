import axiosInstance from './axiosInstance';

/**
 * Retrieves all categories in the system.
 */
export const getCategories = async () => {
  const response = await axiosInstance.get('/categories');
  return response.data;
};
