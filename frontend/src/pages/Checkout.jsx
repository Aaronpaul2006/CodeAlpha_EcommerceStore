import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { placeOrder as placeOrderApi } from '../api/order.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Checkout Page.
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

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || ''
      }));
    }
  }, [user]);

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
      tempErrors.phone = 'Enter a valid phone number';
    }
    if (!formData.streetAddress.trim()) tempErrors.streetAddress = 'Street address is required';
    if (!formData.city.trim()) tempErrors.city = 'City is required';
    if (!formData.state.trim()) tempErrors.state = 'State is required';
    if (!formData.pinCode.trim()) tempErrors.pinCode = 'PIN/Postal code is required';
    if (!formData.country.trim()) tempErrors.country = 'Country is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please complete all required shipping fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const completeAddress = `${formData.fullName}, ${formData.streetAddress}, ${formData.city}, ${formData.state} - ${formData.pinCode}, ${formData.country} (Phone: ${formData.phone})`;

      const response = await placeOrderApi({
        shippingAddress: completeAddress,
        paymentMode: formData.paymentMode
      });

      toast.success(response.message || 'Order checked out successfully!');
      await clearCart();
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
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 pb-4 border-b border-slate-200/80">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Checkout Process</span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Shipping & Payment</h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
              <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">1. Delivery Address</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-xs font-bold text-slate-600 mb-1">Recipient Name</label>
                  <input 
                    id="fullName"
                    name="fullName"
                    type="text" 
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.fullName ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-rose-500">{errors.fullName}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                  <input 
                    id="phone"
                    name="phone"
                    type="text" 
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="9876543210"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.phone ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>}
                </div>

                {/* Country */}
                <div>
                  <label htmlFor="country" className="block text-xs font-bold text-slate-600 mb-1">Country</label>
                  <input 
                    id="country"
                    name="country"
                    type="text" 
                    value={formData.country}
                    onChange={handleChange}
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.country ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.country && <p className="mt-1 text-xs text-rose-500">{errors.country}</p>}
                </div>

                {/* Street */}
                <div className="sm:col-span-2">
                  <label htmlFor="streetAddress" className="block text-xs font-bold text-slate-600 mb-1">Street Address</label>
                  <input 
                    id="streetAddress"
                    name="streetAddress"
                    type="text" 
                    value={formData.streetAddress}
                    onChange={handleChange}
                    placeholder="Apartment, suite, unit, building, street address"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.streetAddress ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.streetAddress && <p className="mt-1 text-xs text-rose-500">{errors.streetAddress}</p>}
                </div>

                {/* City */}
                <div>
                  <label htmlFor="city" className="block text-xs font-bold text-slate-600 mb-1">City</label>
                  <input 
                    id="city"
                    name="city"
                    type="text" 
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Bengaluru"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.city ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.city && <p className="mt-1 text-xs text-rose-500">{errors.city}</p>}
                </div>

                {/* State */}
                <div>
                  <label htmlFor="state" className="block text-xs font-bold text-slate-600 mb-1">State / Province</label>
                  <input 
                    id="state"
                    name="state"
                    type="text" 
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Karnataka"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.state ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.state && <p className="mt-1 text-xs text-rose-500">{errors.state}</p>}
                </div>

                {/* PIN Code */}
                <div>
                  <label htmlFor="pinCode" className="block text-xs font-bold text-slate-600 mb-1">Postal / PIN Code</label>
                  <input 
                    id="pinCode"
                    name="pinCode"
                    type="text" 
                    value={formData.pinCode}
                    onChange={handleChange}
                    placeholder="560001"
                    className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                      errors.pinCode ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {errors.pinCode && <p className="mt-1 text-xs text-rose-500">{errors.pinCode}</p>}
                </div>
              </div>
            </div>

            {/* Payment Options */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">2. Payment Options</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex items-center p-4 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-400 transition-all select-none">
                  <input 
                    type="radio" 
                    name="paymentMode" 
                    value="COD"
                    checked={formData.paymentMode === 'COD'}
                    onChange={handleChange}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 mr-4 cursor-pointer"
                  />
                  <div>
                    <span className="block font-bold text-slate-900 text-xs">Cash on Delivery</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">Pay upon delivery doorstep.</span>
                  </div>
                </label>

                <label className="flex items-center p-4 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-400 transition-all select-none">
                  <input 
                    type="radio" 
                    name="paymentMode" 
                    value="Card"
                    checked={formData.paymentMode === 'Card'}
                    onChange={handleChange}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 mr-4 cursor-pointer"
                  />
                  <div>
                    <span className="block font-bold text-slate-900 text-xs">Credit / Debit Card</span>
                    <span className="block text-[11px] text-slate-400 mt-0.5">Instant online payment gateway.</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs sticky top-24 space-y-6">
              <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Order Summary</h2>
              
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {cart.items.map((item) => {
                  const product = item.Product || {};
                  const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';
                  return (
                    <div key={item.id} className="flex gap-3 items-center">
                      <div className="w-10 h-10 bg-slate-50 rounded-lg overflow-hidden border border-slate-100 flex items-center justify-center flex-shrink-0">
                        {imageUrl ? (
                          <img src={imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xs">🛍️</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-grow">
                        <span className="block text-xs font-bold text-slate-900 truncate">{product.name}</span>
                        <span className="block text-[10px] text-slate-400">
                          {item.quantity} × {formatPrice(product.price)}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-900 text-right">
                        {formatPrice(parseFloat(product.price) * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4 text-xs font-normal text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal ({cartCount} items)</span>
                  <span className="font-bold text-slate-900">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Express Delivery</span>
                  <span className="font-bold text-emerald-700">FREE</span>
                </div>
                <div className="border-t border-slate-100 pt-3 flex justify-between items-baseline text-sm font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-slate-900 text-lg">{formatPrice(cartTotal)}</span>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Confirming Order...' : 'Complete Purchase'}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Checkout;
