import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import { getProducts } from '../../api/product.api';
import { getAllOrdersAdmin, getOrderById } from '../../api/order.api';
import { getAllUsersAdmin } from '../../api/user.api';
import toast from 'react-hot-toast';

/**
 * Admin Dashboard Overview Page.
 * Displays total product catalog items, order log sizes, registered user size counts, and computed sales revenue.
 * Highlights low stock items and hosts order inspection overlay modals.
 */
const Dashboard = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    revenue: 0,
    recentOrders: [],
    lowStockProducts: []
  });

  // Modal inspection states
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoading(true);
      try {
        const [productsRes, ordersRes, usersRes, lowStockRes] = await Promise.all([
          getProducts({ limit: 1 }),
          getAllOrdersAdmin(),
          getAllUsersAdmin(),
          getProducts({ limit: 100 }) // Retrieve catalog to search for low stock
        ]);

        const prodCount = productsRes.pagination?.totalItems || 0;
        const ordersList = ordersRes.data.orders || [];
        const usersList = usersRes.data.users || [];
        const productsList = lowStockRes.data.products || [];

        // Sum revenue of non-cancelled orders
        const computedRevenue = ordersList
          .filter((ord) => ord.status.toLowerCase() !== 'cancelled')
          .reduce((sum, ord) => sum + parseFloat(ord.totalAmount), 0);

        // Filter products with stock < 10
        const lowStockItems = productsList.filter((p) => Number(p.stock) < 10);

        setStats({
          totalProducts: prodCount,
          totalOrders: ordersList.length,
          totalUsers: usersList.length,
          revenue: computedRevenue,
          recentOrders: ordersList.slice(0, 10), // Last 10 orders
          lowStockProducts: lowStockItems
        });
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
        toast.error('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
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
        toast.error('Failed to retrieve order details.');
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
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-800 border border-gray-100 uppercase">
            {status}
          </span>
        );
    }
  };

  // Render tracking progress bar
  const getTimelineSteps = (currentStatus) => {
    const norm = currentStatus.toLowerCase();
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    const labels = {
      pending: 'Placed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered'
    };

    if (norm === 'cancelled') {
      return (
        <div className="flex items-center justify-center p-3 bg-red-50 border border-red-100 rounded-xl text-red-850 text-xs font-semibold">
          This order was cancelled.
        </div>
      );
    }

    const currentIndex = steps.indexOf(norm);

    return (
      <div className="flex items-center justify-between relative pt-3 pb-2 max-w-md mx-auto">
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-250 -translate-y-1/2 z-0" />
        <div 
          className="absolute left-0 top-1/2 h-0.5 bg-violet-600 -translate-y-1/2 z-0 transition-all duration-500" 
          style={{ width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 100}%` }}
        />
        {steps.map((step, idx) => {
          const isActive = idx <= currentIndex;
          return (
            <div key={step} className="flex flex-col items-center z-10">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border font-bold text-[10px] transition-all ${
                isActive 
                  ? 'bg-violet-600 border-violet-600 text-white shadow-sm' 
                  : 'bg-white border-gray-300 text-gray-400'
              }`}>
                {idx + 1}
              </div>
              <span className={`text-[9px] font-bold mt-1 uppercase tracking-wide ${
                isActive ? 'text-violet-600' : 'text-gray-400'
              }`}>
                {labels[step]}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <AdminLayout title="Dashboard Overview">
      {loading ? (
        <div className="space-y-6 animate-pulse">
          {/* Card skeletons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-28 bg-gray-200 rounded-2xl w-full" />
            ))}
          </div>
          {/* Table skeletons */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
            <div className="h-96 bg-gray-200 rounded-2xl w-full" />
            <div className="h-96 bg-gray-200 rounded-2xl w-full" />
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Products */}
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-indigo-500">Products</span>
                <span className="block text-3xl font-extrabold text-indigo-950">{stats.totalProducts}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-100/70 text-indigo-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
            </div>

            {/* Orders */}
            <div className="bg-sky-50/50 border border-sky-100 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-sky-500">Total Orders</span>
                <span className="block text-3xl font-extrabold text-sky-955">{stats.totalOrders}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-sky-100/70 text-sky-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
            </div>

            {/* Users */}
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-emerald-500">Users</span>
                <span className="block text-3xl font-extrabold text-emerald-950">{stats.totalUsers}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-100/70 text-emerald-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>

            {/* Revenue */}
            <div className="bg-violet-50/50 border border-violet-100 rounded-2xl p-5 flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-violet-500">Revenue</span>
                <span className="block text-2xl font-extrabold text-violet-950 truncate max-w-[140px]">{formatPrice(stats.revenue)}</span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-violet-100/70 text-violet-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Tables layout sections */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            
            {/* Recent Orders table (last 10) */}
            <div className="xl:col-span-8 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-3">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-500">
                  <thead className="text-xs uppercase bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stats.recentOrders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-gray-400 font-medium">No orders recorded.</td>
                      </tr>
                    ) : (
                      stats.recentOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-neutral-50/50 transition-colors">
                          <td className="px-4 py-3.5 font-bold text-gray-800 select-all">#{ord.id.substring(0, 8)}</td>
                          <td className="px-4 py-3.5 font-semibold text-gray-750">{ord.User?.name || 'Customer'}</td>
                          <td className="px-4 py-3.5">{formatDate(ord.createdAt)}</td>
                          <td className="px-4 py-3.5 font-bold text-gray-900">{formatPrice(ord.totalAmount)}</td>
                          <td className="px-4 py-3.5">{getStatusBadge(ord.status)}</td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              onClick={() => setSelectedOrderId(ord.id)}
                              className="text-violet-600 hover:text-violet-750 font-bold text-xs bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low stock notifications list (stock < 10) */}
            <div className="xl:col-span-4 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                <h3 className="text-lg font-bold text-gray-900">Low Stock Alert</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 text-amber-800 rounded-full">
                  Stock &lt; 10
                </span>
              </div>
              
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {stats.lowStockProducts.length === 0 ? (
                  <p className="text-center py-10 text-gray-450 font-semibold text-sm">All inventory levels are healthy.</p>
                ) : (
                  stats.lowStockProducts.map((prod) => (
                    <div key={prod.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-neutral-50/50 hover:bg-neutral-50 transition-colors">
                      <div className="min-w-0 pr-2">
                        <span className="block text-xs font-bold text-gray-900 truncate">{prod.name}</span>
                        <span className="block text-[10px] text-gray-500 mt-0.5">Price: {formatPrice(prod.price)}</span>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <span className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                          Number(prod.stock) === 0 
                            ? 'bg-red-150 text-red-800 font-bold' 
                            : 'bg-amber-150 text-amber-800 font-bold'
                        }`}>
                          Qty: {prod.stock}
                        </span>
                        <button
                          onClick={() => navigate(`/admin/products`)}
                          className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          title="Manage Inventory"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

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
                
                {/* Timeline progress timeline */}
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
                    <h4 className="font-bold text-gray-900 mb-1">Shipping Address</h4>
                    <p className="text-gray-505 whitespace-pre-line text-neutral-500">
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

    </AdminLayout>
  );
};

export default Dashboard;
