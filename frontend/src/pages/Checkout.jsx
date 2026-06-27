import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder as placeOrderApi } from '../api/order.api';
import toast from 'react-hot-toast';

/**
 * Checkout Page.
 * Collects billing details, formats address strings, handles payment options, and executes order transactions.
 */
const Checkout = () => {
  const { cart, loading: cartLoading, cartTotal, cartCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    streetAddress: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    paymentMode: 'COD'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync profile details if available
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

  // Bounce if cart is empty
  useEffect(() => {
    if (!cartLoading && (!cart.items || cart.items.length === 0)) {
      toast.error('Your shopping cart is empty.');
      navigate('/products', { replace: true });
    }
  }, [cart, cartLoading, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.fullName.trim()) tempErrors.fullName = 'Recipient name is required';
    if (!formData.phone.trim()) {
      tempErrors.phone = 'Phone number is required';
    } else if (!/^\+?[0-9\s-]{10,15}$/.test(formData.phone.trim())) {
      tempErrors.phone = 'Enter a valid phone number (10-15 digits)';
    }
    if (!formData.streetAddress.trim()) tempErrors.streetAddress = 'Street address is required';
    if (!formData.city.trim()) tempErrors.city = 'City is required';
    if (!formData.state.trim()) tempErrors.state = 'State is required';
    if (!formData.pinCode.trim()) {
      tempErrors.pinCode = 'PIN/Postal code is required';
    } else if (!/^[0-9A-Za-z\s-]{4,10}$/.test(formData.pinCode.trim())) {
      tempErrors.pinCode = 'Enter a valid PIN/Postal code';
    }
    if (!formData.country.trim()) tempErrors.country = 'Country is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please resolve validation errors.');
      return;
    }

    setIsSubmitting(true);
    try {
      const completeAddress = `${formData.fullName}, ${formData.streetAddress}, ${formData.city}, ${formData.state} - ${formData.pinCode}, ${formData.country} (Phone: ${formData.phone})`;

      const response = await placeOrderApi({
        shippingAddress: completeAddress,
        paymentMode: formData.paymentMode
      });

      // API outputs: { success, message, data: { order } }
      toast.success(response.message || 'Order checked out successfully!');
      
      // Clear local cart context
      await clearCart();

      // Navigate to success page
      navigate(`/order-success/${response.data.order.id}`, { replace: true });
    } catch (err) {
      console.error('Checkout failed:', err);
      const errMsg = err.response?.data?.message || 'Failed to place order. Please try again.';
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-950 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Shipping Form */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-gray-900 border-b border-gray-50 pb-3">Shipping Details</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Recipient Full Name */}
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700">Recipient Name</label>
                <input 
                  id="fullName"
                  name="fullName"
                  type="text" 
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.fullName ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.fullName && <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>}
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-gray-700">Phone Number</label>
                <input 
                  id="phone"
                  name="phone"
                  type="text" 
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>

              {/* Country */}
              <div>
                <label htmlFor="country" className="block text-sm font-semibold text-gray-700">Country</label>
                <input 
                  id="country"
                  name="country"
                  type="text" 
                  value={formData.country}
                  onChange={handleChange}
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.country ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.country && <p className="mt-1 text-xs text-red-500">{errors.country}</p>}
              </div>

              {/* Street Address */}
              <div className="sm:col-span-2">
                <label htmlFor="streetAddress" className="block text-sm font-semibold text-gray-700">Street Address</label>
                <input 
                  id="streetAddress"
                  name="streetAddress"
                  type="text" 
                  value={formData.streetAddress}
                  onChange={handleChange}
                  placeholder="Apartment, building, block, street address"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.streetAddress ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.streetAddress && <p className="mt-1 text-xs text-red-500">{errors.streetAddress}</p>}
              </div>

              {/* City */}
              <div>
                <label htmlFor="city" className="block text-sm font-semibold text-gray-700">City</label>
                <input 
                  id="city"
                  name="city"
                  type="text" 
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.city && <p className="mt-1 text-xs text-red-500">{errors.city}</p>}
              </div>

              {/* State */}
              <div>
                <label htmlFor="state" className="block text-sm font-semibold text-gray-700">State / Region</label>
                <input 
                  id="state"
                  name="state"
                  type="text" 
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Karnataka"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.state ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.state && <p className="mt-1 text-xs text-red-500">{errors.state}</p>}
              </div>

              {/* PIN Code */}
              <div>
                <label htmlFor="pinCode" className="block text-sm font-semibold text-gray-700">PIN / Postal Code</label>
                <input 
                  id="pinCode"
                  name="pinCode"
                  type="text" 
                  value={formData.pinCode}
                  onChange={handleChange}
                  placeholder="560001"
                  className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                    errors.pinCode ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.pinCode && <p className="mt-1 text-xs text-red-500">{errors.pinCode}</p>}
              </div>
            </div>
          </div>

          {/* Payment Method Cards */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-gray-900 border-b border-gray-50 pb-3">Payment Method</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cash on Delivery */}
              <label className="flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-all select-none">
                <input 
                  type="radio" 
                  name="paymentMode" 
                  value="COD"
                  checked={formData.paymentMode === 'COD'}
                  onChange={handleChange}
                  className="w-4 h-4 text-violet-600 focus:ring-violet-500 border-gray-300 mr-4 cursor-pointer"
                />
                <div>
                  <span className="block font-bold text-gray-900 text-sm">Cash on Delivery</span>
                  <span className="block text-xs text-gray-500 mt-0.5">Pay with cash when items arrive.</span>
                </div>
              </label>

              {/* Mock Online Payment */}
              <label className="flex items-center p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-all select-none">
                <input 
                  type="radio" 
                  name="paymentMode" 
                  value="Card"
                  checked={formData.paymentMode === 'Card'}
                  onChange={handleChange}
                  className="w-4 h-4 text-violet-600 focus:ring-violet-500 border-gray-300 mr-4 cursor-pointer"
                />
                <div>
                  <span className="block font-bold text-gray-900 text-sm">Credit / Debit Card</span>
                  <span className="block text-xs text-gray-500 mt-0.5">Pay online using mock cards.</span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-3">Items Summary</h2>
            
            {/* List items */}
            <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
              {cart.items.map((item) => {
                const product = item.Product || {};
                const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';
                return (
                  <div key={item.id} className="flex gap-3 items-center">
                    <div className="w-12 h-12 bg-neutral-50 rounded-lg overflow-hidden border border-gray-100 flex items-center justify-center flex-shrink-0">
                      {imageUrl ? (
                        <img src={imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-violet-100 to-indigo-50 flex items-center justify-center">
                          <svg className="w-4 h-4 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-grow">
                      <span className="block text-xs font-bold text-gray-900 truncate">{product.name}</span>
                      <span className="block text-[11px] text-gray-500 mt-0.5">
                        Qty: {item.quantity} × {formatPrice(product.price)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 text-right">
                      {formatPrice(parseFloat(product.price) * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <hr className="border-gray-50" />

            {/* Calculations */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Subtotal ({cartCount} items)</span>
                <span className="font-semibold text-gray-800">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-600">
                <span>Shipping Fee</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-sm font-extrabold text-gray-950">
                <span>Total Payment</span>
                <span className="text-violet-600 text-base">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-md hover:shadow-lg disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing Checkout...
                </>
              ) : (
                'Place Order'
              )}
            </button>

            <div className="text-center">
              <Link 
                to="/cart" 
                className="text-xs font-semibold text-gray-500 hover:text-violet-600 transition-colors"
              >
                Return to Cart
              </Link>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
};

export default Checkout;
