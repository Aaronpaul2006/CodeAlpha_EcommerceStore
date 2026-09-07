import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../api/order.api';

/**
 * Scandinavian Minimalist OrderSuccess Confirmation Page.
 */
const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getOrderById(id);
        if (response.success && response.data.order) {
          setOrder(response.data.order);
        }
      } catch (err) {
        console.error('Failed to fetch order summary:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex justify-center items-center px-4 py-16">
        <div className="bg-white border border-slate-200/80 p-8 rounded-2xl shadow-xs max-w-md w-full animate-pulse space-y-4 text-center">
          <div className="h-12 w-12 bg-slate-200 rounded-full mx-auto" />
          <div className="h-5 bg-slate-200 rounded w-1/2 mx-auto" />
          <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex justify-center items-center px-4 py-16 text-center">
        <div className="bg-white border border-slate-200/80 p-8 rounded-2xl shadow-xs max-w-md w-full">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Order Confirmed</h2>
          <p className="text-xs text-slate-500 mb-6">
            Your purchase was completed successfully. You can track all order details from your account dashboard.
          </p>
          <div className="flex flex-col gap-3">
            <Link 
              to="/orders" 
              className="w-full py-2.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              Go to Order History
            </Link>
            <Link 
              to="/products" 
              className="w-full py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderItems = order.OrderItems || [];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 flex items-center justify-center py-16 px-4">
      <div className="max-w-2xl w-full bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs space-y-8">
        
        {/* Success Icon Header */}
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 mb-4">
            <span className="text-2xl">✓</span>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Thank You for Your Order</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Order Confirmed!</h1>
          <p className="mt-2 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Your order has been recorded. We will pack and ship your Scandinavian items shortly.
          </p>
        </div>

        {/* Invoice Summary Box */}
        <div className="border border-slate-200/80 rounded-xl p-6 bg-slate-50 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Order Reference</span>
              <span className="block font-bold text-slate-900 mt-0.5 select-all">{order.id}</span>
            </div>
            <div>
              <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Order Date</span>
              <span className="block font-semibold text-slate-900 mt-0.5">{formatDate(order.createdAt)}</span>
            </div>
          </div>

          <hr className="border-slate-200/60" />

          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Purchased Items</span>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-xs">
                  <span className="text-slate-700 truncate max-w-[280px]">
                    {item.Product?.name || 'Item'} <span className="font-bold text-slate-900">x{item.quantity}</span>
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatPrice(parseFloat(item.unitPrice) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-200/60" />

          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-600">Total Amount</span>
            <span className="text-lg font-extrabold text-slate-900">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        {/* Shipping Address */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">Delivery Address</h3>
            <p className="text-slate-600 leading-relaxed font-normal">
              {order.shippingAddress}
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">Estimated Delivery</h3>
            <p className="text-slate-600 leading-relaxed font-normal">
              Carbon neutral shipping • Expected within <strong>2-4 business days</strong>.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
          <Link 
            to="/orders" 
            className="flex-1 py-3 text-center border border-slate-900 text-xs font-bold rounded-xl text-slate-900 hover:bg-slate-900 hover:text-white transition-all"
          >
            Track in Order History
          </Link>
          <Link 
            to="/products" 
            className="flex-1 py-3 text-center bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs"
          >
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;
