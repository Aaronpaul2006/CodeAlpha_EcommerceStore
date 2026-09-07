import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginApi } from '../api/auth.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Sign In Page.
 */
const Login = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setApiError('');
    try {
      const response = await loginApi({
        email: email.trim().toLowerCase(),
        password: password
      });

      toast.success(response.message || `Welcome back, ${response.data.user.name}!`);
      login(response.data.token, response.data.user);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login failed:', err);
      const errMsg = err.response?.data?.message || 'Invalid email or password.';
      setApiError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full space-y-8 bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs">
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 font-extrabold flex items-center justify-center mx-auto mb-3">
            ⚡
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Account Portal</span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">Sign In to ShopWave</h2>
          <p className="mt-2 text-xs text-slate-500 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-slate-900 hover:text-emerald-700 underline transition-colors">
              Create an account
            </Link>
          </p>
        </div>

        {apiError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium" role="alert">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-600 mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="text"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (apiError) setApiError('');
                }}
                placeholder="customer@shopwave.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-600 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (apiError) setApiError('');
                  }}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 pr-10 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
