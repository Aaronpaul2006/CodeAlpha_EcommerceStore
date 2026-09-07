import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getProducts } from '../api/product.api';
import CartDrawer from './cart/CartDrawer';

/**
 * Scandinavian Minimalist Navbar with live autocomplete preview and Cart Drawer trigger.
 */
const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { itemsCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Live autocomplete search
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await getProducts({ search: searchQuery.trim(), limit: 5 });
        if (res.data?.products) {
          setSearchResults(res.data.products);
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchResults([]);
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isActive = (path) => location.pathname === path;

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <>
      {/* Top Banner Bar */}
      <div className="bg-slate-900 text-slate-300 text-[11px] font-medium py-1.5 px-4 text-center tracking-wide flex flex-wrap items-center justify-center gap-2 border-b border-slate-800">
        <span>🌿 Free Express Shipping on orders over ₹1,999</span>
        <span className="hidden sm:inline text-slate-600">•</span>
        <span className="text-emerald-400 font-semibold">100% Sustainable Scandinavian Collection</span>
      </div>

      {/* Main Sticky Navbar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center gap-4">
            
            {/* Brand Logo */}
            <div className="flex items-center gap-8">
              <Link 
                to="/" 
                className="flex items-center gap-2.5 group"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-emerald-400 shadow-md group-hover:bg-emerald-600 group-hover:text-slate-950 transition-all duration-300">
                  <span className="text-base font-bold">⚡</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-extrabold text-xl tracking-tight text-slate-900 leading-none">
                    ShopWave
                  </span>
                  <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold mt-0.5">
                    Nordic Goods
                  </span>
                </div>
              </Link>

              {/* Nav Route Links */}
              <div className="hidden md:flex items-center space-x-1">
                <Link 
                  to="/" 
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                    isActive('/') 
                      ? 'text-slate-900 bg-slate-100 font-extrabold' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Home
                </Link>
                <Link 
                  to="/products" 
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                    isActive('/products') 
                      ? 'text-slate-900 bg-slate-100 font-extrabold' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Shop Catalog
                </Link>
                {user?.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold tracking-wide transition-all ${
                      isActive('/admin') 
                        ? 'text-emerald-700 bg-emerald-50 font-extrabold' 
                        : 'text-emerald-600 hover:bg-emerald-50/80'
                    }`}
                  >
                    ⚙️ Admin Portal
                  </Link>
                )}
              </div>
            </div>

            {/* Quick Live Search Bar */}
            <div className="hidden lg:flex flex-1 max-w-sm mx-4 relative">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  placeholder="Search products, minimalist gear..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-100/80 border border-slate-200/60 rounded-full py-2 pl-9 pr-4 text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-100 transition-all"
                />
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </form>

              {/* Autocomplete Results Overlay */}
              {searchResults.length > 0 && (
                <div className="absolute top-12 left-0 right-0 bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden z-50 p-2 space-y-1 animate-fadeIn">
                  {searchResults.map((prod) => {
                    const rawImg = prod.imageUrl || '';
                    const imgUrl = rawImg.startsWith('http') ? rawImg : `${backendBase}${rawImg}`;
                    return (
                      <div
                        key={prod.id}
                        onClick={() => {
                          setSearchResults([]);
                          setSearchQuery('');
                          navigate(`/products/${prod.id}`);
                        }}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                          {imgUrl ? <img src={imgUrl} alt="" className="w-full h-full object-cover" /> : <span>🛍️</span>}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                          <p className="text-[11px] text-emerald-700 font-extrabold">₹{Number(prod.price).toLocaleString('en-IN')}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex items-center space-x-3">
              
              {/* Slide-Over Cart Trigger */}
              <button 
                onClick={() => setIsDrawerOpen(true)}
                className="relative p-2.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                title="Open Cart Drawer"
              >
                <svg className="h-5 w-5 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span className="hidden sm:inline text-xs font-bold text-slate-700">Cart</span>
                {itemsCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-extrabold text-white bg-emerald-600 rounded-full shadow-xs">
                    {itemsCount}
                  </span>
                )}
              </button>

              {/* User Authentication Status */}
              {isAuthenticated ? (
                <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                  <Link 
                    to="/profile" 
                    className="flex items-center space-x-2 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors py-1 px-2.5 rounded-full hover:bg-slate-100"
                  >
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-emerald-400 font-extrabold flex items-center justify-center text-xs">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline font-bold">{user?.name?.split(' ')[0] || 'User'}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 border border-slate-300 text-xs font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link 
                    to="/login" 
                    className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-1.5 border border-transparent text-xs font-bold rounded-lg text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-xs transition-all"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Cart Drawer Instance */}
      <CartDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
};

export default Navbar;

