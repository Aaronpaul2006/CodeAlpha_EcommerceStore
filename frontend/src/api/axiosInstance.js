import axios from 'axios';

// Create an Axios instance with base URL from environment configuration
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: inject the JWT authorization token before requests are sent
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: global handler for expired/invalid tokens (401 status)
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Check if the response returned a 401 Unauthorized status
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized! Logging out and redirecting to login page...');
      
      // Remove authentication storage values
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Trigger a window redirect to sign-in path
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
