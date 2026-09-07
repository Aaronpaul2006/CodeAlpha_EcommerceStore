import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import { getProducts } from '../../api/product.api';
import { getAllOrdersAdmin, getOrderById } from '../../api/order.api';
import { getAllUsersAdmin } from '../../api/user.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Admin Dashboard Overview Page.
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
          getProducts({ limit: 100 })
        ]);

        const prodCount = productsRes.pagination?.totalItems || 0;
        const ordersList = ordersRes.data.orders || [];
        const usersList = usersRes.data.users || [];
        const productsList = lowStockRes.data.products || [];

        const computedRevenue = ordersList
          .filter((ord) => ord.status.toLowerCase() !== 'cancelled')
          .reduce((sum, ord) => sum + parseFloat(ord.totalAmount), 0);

        const lowStockItems = productsList.filter((p) => Number(p.stock) < 10);

        setStats({
          totalProducts: prodCount,
          totalOrders: ordersList.length,
          totalUsers: usersList.length,
          revenue: computedRevenue,
          recentOrders: ordersList.slice(0, 10),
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
    <AdminLayout title="Dashboard Overview">
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-28 bg-slate-200 rounded-2xl w-full" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Products */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Products</span>
                <span className="block text-3xl font-extrabold text-slate-900">{stats.totalProducts}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-xl font-bold">
                📦
              </div>
            </div>

            {/* Orders */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Orders</span>
                <span className="block text-3xl font-extrabold text-slate-900">{stats.totalOrders}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-xl font-bold">
                📑
              </div>
            </div>

            {/* Users */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Registered Users</span>
                <span className="block text-3xl font-extrabold text-slate-900">{stats.totalUsers}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-xl font-bold">
                👥
              </div>
            </div>

            {/* Revenue */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Net Revenue</span>
                <span className="block text-2xl font-extrabold text-emerald-700 truncate max-w-[140px]">{formatPrice(stats.revenue)}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center justify-center text-xl font-bold">
                💰
              </div>
            </div>
          </div>

          {/* Tables layout sections */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            
            {/* Recent Orders table */}
            <div className="xl:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Recent Transactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="text-[10px] uppercase bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                    <tr>
                      <th className="px-3 py-2.5">Order ID</th>
                      <th className="px-3 py-2.5">Customer</th>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Amount</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="px-3 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.recentOrders.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-6 text-slate-400">No recent transactions.</td>
                      </tr>
                    ) : (
                      stats.recentOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3 py-3 font-bold text-slate-900 select-all">#{ord.id.substring(0, 8)}</td>
                          <td className="px-3 py-3 font-semibold text-slate-800">{ord.User?.name || 'Customer'}</td>
                          <td className="px-3 py-3">{formatDate(ord.createdAt)}</td>
                          <td className="px-3 py-3 font-extrabold text-slate-900">{formatPrice(ord.totalAmount)}</td>
                          <td className="px-3 py-3">{getStatusBadge(ord.status)}</td>
                          <td className="px-3 py-3 text-right">
                            <button
                              onClick={() => setSelectedOrderId(ord.id)}
                              className="px-2.5 py-1 border border-slate-200 text-[11px] font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low Stock Alerts */}
            <div className="xl:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Inventory Alerts</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200/60 rounded-md">
                  Stock &lt; 10
                </span>
              </div>
              
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {stats.lowStockProducts.length === 0 ? (
                  <p className="text-center py-10 text-slate-400 font-medium text-xs">Inventory levels healthy.</p>
                ) : (
                  stats.lowStockProducts.map((prod) => (
                    <div key={prod.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-xl bg-slate-50">
                      <div className="min-w-0 pr-2">
                        <span className="block text-xs font-bold text-slate-900 truncate">{prod.name}</span>
                        <span className="block text-[10px] text-slate-400 mt-0.5">{formatPrice(prod.price)}</span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        Number(prod.stock) === 0 
                          ? 'bg-rose-50 text-rose-600 border border-rose-200/60' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                      }`}>
                        Qty: {prod.stock}
                      </span>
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
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto border border-slate-200/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Transaction Receipt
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
                Fetching Order...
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
                    <span className="text-xs font-bold text-slate-600">Total Charged</span>
                    <span className="text-lg font-extrabold text-slate-900">{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-normal border-t border-slate-100 pt-4">
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Recipient Address</h4>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedOrder.shippingAddress}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-[10px]">Payment Method</h4>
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

export default Dashboard;
