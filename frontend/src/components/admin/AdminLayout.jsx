import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Scandinavian Minimalist AdminLayout wrapper component.
 */
const AdminLayout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: '📊' },
    { name: 'Products', path: '/admin/products', icon: '📦' },
    { name: 'Orders', path: '/admin/orders', icon: '📑' },
    { name: 'Users', path: '/admin/users', icon: '👥' }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-400 flex items-center justify-center text-slate-950 font-extrabold text-sm shadow-xs">
          ⚡
        </div>
        <div>
          <span className="font-extrabold text-white text-base tracking-tight block leading-none">ShopWave</span>
          <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Admin Portal</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-6 space-y-1.5">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.path === '/admin'}
            className={({ isActive }) => 
              `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                isActive 
                  ? 'bg-emerald-400 text-slate-950 shadow-xs' 
                  : 'hover:bg-slate-800 hover:text-white text-slate-400'
              }`
            }
            onClick={() => setMobileOpen(false)}
          >
            <span className="text-base">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Logout Action */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all cursor-pointer"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 flex">
      {/* 1. Desktop fixed sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 border-r border-slate-800">
        <SidebarContent />
      </aside>

      {/* 2. Mobile sidebar drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-xs flex-1 flex flex-col bg-slate-900">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* 3. Main layout container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar headers */}
        <header className="bg-white border-b border-slate-200/80 h-16 flex items-center justify-between px-6 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              ☰
            </button>
            <h1 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">{title}</h1>
          </div>

          {/* Admin Credentials info */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200/60 hidden sm:inline">
              Administrator
            </span>
            <div className="h-8 w-8 rounded-full bg-slate-900 text-emerald-400 font-extrabold flex items-center justify-center text-xs">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <span className="text-xs font-bold text-slate-900">{user?.name}</span>
          </div>
        </header>

        {/* Content slot */}
        <main className="flex-grow p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
