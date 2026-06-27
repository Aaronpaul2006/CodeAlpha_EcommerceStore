import React from 'react';
import { Link } from 'react-router-dom';

/**
 * 404 Route Fallback Page component.
 */
const NotFound = () => {
  return (
    <div className="bg-gradient-to-br from-violet-50 via-white to-indigo-50 min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center px-4 py-16 text-center">
      <div className="max-w-md w-full space-y-4">
        <h1 className="text-6xl font-extrabold text-violet-600 animate-bounce">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Page Not Found</h2>
        <p className="text-sm text-gray-500">
          Sorry, we couldn't find the page you're looking for. It might have been relocated or deleted.
        </p>
        <div className="pt-4">
          <Link 
            to="/" 
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-violet-600 hover:bg-violet-750 transition-all shadow-md"
          >
            Go Back Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
