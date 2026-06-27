import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

/**
 * Common Navigation Bar.
 * Displays logo, core pages, user identity links, dynamic cart badge, and login/logout state triggers.
 */
const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { itemsCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo Section */}
          <div className="flex-shrink-0 flex items-center">
            <Link 
              to="/" 
              className="text-2xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent hover:opacity-90 transition-opacity"
            >
              ⚡ ShopVibe
            </Link>
          </div>

          {/* Navigation Route Directory Links */}
          <div className="hidden sm:flex sm:space-x-8">
            <Link 
              to="/" 
              className="text-gray-600 hover:text-violet-600 px-3 py-2 text-sm font-medium transition-colors"
            >
              Home
            </Link>
            <Link 
              to="/products" 
              className="text-gray-600 hover:text-violet-600 px-3 py-2 text-sm font-medium transition-colors"
            >
              Products
            </Link>
            {user?.role === 'admin' && (
              <Link 
                to="/admin" 
                className="text-rose-600 hover:text-rose-700 px-3 py-2 text-sm font-medium transition-colors"
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* Shopping Cart & Authentication Control Triggers */}
          <div className="flex items-center space-x-6">
            
            {/* Cart Icon Link */}
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-violet-600 transition-colors">
              <span className="sr-only">View shopping cart</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {itemsCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-violet-600 rounded-full animate-pulse">
                  {itemsCount}
                </span>
              )}
            </Link>

            {/* Authentication Buttons (Context Dependent) */}
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/profile" 
                  className="text-sm font-medium text-gray-750 hover:text-violet-600 transition-colors"
                >
                  Hi, {user?.name || 'User'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-violet-600 hover:bg-violet-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 shadow-sm transition-all"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-sm font-medium text-gray-600 hover:text-violet-600 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-violet-600 hover:bg-violet-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 shadow-sm transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
