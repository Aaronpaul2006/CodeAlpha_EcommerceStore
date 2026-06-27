import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../api/order.api';

/**
 * OrderSuccess Page.
 * Displays invoice confirmation detailing quantities, price snapshots, address text, and order state indicators.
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
      currency: 'INR'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex flex-col justify-center items-center px-4 py-16 text-center">
        <div className="bg-white border border-gray-100 p-8 rounded-2xl shadow-xl max-w-md w-full animate-pulse space-y-6">
          <div className="h-16 w-16 bg-gray-200 rounded-full mx-auto" />
          <div className="h-6 bg-gray-200 rounded w-2/3 mx-auto" />
          <div className="h-4 bg-gray-200 rounded w-5/6 mx-auto" />
          <div className="border-t border-gray-100 pt-6 space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto" />
            <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // Fallback layout if order details fail to query
  if (!order) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex flex-col justify-center items-center px-4 py-16 text-center">
        <div className="bg-white border border-gray-100 p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed</h2>
          <p className="text-sm text-gray-500 mb-6">
            Your purchase was completed successfully, but we could not render the details receipt. You can track this order in your dashboard.
          </p>
          <div className="flex flex-col gap-3">
            <Link 
              to="/orders" 
              className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-md"
            >
              Go to My Orders
            </Link>
            <Link 
              to="/products" 
              className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-gray-200 text-sm font-semibold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-all"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const orderItems = order.OrderItems || [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full bg-white border border-gray-100 rounded-3xl p-8 shadow-xl space-y-8">
        
        {/* Success badge */}
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-50 mb-6 border-4 border-green-100 shadow-sm animate-bounce">
            <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Order Confirmed!</h1>
          <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto">
            Your transaction was processed successfully. A receipt and confirmation has been generated below.
          </p>
        </div>

        {/* Invoice receipts details block */}
        <div className="border border-gray-100 rounded-2xl p-6 bg-neutral-50/50 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="block font-medium text-gray-400 uppercase tracking-wider">Order ID</span>
              <span className="block font-bold text-gray-800 mt-1 select-all">{order.id}</span>
            </div>
            <div>
              <span className="block font-medium text-gray-400 uppercase tracking-wider">Placement Date</span>
              <span className="block font-semibold text-gray-850 mt-1">{formatDate(order.createdAt)}</span>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Purchased Items List */}
          <div>
            <span className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Items Ordered</span>
            <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 line-clamp-1 max-w-[320px]">
                    {item.Product?.name || 'Product'} <span className="font-semibold text-gray-900">x{item.quantity}</span>
                  </span>
                  <span className="font-bold text-gray-800">
                    {formatPrice(parseFloat(item.unitPrice) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-gray-100" />

          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-gray-500">Total Amount Charged</span>
            <span className="text-xl font-extrabold text-violet-600">{formatPrice(order.totalAmount)}</span>
          </div>
        </div>

        {/* Shipping summary & Estimated delivery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="font-bold text-gray-900 mb-2">Delivery Address</h3>
            <p className="text-gray-600 whitespace-pre-line text-xs leading-relaxed">
              {order.shippingAddress}
            </p>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 mb-2">Shipping Information</h3>
            <p className="text-gray-600 text-xs leading-relaxed">
              Method: <span className="font-semibold text-gray-900 uppercase">{order.paymentMode}</span>
            </p>
            <div className="mt-3 bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-850 text-xs flex gap-2">
              <svg className="w-5 h-5 flex-shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Estimated delivery within <strong>3-5 business days</strong>.</span>
            </div>
          </div>
        </div>

        {/* Action button links */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-50">
          <Link 
            to="/orders" 
            className="flex-1 inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-violet-600 hover:bg-violet-750 transition-all shadow-md"
          >
            Track Orders
          </Link>
          <Link 
            to="/products" 
            className="flex-1 inline-flex items-center justify-center px-6 py-3.5 border border-gray-200 text-sm font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-all"
          >
            Continue Shopping
          </Link>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;
