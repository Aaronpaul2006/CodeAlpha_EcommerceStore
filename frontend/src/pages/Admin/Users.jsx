import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { getAllUsersAdmin, toggleUserActiveAdmin } from '../../api/user.api';
import toast from 'react-hot-toast';

/**
 * Admin Users Management Page.
 * Renders lists of users, filters by search keyword search parameters, toggles user credentials, and displays recent order details.
 */
const AdminUsers = () => {
  const { user: currentAdmin } = useAuth(); // Retrieve current admin session to protect self-deactivation

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  // Modal inspection states
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isTogglingId, setIsTogglingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await getAllUsersAdmin();
      const allUsers = response.data.users || [];

      // Filter local users by search keyword (case-insensitive name or email search)
      const filteredUsers = allUsers.filter((usr) => {
        const term = search.toLowerCase().trim();
        return (
          usr.name.toLowerCase().includes(term) ||
          usr.email.toLowerCase().includes(term)
        );
      });

      // Client-side pagination
      const limit = 10;
      const totalItems = filteredUsers.length;
      const totalPages = Math.ceil(totalItems / limit);
      const currentPage = Math.max(1, Math.min(page, totalPages));
      const offset = (currentPage - 1) * limit;
      const paginatedList = filteredUsers.slice(offset, offset + limit);

      setUsers(paginatedList);
      setPagination({
        totalItems,
        totalPages: totalPages || 1,
        currentPage,
        limit
      });
    } catch (err) {
      console.error('Failed to load users:', err);
      toast.error('Failed to load users directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, page]);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const handleToggleActive = async (targetUser) => {
    if (targetUser.id === currentAdmin?.id) {
      toast.error('You cannot deactivate your own administrative account.');
      return;
    }

    setIsTogglingId(targetUser.id);
    try {
      const response = await toggleUserActiveAdmin(targetUser.id);
      toast.success(response.message || 'User status toggled successfully.');
      
      // Update local state listing
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, isActive: !u.isActive } : u))
      );
      
      // Update detail modal state if currently open
      if (selectedUser?.id === targetUser.id) {
        setSelectedUser((prev) => ({ ...prev, isActive: !prev.isActive }));
      }
    } catch (err) {
      console.error('Failed to toggle status:', err);
      toast.error(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setIsTogglingId(null);
    }
  };

  const handleOpenDetailModal = (targetUser) => {
    setSelectedUser(targetUser);
    setIsDetailOpen(true);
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

  return (
    <AdminLayout title="Manage Users">
      <div className="space-y-6">
        
        {/* Search filter toolbar */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-2.5 pl-8 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm transition-all bg-white"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500">
              <thead className="text-xs uppercase bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Join Date</th>
                  <th className="px-6 py-4">Orders Count</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-2/3" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-3/4" /></td>
                      <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-12" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/3" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-8" /></td>
                      <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-16" /></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-gray-200 rounded w-24 ml-auto" /></td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-gray-400 font-semibold">
                      No user accounts found matching criteria.
                    </td>
                  </tr>
                ) : (
                  users.map((usr) => (
                    <tr key={usr.id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900 truncate max-w-[160px]" title={usr.name}>
                        {usr.name}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-600 select-all">
                        {usr.email}
                      </td>
                      <td className="px-6 py-4">
                        {usr.role === 'admin' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-100 uppercase">
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-gray-50 text-gray-800 border border-gray-150 uppercase">
                            Customer
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {formatDate(usr.createdAt)}
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-800 text-center sm:text-left sm:pl-10">
                        {usr.orderCount}
                      </td>
                      <td className="px-6 py-4">
                        {usr.isActive ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-800 border border-green-100">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-800 border border-red-100">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => handleOpenDetailModal(usr)}
                            className="text-violet-600 hover:text-violet-750 font-bold text-xs bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                          
                          {usr.id !== currentAdmin?.id ? (
                            <button
                              onClick={() => handleToggleActive(usr)}
                              disabled={isTogglingId === usr.id}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                usr.isActive 
                                  ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 hover:border-rose-300' 
                                  : 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100 hover:border-green-300'
                              }`}
                            >
                              {usr.isActive ? 'Deactivate' : 'Reactivate'}
                            </button>
                          ) : (
                            <span className="text-[10px] text-gray-400 font-semibold pr-2 select-none">
                              Self Account
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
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

      {/* USER DETAIL SUMMARY RECEIPT MODAL */}
      {isDetailOpen && selectedUser && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Header close trigger */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-905 flex items-center gap-2">
                User Profile details
                {selectedUser.isActive ? (
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-green-50 text-green-700">Active</span>
                ) : (
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-red-50 text-red-700">Inactive</span>
                )}
              </h2>
              <button 
                onClick={() => setIsDetailOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Profile Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-neutral-50 p-5 rounded-2xl border border-gray-100 leading-relaxed">
              <div>
                <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">Full Name</span>
                <span className="block font-bold text-gray-800 mt-0.5">{selectedUser.name}</span>
              </div>
              <div>
                <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">Email Address</span>
                <span className="block font-semibold text-gray-800 mt-0.5 select-all">{selectedUser.email}</span>
              </div>
              <div>
                <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">User Role</span>
                <span className="block font-bold text-gray-700 mt-0.5 uppercase">{selectedUser.role}</span>
              </div>
              <div>
                <span className="block font-medium text-gray-400 uppercase tracking-wider text-[9px]">Join Date</span>
                <span className="block font-semibold text-gray-700 mt-0.5">{formatDate(selectedUser.createdAt)}</span>
              </div>
            </div>

            {/* Order History summary table */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-900 border-b border-gray-50 pb-2">Recent Order Logs</h3>
              {selectedUser.recentOrders.length === 0 ? (
                <p className="text-center py-6 text-xs text-gray-400 font-semibold">This user hasn't made any purchases yet.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedUser.recentOrders.map((ord) => (
                    <div key={ord.id} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl hover:bg-neutral-50/50 transition-colors text-xs">
                      <div>
                        <span className="font-bold text-gray-900 select-all">#{ord.id.substring(0, 8)}</span>
                        <span className="text-[10px] text-gray-400 block mt-0.5">{formatDate(ord.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-gray-800">{formatPrice(ord.totalAmount)}</span>
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-lg ${
                          ord.status === 'delivered' 
                            ? 'bg-green-50 text-green-700' 
                            : ord.status === 'cancelled' 
                              ? 'bg-red-50 text-red-700' 
                              : 'bg-amber-50 text-amber-700'
                        } uppercase`}>
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="flex justify-end pt-4 border-t border-gray-100">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-neutral-50 text-xs font-semibold rounded-lg text-gray-700 transition-colors cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminUsers;
