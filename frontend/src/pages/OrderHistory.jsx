import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders, getOrderById } from '../api/order.api';
import toast from 'react-hot-toast';

/**
 * OrderHistory Page.
 * Displays customer order log history cards and pops detailed timelines inside overlay modals.
 */
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Fetch orders on mount
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await getMyOrders();
        // Backend returns: { success, message, data: { orders: [...] } }
        setOrders(response.data.orders || []);
      } catch (err) {
        console.error('Failed to load orders:', err);
        toast.error('Failed to load order history.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Fetch single order details when modal opens
  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null);
      return;
    }

    const fetchOrderDetail = async () => {
      setLoadingDetail(true);
      try {
        const response = await getOrderById(selectedOrderId);
        if (response.success && response.data.order) {
          setSelectedOrder(response.data.order);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load order details.');
        setSelectedOrderId(null);
      } finally {
        setLoadingDetail(false);
      }
    };

    fetchOrderDetail();
  }, [selectedOrderId]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const norm = status.toLowerCase();
    switch (norm) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-100 uppercase">
            Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-100 uppercase">
            Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-800 border border-purple-100 uppercase">
            Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-800 border border-green-100 uppercase">
            Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-100 uppercase">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-50 text-gray-800 border border-gray-100 uppercase">
            {status}
          </span>
        );
    }
  };

  // Render estimated delivery text based on status steps
  const getTimelineSteps = (currentStatus) => {
    const norm = currentStatus.toLowerCase();
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    const labels = {
      pending: 'Order Placed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered'
    };

    if (norm === 'cancelled') {
      return (
        <div className="flex items-center justify-center p-4 bg-red-50 border border-red-100 rounded-xl text-red-800 text-xs font-semibold">
          <svg className="w-5 h-5 mr-2 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          This order was cancelled and inventory has been restored.
        </div>
      );
    }

    const currentIndex = steps.indexOf(norm);

    return (
      <div className="space-y-4">
        <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Tracking Timeline</span>
        <div className="flex items-center justify-between relative pt-3">
          {/* Connector bars */}
          <div className="absolute left-0 right-0 top-1/2 h-1 bg-gray-200 -translate-y-1/2 z-0" />
          <div 
            className="absolute left-0 top-1/2 h-1 bg-violet-600 -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%` }}
          />

          {/* Dots */}
          {steps.map((step, idx) => {
            const isActive = idx <= currentIndex;
            return (
              <div key={step} className="flex flex-col items-center z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs transition-all ${
                  isActive 
                    ? 'bg-violet-600 border-violet-600 text-white shadow-md' 
                    : 'bg-white border-gray-300 text-gray-400'
                }`}>
                  {idx + 1}
                </div>
                <span className={`text-[10px] font-bold mt-2 text-center uppercase tracking-wide ${
                  isActive ? 'text-violet-600' : 'text-gray-400'
                }`}>
                  {labels[step]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-8" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-32 bg-gray-200 rounded-2xl w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-950 mb-8">Order History</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h3 className="text-lg font-bold text-gray-955 mb-1">No orders found</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
            You haven't placed any purchases yet. View our catalog to check our latest inventory stock!
          </p>
          <Link 
            to="/products" 
            className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm"
          >
            Go Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const shortId = ord.id.substring(0, 8);
            const itemsList = ord.OrderItems || [];
            const itemsCount = itemsList.reduce((acc, current) => acc + current.quantity, 0);

            return (
              <div 
                key={ord.id} 
                className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Identifier Group */}
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-905 select-all">#{shortId}</span>
                    {getStatusBadge(ord.status)}
                  </div>
                  <p className="text-xs text-gray-500">Ordered on: {formatDate(ord.createdAt)}</p>
                </div>

                {/* Metrics Group */}
                <div className="flex items-center gap-8 text-sm">
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Items Count</span>
                    <span className="block font-bold text-gray-800 mt-0.5">{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Charged</span>
                    <span className="block font-extrabold text-violet-600 mt-0.5">{formatPrice(ord.totalAmount)}</span>
                  </div>
                </div>

                {/* Action Trigger */}
                <button
                  onClick={() => setSelectedOrderId(ord.id)}
                  className="inline-flex items-center justify-center px-4 py-2 border border-gray-250 hover:border-violet-300 text-xs font-semibold rounded-xl text-gray-700 hover:text-violet-600 hover:bg-violet-50 transition-all cursor-pointer"
                >
                  View Details
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL RECEIPT OVERLAY MODAL */}
      {selectedOrderId && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header close trigger */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-905 flex items-center gap-2">
                Order Receipt
                {selectedOrder && getStatusBadge(selectedOrder.status)}
              </h2>
              <button 
                onClick={() => setSelectedOrderId(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-20 flex justify-center items-center">
                <svg className="animate-spin h-8 w-8 text-violet-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            ) : selectedOrder ? (
              <div className="space-y-6">
                
                {/* Timeline status indicator */}
                {getTimelineSteps(selectedOrder.status)}

                {/* Details Invoice Card */}
                <div className="bg-neutral-50 border border-gray-100 rounded-2xl p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">Full UUID ID</span>
                      <span className="block font-semibold text-gray-700 mt-1 select-all">{selectedOrder.id}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">Purchased Date</span>
                      <span className="block font-semibold text-gray-700 mt-1">{formatDate(selectedOrder.createdAt)}</span>
                    </div>
                  </div>

                  <hr className="border-gray-200" />

                  {/* Items list detail */}
                  <div>
                    <span className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Items Summary</span>
                    <div className="space-y-3">
                      {(selectedOrder.OrderItems || []).map((item) => {
                        const product = item.Product || {};
                        const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';
                        
                        return (
                          <div key={item.id} className="flex justify-between items-center text-sm gap-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 bg-white rounded-lg border border-gray-150 overflow-hidden flex items-center justify-center flex-shrink-0">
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
                              <span className="text-gray-700 truncate font-semibold text-xs">
                                {product.name} <span className="text-gray-400 font-bold ml-1">x{item.quantity}</span>
                              </span>
                            </div>
                            <span className="font-bold text-gray-800 text-xs flex-shrink-0">
                              {formatPrice(parseFloat(item.unitPrice) * item.quantity)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="border-gray-200" />

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-500">Invoice Total</span>
                    <span className="text-lg font-extrabold text-violet-600">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                {/* Delivery details and Payment modes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed border-t border-gray-100 pt-5">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Shipping Address</h4>
                    <p className="text-gray-500 whitespace-pre-line">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Transaction Details</h4>
                    <p className="text-gray-500">
                      Payment Mode: <span className="font-bold text-gray-700 uppercase">{selectedOrder.paymentMode}</span>
                    </p>
                    <p className="text-gray-500 mt-1">
                      Billing Status: <span className="font-semibold text-green-600">Paid/Success</span>
                    </p>
                  </div>
                </div>

              </div>
            ) : null}
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderHistory;
