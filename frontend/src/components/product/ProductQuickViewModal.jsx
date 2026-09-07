import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Product Quick View Modal component.
 */
const ProductQuickViewModal = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  if (!isOpen || !product) return null;

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  const rawImg = product.imageUrl || '';
  const imageUrl = rawImg.startsWith('http') 
    ? rawImg 
    : (rawImg ? `${backendBase}${rawImg}` : '');

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('Item is out of stock.');
      return;
    }
    setIsAdding(true);
    addToCart(product, quantity);
    toast.success(`${quantity}x ${product.name} added to cart!`);
    setTimeout(() => {
      setIsAdding(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200/80 transform transition-all scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image Area */}
          <div className="relative h-64 md:h-full bg-slate-50 flex items-center justify-center overflow-hidden p-4">
            {imageUrl ? (
              <img src={imageUrl} alt={product.name} className="w-full h-full object-cover rounded-xl" />
            ) : (
              <span className="text-4xl">🛍️</span>
            )}
            {product.Category?.name && (
              <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-slate-800 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-slate-200/60">
                {product.Category.name}
              </span>
            )}
          </div>

          {/* Details & Actions */}
          <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
            <div>
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                product.stock > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-600'
              }`}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>

              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mt-2">
                {product.name}
              </h2>

              <div className="text-2xl font-extrabold text-slate-900 tracking-tight mt-3">
                {formatPrice(product.price)}
              </div>

              <p className="text-xs text-slate-500 mt-3 leading-relaxed line-clamp-3 font-normal">
                {product.description}
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              {/* Quantity Picker */}
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-600">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-slate-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Add to Cart CTA */}
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || isAdding}
                className="w-full py-3 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all duration-200 disabled:opacity-40 cursor-pointer shadow-xs"
              >
                {isAdding ? 'Adding...' : `Add to Cart (${formatPrice(parseFloat(product.price) * quantity)})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickViewModal;
