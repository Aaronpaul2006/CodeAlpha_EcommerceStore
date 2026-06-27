import axiosInstance from './axiosInstance';

/**
 * Admin retrieves all registered user accounts.
 */
export const getAllUsersAdmin = async () => {
  const response = await axiosInstance.get('/users');
  return response.data;
};

/**
 * Admin toggles user account active status.
 */
export const toggleUserActiveAdmin = async (id) => {
  const response = await axiosInstance.put(`/users/${id}/deactivate`);
  return response.data;
};
