import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Landing Page component.
 */
const Home = () => {
  return (
    <div className="bg-gradient-to-br from-violet-50 via-white to-indigo-50 min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center px-4 py-16">
      <div className="text-center max-w-3xl">
        <span className="text-violet-600 font-semibold tracking-wider uppercase text-sm">Welcome to ShopVibe</span>
        <h1 className="mt-4 text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight">
          Discover a New Way to <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">Shop Online</span>
        </h1>
        <p className="mt-6 text-lg text-gray-505 leading-relaxed">
          Explore curated collections, manage your cart, and secure your purchases. Powered by React, Vite, and Tailwind CSS.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            to="/products"
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-violet-600 hover:bg-violet-750 shadow-lg hover:shadow-xl transition-all"
          >
            Browse Products
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-200 text-base font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition-all"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
