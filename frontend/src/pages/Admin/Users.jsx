import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { getAllUsersAdmin, toggleUserActiveAdmin } from '../../api/user.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Admin Users Management Page.
 */
const AdminUsers = () => {
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isTogglingId, setIsTogglingId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await getAllUsersAdmin();
      const allUsers = response.data.users || [];

      const filteredUsers = allUsers.filter((usr) => {
        const term = search.toLowerCase().trim();
        return (
          usr.name.toLowerCase().includes(term) ||
          usr.email.toLowerCase().includes(term)
        );
      });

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

  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const handleToggleActive = async (targetUser) => {
    if (targetUser.id === currentAdmin?.id) {
      toast.error('You cannot deactivate your own account.');
      return;
    }

    setIsTogglingId(targetUser.id);
    try {
      const response = await toggleUserActiveAdmin(targetUser.id);
      toast.success(response.message || 'User status updated.');
      
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, isActive: !u.isActive } : u))
      );
      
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

  return (
    <AdminLayout title="User Management">
      <div className="space-y-6">
        
        {/* Search toolbar */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 bg-white border border-slate-200/80 rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 transition-all shadow-xs"
          />
        </div>

        {/* Data Table */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="text-[10px] uppercase bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4">Orders</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-medium">Loading User Accounts...</td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-semibold">
                      No user accounts found.
                    </td>
                  </tr>
                ) : (
                  users.map((usr) => (
                    <tr key={usr.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-3 font-bold text-slate-900 truncate max-w-[160px]">
                        {usr.name}
                      </td>
                      <td className="px-6 py-3 font-semibold text-slate-600 select-all">
                        {usr.email}
                      </td>
                      <td className="px-6 py-3">
                        {usr.role === 'admin' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
                            Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                            Customer
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-slate-500">
                        {formatDate(usr.createdAt)}
                      </td>
                      <td className="px-6 py-3 font-bold text-slate-800">
                        {usr.orderCount}
                      </td>
                      <td className="px-6 py-3">
                        {usr.isActive ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-right space-x-2">
                        <button
                          onClick={() => handleOpenDetailModal(usr)}
                          className="px-2.5 py-1 border border-slate-200 text-xs font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                        >
                          Details
                        </button>
                        
                        {usr.id !== currentAdmin?.id ? (
                          <button
                            onClick={() => handleToggleActive(usr)}
                            disabled={isTogglingId === usr.id}
                            className={`px-2.5 py-1 border text-xs font-bold rounded-lg transition-all cursor-pointer ${
                              usr.isActive 
                                ? 'bg-rose-50 border-rose-200/60 text-rose-600 hover:bg-rose-100' 
                                : 'bg-emerald-50 border-emerald-200/60 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {usr.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold">Self</span>
                        )}
                      </td>
                    </tr>
                  ))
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

      {/* USER DETAIL MODAL */}
      {isDetailOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-6 max-h-[90vh] overflow-y-auto border border-slate-200/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                User Details
                {selectedUser.isActive ? (
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-md bg-emerald-50 text-emerald-700">Active</span>
                ) : (
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-md bg-rose-50 text-rose-600">Inactive</span>
                )}
              </h2>
              <button 
                onClick={() => setIsDetailOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-5 rounded-xl border border-slate-200/60">
              <div>
                <span className="block font-bold text-slate-400 uppercase tracking-wider text-[9px]">Full Name</span>
                <span className="block font-bold text-slate-900 mt-0.5">{selectedUser.name}</span>
              </div>
              <div>
                <span className="block font-bold text-slate-400 uppercase tracking-wider text-[9px]">Email</span>
                <span className="block font-semibold text-slate-900 mt-0.5 select-all">{selectedUser.email}</span>
              </div>
              <div>
                <span className="block font-bold text-slate-400 uppercase tracking-wider text-[9px]">Role</span>
                <span className="block font-bold text-slate-800 mt-0.5 uppercase">{selectedUser.role}</span>
              </div>
              <div>
                <span className="block font-bold text-slate-400 uppercase tracking-wider text-[9px]">Joined Date</span>
                <span className="block font-semibold text-slate-800 mt-0.5">{formatDate(selectedUser.createdAt)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">Recent User Orders</h3>
              {selectedUser.recentOrders.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400 font-medium">No order history found for this user.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedUser.recentOrders.map((ord) => (
                    <div key={ord.id} className="flex justify-between items-center p-3 border border-slate-100 rounded-xl bg-slate-50 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 select-all">#{ord.id.substring(0, 8)}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{formatDate(ord.createdAt)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900">{formatPrice(ord.totalAmount)}</span>
                        <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-50 text-emerald-700 uppercase">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-50"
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
