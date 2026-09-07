import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { getAllOrdersAdmin, getOrderById, updateOrderStatus } from '../../api/order.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Admin Orders Management Page.
 */
const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [statusTab, setStatusTab] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
  const [newStatus, setNewStatus] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const statusToggles = ['All', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getAllOrdersAdmin();
      const allOrders = response.data.orders || [];

      const filteredOrders = statusTab === 'All' 
        ? allOrders 
        : allOrders.filter((ord) => ord.status.toLowerCase() === statusTab.toLowerCase());

      const limit = 10;
      const totalItems = filteredOrders.length;
      const totalPages = Math.ceil(totalItems / limit);
      const currentPage = Math.max(1, Math.min(page, totalPages));
      const offset = (currentPage - 1) * limit;
      const paginatedList = filteredOrders.slice(offset, offset + limit);

      setOrders(paginatedList);
      setPagination({
        totalItems,
        totalPages: totalPages || 1,
        currentPage,
        limit
      });
    } catch (err) {
      console.error('Failed to load orders listing:', err);
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusTab, page]);

  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null);
      setNewStatus('');
      return;
    }

    const fetchOrderDetail = async () => {
      setLoadingDetail(true);
      try {
        const response = await getOrderById(selectedOrderId);
        if (response.success && response.data.order) {
          setSelectedOrder(response.data.order);
          setNewStatus(response.data.order.status);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to retrieve order details.');
        setSelectedOrderId(null);
      } finally {
        setLoadingDetail(false);
      }
    };

    fetchOrderDetail();
  }, [selectedOrderId]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!newStatus || !selectedOrder) return;

    setIsUpdatingStatus(true);
    try {
      await updateOrderStatus(selectedOrder.id, newStatus);
      toast.success('Order status updated successfully!');
      
      fetchOrders();

      const response = await getOrderById(selectedOrder.id);
      if (response.success && response.data.order) {
        setSelectedOrder(response.data.order);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      toast.error(err.response?.data?.message || 'Failed to update order status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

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
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60 uppercase">
            Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200/60 uppercase">
            Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
            Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 uppercase">
            Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60 uppercase">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
            {status}
          </span>
        );
    }
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <AdminLayout title="Order Management">
      <div className="space-y-6">
        
        {/* Status filters */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200/80 pb-4">
          {statusToggles.map((tab) => {
            const isActive = statusTab.toLowerCase() === tab.toLowerCase();
            return (
              <button
                key={tab}
                onClick={() => {
                  setStatusTab(tab);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-slate-900 text-white shadow-xs' 
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="text-[10px] uppercase bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Items Count</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-medium">Loading Transactions...</td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-semibold">
                      No orders found for selected filter.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const shortId = ord.id.substring(0, 8);
                    const itemsCount = (ord.OrderItems || []).reduce((sum, item) => sum + item.quantity, 0);

                    return (
                      <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-3 font-bold text-slate-900 select-all">
                          #{shortId}
                        </td>
                        <td className="px-6 py-3 font-semibold text-slate-800">
                          {ord.User?.name || 'Guest User'}
                        </td>
                        <td className="px-6 py-3 text-slate-500">
                          {formatDate(ord.createdAt)}
                        </td>
                        <td className="px-6 py-3 text-slate-800 font-bold">
                          {itemsCount}
                        </td>
                        <td className="px-6 py-3 font-extrabold text-slate-900">
                          {formatPrice(ord.totalAmount)}
                        </td>
                        <td className="px-6 py-3">
                          {getStatusBadge(ord.status)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          <button
                            onClick={() => setSelectedOrderId(ord.id)}
                            className="px-3 py-1 border border-slate-200 text-xs font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && pagination.totalPages > 1 && (
            <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 text-xs font-bold text-slate-600">
              <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ORDER INSPECTION MODAL */}
      {selectedOrderId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto border border-slate-200/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Manage Order
                {selectedOrder && getStatusBadge(selectedOrder.status)}
              </h2>
              <button 
                onClick={() => setSelectedOrderId(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            {loadingDetail ? (
              <div className="py-16 text-center text-xs text-slate-500 font-bold">
                Loading Order Details...
              </div>
            ) : selectedOrder ? (
              <div className="space-y-6">
                
                {/* Status modifier dropdown */}
                <form onSubmit={handleStatusUpdate} className="flex flex-col sm:flex-row gap-3 items-end p-4 border border-emerald-200/60 bg-emerald-50/40 rounded-xl">
                  <div className="w-full sm:flex-1">
                    <label htmlFor="newStatus" className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                      Update Fulfillment Status
                    </label>
                    <select
                      id="newStatus"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={isUpdatingStatus}
                    className="w-full sm:w-auto px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    {isUpdatingStatus ? 'Saving...' : 'Update Status'}
                  </button>
                </form>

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
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Item Breakdown</span>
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
                    <span className="text-xs font-bold text-slate-600">Total Amount</span>
                    <span className="text-lg font-extrabold text-slate-900">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-normal border-t border-slate-100 pt-4">
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Recipient & Address</h4>
                    <p className="text-slate-700 font-bold mb-1">
                      {selectedOrder.User?.name || 'Guest User'} ({selectedOrder.User?.email})
                    </p>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Payment Details</h4>
                    <p className="text-slate-600">
                      Payment Mode: <span className="font-bold text-slate-900 uppercase">{selectedOrder.paymentMode}</span>
                    </p>
                  </div>
                </div>

              </div>
            ) : null}
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminOrders;
