import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * ProductCard component to display product details, stock labels, and additions to cart.
 */
const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Resolve the full backend imageUrl, falling back to empty if undefined
  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';
  
  const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation(); // Avoid triggering route details navigate on card click
    
    if (product.stock <= 0) {
      toast.error('Item is out of stock.');
      return;
    }

    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  // Render stock inventory badge
  const renderStockBadge = () => {
    const stock = Number(product.stock);
    if (stock <= 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          Out of Stock
        </span>
      );
    } else if (stock < 5) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
          Only {stock} left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
        In Stock
      </span>
    );
  };

  return (
    <div 
      onClick={() => navigate(`/products/${product.id}`)}
      className="group flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
    >
      {/* Product Image Area */}
      <div className="relative h-56 bg-neutral-50 overflow-hidden flex items-center justify-center border-b border-gray-50">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = ''; // Clear image to trigger fallback gradient look
            }}
          />
        ) : null}

        {/* Fallback visual gradient if no image */}
        {!imageUrl && (
          <div className="w-full h-full bg-gradient-to-tr from-violet-100 to-indigo-50 flex items-center justify-center">
            <svg className="w-12 h-12 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Category Label Overlay */}
        {product.Category?.name && (
          <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm text-neutral-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-neutral-100 shadow-sm">
            {product.Category.name}
          </span>
        )}
      </div>

      {/* Detail Content */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2 mb-2">
            <h3 className="text-base font-bold text-gray-900 line-clamp-1 group-hover:text-violet-600 transition-colors">
              {product.name}
            </h3>
            {renderStockBadge()}
          </div>
          <p className="text-xs text-gray-500 line-clamp-2 mb-4">
            {product.description}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between border-t border-gray-50 pt-4 mb-3">
            <span className="text-lg font-extrabold text-violet-600">
              {formatPrice(product.price)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-45 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow cursor-pointer"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
