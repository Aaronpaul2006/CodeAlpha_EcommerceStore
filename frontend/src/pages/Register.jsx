import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as registerApi } from '../api/auth.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Account Registration Page.
 */
const Register = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      tempErrors.name = 'Full Name is required';
    } else if (formData.name.trim().length < 2) {
      tempErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      tempErrors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      tempErrors.email = 'Please provide a valid email address';
    }

    if (!formData.password) {
      tempErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters';
    } else if (!/\d/.test(formData.password)) {
      tempErrors.password = 'Password must contain at least one number';
    }

    if (!formData.confirmPassword) {
      tempErrors.confirmPassword = 'Confirm password is required';
    } else if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await registerApi({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password
      });

      toast.success(response.message || 'Account registered successfully!');
      login(response.data.token, response.data.user);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Registration failed:', err);
      const errMsg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errMsg);

      if (err.response?.data?.errors) {
        const backendErrors = {};
        err.response.data.errors.forEach((item) => {
          backendErrors[item.field] = item.message;
        });
        setErrors(backendErrors);
      }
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
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Join ShopWave</span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">Create Your Account</h2>
          <p className="mt-2 text-xs text-slate-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-slate-900 hover:text-emerald-700 underline transition-colors">
              Sign In
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs font-bold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                errors.name ? 'border-rose-500' : 'border-slate-200'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-bold text-slate-600 mb-1">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="text"
              value={formData.email}
              onChange={handleChange}
              placeholder="customer@shopwave.com"
              className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                errors.email ? 'border-rose-500' : 'border-slate-200'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold text-slate-600 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full bg-slate-50 border rounded-xl p-2.5 pr-10 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                  errors.password ? 'border-rose-500' : 'border-slate-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-600 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full bg-slate-50 border rounded-xl p-2.5 pr-10 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                  errors.confirmPassword ? 'border-rose-500' : 'border-slate-200'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
