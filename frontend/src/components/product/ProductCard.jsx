import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import ProductQuickViewModal from './ProductQuickViewModal';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist ProductCard component.
 */
const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Resolve image URL
  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';
  
  const rawImageUrl = product.imageUrl || '';
  const imageUrl = rawImageUrl.startsWith('http') 
    ? rawImageUrl 
    : (rawImageUrl ? `${backendBase}${rawImageUrl}` : '');

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error('Sorry, this item is out of stock.');
      return;
    }
    setIsAdding(true);
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
    setTimeout(() => setIsAdding(false), 500);
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    setIsQuickViewOpen(true);
  };

  const getRating = () => {
    const hash = product.id ? product.id.charCodeAt(0) % 5 : 4;
    return (4.5 + hash * 0.1).toFixed(1);
  };

  return (
    <>
      <div 
        onClick={() => navigate(`/products/${product.id}`)}
        className="group relative flex flex-col bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
      >
        {/* Product Image Box */}
        <div className="relative h-64 bg-[#f8fafc] overflow-hidden flex items-center justify-center">
          {imageUrl && !imageError ? (
            <img 
              src={imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              onError={() => setImageError(true)}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center p-4 text-slate-400">
              <svg className="w-10 h-10 text-slate-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-medium text-slate-400">{product.name}</span>
            </div>
          )}

          {/* Category Tag */}
          {product.Category?.name && (
            <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-slate-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-slate-200/60 shadow-2xs">
              {product.Category.name}
            </span>
          )}

          {/* Quick View Trigger Button */}
          <button
            onClick={handleQuickView}
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 bg-slate-900/90 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-md hover:bg-emerald-400 hover:text-slate-950 transition-all duration-200 cursor-pointer"
          >
            Quick View
          </button>
        </div>

        {/* Card Body */}
        <div className="p-5 flex-grow flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1">
                <span className="text-amber-400 text-xs">★</span>
                <span className="text-xs font-bold text-slate-800">{getRating()}</span>
                <span className="text-[11px] text-slate-400 font-normal">(48)</span>
              </div>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                product.stock > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-600'
              }`}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1 mb-1">
              {product.name}
            </h3>

            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4 font-normal">
              {product.description}
            </p>
          </div>

          <div>
            <div className="flex items-baseline justify-between pt-3 border-t border-slate-100 mb-3">
              <span className="text-base font-extrabold text-slate-900 tracking-tight">
                {formatPrice(product.price)}
              </span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Nordic Certified</span>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0 || isAdding}
              className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs ${
                isAdding 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-900 hover:bg-emerald-400 hover:text-slate-950 text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isAdding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      {/* Quick View Modal */}
      <ProductQuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
};

export default ProductCard;
