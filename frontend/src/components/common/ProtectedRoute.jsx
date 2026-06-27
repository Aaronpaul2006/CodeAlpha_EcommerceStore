import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

/**
 * Route protection wrapper.
 * Intercepts routing navigation and checks authentication status.
 * Redirects to `/login` if authentication is missing.
 * Redirects to `/` with a toast error if requireAdmin is true but user is not an admin.
 */
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated && requireAdmin && !isAdmin) {
      toast.error('Access denied. Admin role required.');
    }
  }, [isAuthenticated, requireAdmin, isAdmin]);

  // Show a loading indicator during session restoration
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-neutral-900">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Redirect to login if user is unauthenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to unauthorized path/home if admin role is required but missing
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
