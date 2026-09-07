import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders, getOrderById } from '../api/order.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist OrderHistory Page.
 */
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await getMyOrders();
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
      currency: 'INR',
      maximumFractionDigits: 0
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
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60 uppercase">
            Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200/60 uppercase">
            Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
            Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase">
            Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60 uppercase">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
            {status}
          </span>
        );
    }
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf8f5] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-6" />
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 bg-slate-200 rounded-2xl w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 pb-4 border-b border-slate-200/80">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Order Logs</span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">Order History</h1>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">No orders yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
              You haven't placed any purchases yet. Explore our Scandinavian collection to get started.
            </p>
            <Link 
              to="/products" 
              className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs"
            >
              Start Shopping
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
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900 text-sm select-all">#{shortId}</span>
                      {getStatusBadge(ord.status)}
                    </div>
                    <p className="text-xs text-slate-400">Placed on: {formatDate(ord.createdAt)}</p>
                  </div>

                  <div className="flex items-center gap-8 text-xs">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Items</span>
                      <span className="block font-bold text-slate-800 mt-0.5">{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Amount</span>
                      <span className="block font-extrabold text-slate-900 mt-0.5">{formatPrice(ord.totalAmount)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedOrderId(ord.id)}
                    className="px-4 py-2 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                  >
                    View Receipt
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ORDER RECEIPT MODAL */}
        {selectedOrderId && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto border border-slate-200/80">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  Order Details
                  {selectedOrder && getStatusBadge(selectedOrder.status)}
                </h2>
                <button 
                  onClick={() => setSelectedOrderId(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {loadingDetail ? (
                <div className="py-16 text-center text-xs text-slate-500 font-bold">
                  Loading Receipt Details...
                </div>
              ) : selectedOrder ? (
                <div className="space-y-6">
                  <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Order UUID</span>
                        <span className="block font-bold text-slate-900 mt-0.5 select-all">{selectedOrder.id}</span>
                      </div>
                      <div>
                        <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Date</span>
                        <span className="block font-semibold text-slate-900 mt-0.5">{formatDate(selectedOrder.createdAt)}</span>
                      </div>
                    </div>

                    <hr className="border-slate-200/60" />

                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Itemized Breakdown</span>
                      <div className="space-y-2">
                        {(selectedOrder.OrderItems || []).map((item) => {
                          const product = item.Product || {};
                          return (
                            <div key={item.id} className="flex justify-between items-center text-xs">
                              <span className="text-slate-700 truncate max-w-[280px]">
                                {product.name} <span className="font-bold text-slate-900">x{item.quantity}</span>
                              </span>
                              <span className="font-bold text-slate-900">
                                {formatPrice(parseFloat(item.unitPrice) * item.quantity)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <hr className="border-slate-200/60" />

                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-600">Total Charged</span>
                      <span className="text-lg font-extrabold text-slate-900">{formatPrice(selectedOrder.totalAmount)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-normal border-t border-slate-100 pt-4">
                    <div>
                      <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Delivery Address</h4>
                      <p className="text-slate-600 leading-relaxed">
                        {selectedOrder.shippingAddress}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Payment Method</h4>
                      <p className="text-slate-600">
                        Method: <span className="font-bold text-slate-900 uppercase">{selectedOrder.paymentMode}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderHistory;
