import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Shopping Cart Page.
 */
const Cart = () => {
  const { cart, loading: cartLoading, updateQuantity, removeFromCart, clearCart, cartTotal, cartCount } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleQtyChange = async (itemId, currentQty, newQty, stock) => {
    if (newQty <= 0) {
      handleRemove(itemId, 'Item');
      return;
    }

    if (newQty > stock) {
      toast.error(`Cannot update. Only ${stock} units available.`);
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
      toast.success(`${productName} removed.`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove item.');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'WELCOME10') {
      setDiscountPercent(10);
      setPromoApplied(true);
      toast.success('Promo code WELCOME10 applied! 10% discount added.');
    } else {
      toast.error('Invalid promo code. Try "WELCOME10"');
    }
  };

  const handleCheckoutRedirect = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to complete checkout.');
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  const calculateDiscount = () => {
    return (cartTotal * discountPercent) / 100;
  };

  const finalTotal = cartTotal - calculateDiscount();

  const freeShippingThreshold = 1999;
  const shippingProgress = Math.min(100, (cartTotal / freeShippingThreshold) * 100);

  if (!cartLoading && (!cart.items || cart.items.length === 0)) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center py-20">
        <div className="max-w-md mx-auto px-4 text-center bg-white border border-slate-200/80 p-8 rounded-2xl shadow-xs">
          <div className="w-16 h-16 bg-slate-100 text-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🛍️</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-2 tracking-tight">Your Cart is Empty</h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Discover our Scandinavian collection and add timeless minimalist items to your cart.
          </p>
          <Link 
            to="/products" 
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-xs"
          >
            <span>Explore Shop Catalog</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-slate-200/80">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Shopping Cart</span>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Your Bag ({cartCount} {cartCount === 1 ? 'item' : 'items'})
            </h1>
          </div>
          <button 
            onClick={clearCart} 
            className="text-xs font-bold text-slate-400 hover:text-rose-600 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Clear All
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Free Shipping Meter */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs mb-6">
              <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
                <span>
                  {shippingProgress >= 100 ? (
                    <span className="text-emerald-700 font-extrabold">
                      🌿 Unlocked FREE Carbon Neutral Express Shipping!
                    </span>
                  ) : (
                    <span>
                      Add <span className="text-slate-900">{formatPrice(freeShippingThreshold - cartTotal)}</span> more for FREE Express Shipping
                    </span>
                  )}
                </span>
                <span>{Math.round(shippingProgress)}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${shippingProgress}%` }}
                ></div>
              </div>
            </div>

            {cart.items.map((item) => {
              const product = item.Product || {};
              const rawImg = product.imageUrl || '';
              const imageUrl = rawImg.startsWith('http') 
                ? rawImg 
                : (rawImg ? `${backendBase}${rawImg}` : '');
              const isItemUpdating = updatingItemId === item.id;
              
              return (
                <div 
                  key={item.id} 
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs transition-all duration-200 gap-4"
                >
                  <div className="flex items-center gap-4 flex-grow w-full sm:w-auto">
                    <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0 border border-slate-100 p-1">
                      {imageUrl ? (
                        <img src={imageUrl} alt={product.name} className="w-full h-full object-cover rounded-md" />
                      ) : (
                        <span className="text-xl">🛍️</span>
                      )}
                    </div>
                    
                    <div className="min-w-0 flex-grow">
                      <Link 
                        to={`/products/${product.id}`} 
                        className="text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-slate-400 mt-0.5 font-normal">
                        Unit Price: {formatPrice(product.price)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between w-full sm:w-auto gap-6 border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                    {/* Stepper */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                      <button 
                        onClick={() => handleQtyChange(item.id, item.quantity, item.quantity - 1, product.stock)}
                        disabled={isItemUpdating}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/80 font-bold text-xs transition-colors disabled:opacity-30 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-slate-800 select-none">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => handleQtyChange(item.id, item.quantity, item.quantity + 1, product.stock)}
                        disabled={isItemUpdating}
                        className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-200/80 font-bold text-xs transition-colors disabled:opacity-30 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    
                    <span className="text-sm font-extrabold text-slate-900 min-w-[5rem] text-right">
                      {formatPrice(parseFloat(product.price) * item.quantity)}
                    </span>
                    
                    <button 
                      onClick={() => handleRemove(item.id, product.name)}
                      disabled={isItemUpdating}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Remove item"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
            
            <div className="pt-2">
              <Link 
                to="/products" 
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
              >
                <span>← Continue Browsing Catalog</span>
              </Link>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs sticky top-24 space-y-6">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Order Summary</h2>
              
              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Promo (WELCOME10)"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  disabled={promoApplied}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium uppercase focus:bg-white focus:outline-none focus:border-emerald-500 transition-colors disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={promoApplied || !promoCode.trim()}
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl disabled:opacity-40 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {promoApplied ? 'Applied' : 'Apply'}
                </button>
              </form>

              <div className="space-y-3 pt-2 text-xs font-normal text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal ({cartCount} items)</span>
                  <span className="font-bold text-slate-900">{formatPrice(cartTotal)}</span>
                </div>

                {promoApplied && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Promo Discount</span>
                    <span>-{formatPrice(calculateDiscount())}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-700">FREE</span>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-slate-900">Total</span>
                  <span className="text-xl font-extrabold text-slate-900">{formatPrice(finalTotal)}</span>
                </div>
              </div>
              
              <button 
                onClick={handleCheckoutRedirect}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-xs transition-all cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <span>→</span>
              </button>

              <p className="text-[11px] text-center text-slate-400 font-medium">
                🔒 Guaranteed 256-bit encrypted checkout
              </p>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Cart;
