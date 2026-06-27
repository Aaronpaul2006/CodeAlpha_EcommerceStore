import axiosInstance from './axiosInstance';

/**
 * Registers a new user customer account.
 */
export const register = async (data) => {
  const response = await axiosInstance.post('/auth/register', data);
  return response.data;
};

/**
 * Logs in a user.
 */
export const login = async (data) => {
  const response = await axiosInstance.post('/auth/login', data);
  return response.data;
};

/**
 * Fetches the currently logged in user profile.
 */
export const getMe = async () => {
  const response = await axiosInstance.get('/auth/me');
  return response.data;
};

/**
 * Updates the user profile.
 */
export const updateProfile = async (data) => {
  const response = await axiosInstance.put('/auth/profile', data);
  return response.data;
};

/**
 * Changes the user password.
 */
export const changePassword = async (data) => {
  const response = await axiosInstance.put('/auth/change-password', data);
  return response.data;
};
