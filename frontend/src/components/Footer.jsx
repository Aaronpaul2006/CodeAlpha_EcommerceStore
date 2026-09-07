import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    toast.success('Thank you for subscribing to ShopWave updates!');
    setEmail('');
  };

  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group inline-flex">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
                ⚡
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                ShopWave
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm font-normal">
              Curated Scandinavian minimalist goods for your everyday lifestyle. Sustainable materials, precision craftsmanship, and timeless design.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-semibold tracking-wide text-emerald-400 uppercase">100% Carbon Neutral Delivery</span>
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Catalog</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/products" className="hover:text-white transition-colors">All Products</Link>
              </li>
              <li>
                <Link to="/products?category=electronics" className="hover:text-white transition-colors">Electronics</Link>
              </li>
              <li>
                <Link to="/products?category=apparel" className="hover:text-white transition-colors">Apparel & Fashion</Link>
              </li>
              <li>
                <Link to="/products?category=home" className="hover:text-white transition-colors">Home & Living</Link>
              </li>
              <li>
                <Link to="/products?category=accessories" className="hover:text-white transition-colors">Accessories</Link>
              </li>
            </ul>
          </div>

          {/* Customer Support Column */}
          <div>
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4">Customer Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">My Account</Link>
              </li>
              <li>
                <span className="text-slate-400 cursor-pointer hover:text-white transition-colors">Shipping & Returns</span>
              </li>
              <li>
                <span className="text-slate-400 cursor-pointer hover:text-white transition-colors">Warranty & Guarantee</span>
              </li>
              <li>
                <span className="text-slate-400 cursor-pointer hover:text-white transition-colors">FAQ & Support</span>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider">Stay Connected</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Subscribe to receive weekly curated drops and exclusive member-only releases.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-900/30 cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ShopWave Store. All rights reserved. Designed with Scandinavian precision.</p>
          <div className="flex items-center space-x-6">
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer transition-colors">Cookie Settings</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
