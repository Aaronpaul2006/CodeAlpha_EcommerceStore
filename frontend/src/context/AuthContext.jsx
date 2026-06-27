import React, { createContext, useState, useContext, useEffect } from 'react';
import { getMe } from '../api/auth.api';

// Create the Context for authentication
const AuthContext = createContext(null);

/**
 * Authentication Provider component.
 * Restores user state from localStorage on load and provides auth actions.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Log out user, removing credentials from state and local storage, and redirecting.
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Redirect only if the user is not already on login or register pages
    const currentPath = window.location.pathname;
    if (currentPath !== '/login' && currentPath !== '/register') {
      window.location.href = '/login';
    }
  };

  // Restore authenticated state on startup
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Background validation call to verify token freshness
          try {
            const response = await getMe();
            // In backend getMe returns: sendSuccess(res, message, { user: req.user })
            const freshUser = response.data.user;
            setUser(freshUser);
            localStorage.setItem('user', JSON.stringify(freshUser));
          } catch (err) {
            console.error('Session validation failed, clearing token:', err);
            logout();
          }
        }
      } catch (error) {
        console.error('Failed to parse user session storage:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Log in user, storing credentials in state and local storage.
   * 
   * @param {string} jwtToken - User authentication token
   * @param {object} userData - User detail attributes
   */
  const login = (jwtToken, userData) => {
    setToken(jwtToken);
    setUser(userData);
    localStorage.setItem('token', jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Computed properties
  const isAuthenticated = !!token;
  const isAdmin = !!(user && user.role === 'admin');

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, isAuthenticated, isAdmin, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

/**
 * Custom hook to consume the AuthContext safely.
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
