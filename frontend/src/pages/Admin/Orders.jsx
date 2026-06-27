import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { getAllOrdersAdmin, getOrderById, updateOrderStatus } from '../../api/order.api';
import toast from 'react-hot-toast';

/**
 * Admin Orders Management Page.
 * Renders lists of customer transactions, filters by status tags, handles page sizes, and manages order updates.
 */
const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Pagination
  const [statusTab, setStatusTab] = useState('All'); // 'All' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  // Modal inspection states
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
  // Status modification form state
  const [newStatus, setNewStatus] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const statusToggles = ['All', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getAllOrdersAdmin();
      const allOrders = response.data.orders || [];

      // Filter local orders by active tab
      const filteredOrders = statusTab === 'All' 
        ? allOrders 
        : allOrders.filter((ord) => ord.status.toLowerCase() === statusTab.toLowerCase());

      // Manual client-side pagination since we load all admin orders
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

  // Fetch single order details when modal opens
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
      
      // Refresh current listing
      fetchOrders();

      // Refresh local detail in modal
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
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-100 uppercase">
            Pending
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-100 uppercase">
            Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-100 uppercase">
            Shipped
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-800 border border-green-100 uppercase">
            Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-800 border border-red-100 uppercase">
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

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <AdminLayout title="Manage Orders">
      <div className="space-y-6">
        
        {/* Status filters at top */}
        <div className="flex flex-wrap gap-2 border-b border-gray-150 pb-4">
          {statusToggles.map((tab) => {
            const isActive = statusTab.toLowerCase() === tab.toLowerCase();
            return (
              <button
                key={tab}
                onClick={() => {
                  setStatusTab(tab);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-violet-600 text-white shadow-sm' 
                    : 'bg-white text-gray-600 border border-gray-250 hover:bg-gray-50'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500">
              <thead className="text-xs uppercase bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Ordered Date</th>
                  <th className="px-6 py-4">Items Count</th>
                  <th className="px-6 py-4">Total Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/3" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/3" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-12" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/4" /></td>
                      <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-16" /></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-gray-200 rounded w-16 ml-auto" /></td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-gray-400 font-semibold">
                      No orders found matching the filter tabs criteria.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => {
                    const shortId = ord.id.substring(0, 8);
                    const itemsCount = (ord.OrderItems || []).reduce((sum, item) => sum + item.quantity, 0);

                    return (
                      <tr key={ord.id} className="hover:bg-neutral-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-900 select-all">
                          #{shortId}
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-750">
                          {ord.User?.name || 'Guest User'}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {formatDate(ord.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-gray-800 font-bold">
                          {itemsCount}
                        </td>
                        <td className="px-6 py-4 font-extrabold text-gray-950">
                          {formatPrice(ord.totalAmount)}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(ord.status)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedOrderId(ord.id)}
                            className="text-violet-600 hover:text-violet-750 font-bold text-xs bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer pagination */}
          {!loading && pagination.totalPages > 1 && (
            <div className="flex justify-between items-center px-6 py-4 border-t border-gray-100 text-sm">
              <span className="text-gray-500 font-semibold">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-bold text-xs"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer font-bold text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* DETAIL RECEIPT OVERLAY MODAL */}
      {selectedOrderId && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header close trigger */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-905 flex items-center gap-2">
                Manage Order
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
                
                {/* Status modifier dropdown form */}
                <form onSubmit={handleStatusUpdate} className="flex flex-col sm:flex-row gap-3 items-end p-4 border border-violet-100 bg-violet-50/40 rounded-2xl">
                  <div className="w-full sm:flex-1">
                    <label htmlFor="newStatus" className="block text-xs font-bold uppercase tracking-wider text-violet-600 mb-1.5">
                      Update Order Status
                    </label>
                    <select
                      id="newStatus"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl p-2 text-xs bg-white outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer"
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
                    className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent text-xs font-bold rounded-xl text-white bg-violet-600 hover:bg-violet-750 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isUpdatingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </form>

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

                  <hr className="border-gray-205" />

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

                  <hr className="border-gray-205" />

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-500">Invoice Total</span>
                    <span className="text-lg font-extrabold text-violet-600">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                {/* Delivery details and Payment modes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed border-t border-gray-100 pt-5">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Customer & Delivery Address</h4>
                    <p className="text-gray-700 font-semibold mb-1">
                      Name: {selectedOrder.User?.name || 'Guest User'} ({selectedOrder.User?.email})
                    </p>
                    <p className="text-gray-500 whitespace-pre-line">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">Transaction Details</h4>
                    <p className="text-gray-505">
                      Payment Mode: <span className="font-bold text-gray-700 uppercase">{selectedOrder.paymentMode}</span>
                    </p>
                    <p className="text-gray-505 mt-1">
                      Billing Status: <span className="font-semibold text-green-600">Paid/Success</span>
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
