import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * Shopping Cart Page.
 * Displays item list with thumbnails, quantity buttons bounded by inventory stock, and checkout summary sheets.
 */
const Cart = () => {
  const { cart, loading: cartLoading, updateQuantity, removeFromCart, clearCart, cartTotal, cartCount } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [updatingItemId, setUpdatingItemId] = useState(null);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const handleQtyChange = async (itemId, currentQty, newQty, stock) => {
    if (newQty <= 0) {
      handleRemove(itemId, 'Item');
      return;
    }

    if (newQty > stock) {
      toast.error(`Cannot update. Only ${stock} units are available in stock.`);
      return;
    }

    setUpdatingItemId(itemId);
    try {
      await updateQuantity(itemId, newQty);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update quantity.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemove = async (itemId, productName) => {
    setUpdatingItemId(itemId);
    try {
      await removeFromCart(itemId);
      toast.error(`${productName} removed from cart.`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove item.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleCheckoutRedirect = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed to checkout.');
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  // Render empty state if cart has no items
  if (!cartLoading && (!cart.items || cart.items.length === 0)) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        {/* Shopping bag SVG illustration */}
        <div className="w-20 h-20 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added any products to your cart yet.</p>
        <Link 
          to="/products" 
          className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-md hover:shadow-lg cursor-pointer"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-950 mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Items Listing */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => {
            const product = item.Product || {};
            const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';
            const isItemUpdating = updatingItemId === item.id;
            
            return (
              <div 
                key={item.id} 
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl shadow-sm gap-4 hover:shadow-md transition-shadow"
              >
                {/* Product Detail Group */}
                <div className="flex items-center gap-4 flex-grow w-full sm:w-auto">
                  <div className="w-20 h-20 bg-neutral-50 border border-gray-100 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 relative">
                    {imageUrl ? (
                      <img 
                        src={imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-violet-100 to-indigo-50 flex items-center justify-center">
                        <svg className="w-6 h-6 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    {isItemUpdating && (
                      <div className="absolute inset-0 bg-white/70 flex items-center justify-center backdrop-blur-[1px]">
                        <svg className="animate-spin h-5 w-5 text-violet-600" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  
                  <div className="min-w-0 flex-grow">
                    <Link 
                      to={`/products/${product.id}`} 
                      className="text-base font-bold text-gray-900 hover:text-violet-600 transition-colors line-clamp-1"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Unit Price: {formatPrice(product.price)}
                    </p>
                  </div>
                </div>
                
                {/* Controls and Price Subtotals */}
                <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-8 border-t sm:border-t-0 border-gray-100 pt-3 sm:pt-0">
                  {/* Quantity Controls */}
                  <div className="flex items-center border border-gray-300 rounded-xl bg-white shadow-sm overflow-hidden">
                    <button 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.quantity - 1, product.stock)}
                      disabled={isItemUpdating}
                      className="px-3 py-1.5 text-gray-500 hover:text-violet-600 font-extrabold transition-colors disabled:opacity-30 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-2 font-bold text-gray-800 text-sm select-none min-w-[1.5rem] text-center">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => handleQtyChange(item.id, item.quantity, item.quantity + 1, product.stock)}
                      disabled={isItemUpdating}
                      className="px-3 py-1.5 text-gray-500 hover:text-violet-600 font-extrabold transition-colors disabled:opacity-30 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  
                  {/* Line Total */}
                  <span className="text-base font-extrabold text-gray-950 min-w-[5.5rem] text-right">
                    {formatPrice(parseFloat(product.price) * item.quantity)}
                  </span>
                  
                  {/* Remove Action */}
                  <button 
                    onClick={() => handleRemove(item.id, product.name)}
                    disabled={isItemUpdating}
                    className="text-rose-500 hover:text-rose-600 p-2 border border-transparent hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
          
          {/* Footer controls */}
          <div className="flex justify-between items-center pt-4">
            <button 
              onClick={clearCart} 
              className="text-sm font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl transition-all cursor-pointer"
            >
              Clear Cart
            </button>
            <Link 
              to="/products" 
              className="text-sm font-semibold text-violet-600 hover:text-violet-700 transition-colors flex items-center gap-1.5"
            >
              &larr; Continue Shopping
            </Link>
          </div>
        </div>

        {/* Right Column: Sticky Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm sticky top-6 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-3">Order Summary</h2>
            
            <div className="space-y-4">
              {/* Detailed items count */}
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs text-gray-500">
                    <span className="truncate max-w-[200px]">{item.Product?.name}</span>
                    <span className="font-semibold text-gray-700">x{item.quantity}</span>
                  </div>
                ))}
              </div>
              <hr className="border-gray-50" />
              
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-bold text-gray-900">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span className="font-bold text-green-600">Free</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between text-base font-extrabold text-gray-950">
                <span>Total Amount</span>
                <span className="text-violet-600 text-lg">{formatPrice(cartTotal)}</span>
              </div>
            </div>
            
            <button 
              onClick={handleCheckoutRedirect}
              className="w-full inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              Proceed to Checkout
            </button>

            <div className="text-center">
              <Link 
                to="/products" 
                className="text-xs font-semibold text-gray-500 hover:text-violet-600 transition-colors"
              >
                Or Continue Shopping
              </Link>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Cart;
