import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile as updateProfileApi, changePassword as changePasswordApi } from '../api/auth.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Profile Dashboard Page.
 */
const Profile = () => {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('info');

  const [infoForm, setInfoForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoErrors, setInfoErrors] = useState({});

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [isSavingPass, setIsSavingPass] = useState(false);
  const [passErrors, setPassErrors] = useState({});

  const handleInfoChange = (e) => {
    const { name, value } = e.target;
    setInfoForm((prev) => ({ ...prev, [name]: value }));
    if (infoErrors[name]) {
      setInfoErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePassChange = (e) => {
    const { name, value } = e.target;
    setPassForm((prev) => ({ ...prev, [name]: value }));
    if (passErrors[name]) {
      setPassErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateInfo = () => {
    const errors = {};
    if (!infoForm.name.trim()) {
      errors.name = 'Name is required';
    } else if (infoForm.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (infoForm.phone.trim() && !/^\+?[0-9\s-]{10,15}$/.test(infoForm.phone.trim())) {
      errors.phone = 'Please enter a valid phone number';
    }

    setInfoErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInfoSubmit = async (e) => {
    e.preventDefault();
    if (!validateInfo()) return;

    setIsSavingInfo(true);
    try {
      const response = await updateProfileApi({
        name: infoForm.name.trim(),
        phone: infoForm.phone.trim(),
        address: infoForm.address.trim()
      });

      toast.success(response.message || 'Profile updated successfully!');
      updateUser(response.data.user);
      setIsEditingInfo(false);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update profile details.');
    } finally {
      setIsSavingInfo(false);
    }
  };

  const validatePassword = () => {
    const errors = {};
    if (!passForm.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    if (!passForm.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (passForm.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
    }

    if (!passForm.confirmNewPassword) {
      errors.confirmNewPassword = 'Confirm your new password';
    } else if (passForm.newPassword !== passForm.confirmNewPassword) {
      errors.confirmNewPassword = 'Passwords do not match';
    }

    setPassErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setIsSavingPass(true);
    try {
      const response = await changePasswordApi({
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword
      });

      toast.success(response.message || 'Password changed successfully!');
      setPassForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setIsSavingPass(false);
    }
  };

  const getInitials = () => {
    if (!user?.name) return 'U';
    const parts = user.name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 pb-4 border-b border-slate-200/80">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Account Dashboard</span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">My Settings</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Avatar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-slate-900 text-emerald-400 flex items-center justify-center text-2xl font-extrabold mb-3 shadow-xs">
                {getInitials()}
              </div>
              
              <h2 className="text-lg font-extrabold text-slate-900">{user?.name}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
              <span className="mt-3 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                {user?.role} Account
              </span>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-2 shadow-xs space-y-1">
              <button
                onClick={() => setActiveTab('info')}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'info' 
                    ? 'bg-slate-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Personal Details
              </button>
              <button
                onClick={() => setActiveTab('password')}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'password' 
                    ? 'bg-slate-900 text-white' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Security & Password
              </button>
            </div>
          </div>

          {/* Right Column: Tab Forms */}
          <div className="lg:col-span-8">
            
            {activeTab === 'info' && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wider">Personal Details</h2>
                  {!isEditingInfo && (
                    <button
                      onClick={() => setIsEditingInfo(true)}
                      className="px-3.5 py-1.5 border border-slate-200 text-xs font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                    >
                      Edit Info
                    </button>
                  )}
                </div>

                {isEditingInfo ? (
                  <form onSubmit={handleInfoSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-xs font-bold text-slate-600 mb-1">Full Name</label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          value={infoForm.name}
                          onChange={handleInfoChange}
                          className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                            infoErrors.name ? 'border-rose-500' : 'border-slate-200'
                          }`}
                        />
                        {infoErrors.name && <p className="mt-1 text-xs text-rose-500">{infoErrors.name}</p>}
                      </div>

                      <div>
                        <label htmlFor="phone" className="block text-xs font-bold text-slate-600 mb-1">Phone Number</label>
                        <input
                          id="phone"
                          name="phone"
                          type="text"
                          value={infoForm.phone}
                          onChange={handleInfoChange}
                          placeholder="9876543210"
                          className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                            infoErrors.phone ? 'border-rose-500' : 'border-slate-200'
                          }`}
                        />
                        {infoErrors.phone && <p className="mt-1 text-xs text-rose-500">{infoErrors.phone}</p>}
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="address" className="block text-xs font-bold text-slate-600 mb-1">Shipping Address</label>
                        <textarea
                          id="address"
                          name="address"
                          rows="3"
                          value={infoForm.address}
                          onChange={handleInfoChange}
                          placeholder="Address, city, state, PIN"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setInfoForm({
                            name: user?.name || '',
                            phone: user?.phone || '',
                            address: user?.address || ''
                          });
                          setIsEditingInfo(false);
                          setInfoErrors({});
                        }}
                        className="px-4 py-2 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingInfo}
                        className="px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs cursor-pointer"
                      >
                        {isSavingInfo ? 'Saving...' : 'Save Profile'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-normal">
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Email</span>
                      <span className="block font-bold text-slate-900 mt-1 select-all">{user?.email}</span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Phone</span>
                      <span className="block font-semibold text-slate-800 mt-1">{user?.phone || 'Not provided'}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Default Address</span>
                      <span className="block font-semibold text-slate-800 mt-1 leading-relaxed">
                        {user?.address || 'Not provided'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'password' && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
                <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">Update Password</h2>

                <form onSubmit={handlePasswordSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="currentPassword" className="block text-xs font-bold text-slate-600 mb-1">Current Password</label>
                    <input
                      id="currentPassword"
                      name="currentPassword"
                      type="password"
                      value={passForm.currentPassword}
                      onChange={handlePassChange}
                      placeholder="••••••••"
                      className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                        passErrors.currentPassword ? 'border-rose-500' : 'border-slate-200'
                      }`}
                    />
                    {passErrors.currentPassword && <p className="mt-1 text-xs text-rose-500">{passErrors.currentPassword}</p>}
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-xs font-bold text-slate-600 mb-1">New Password</label>
                    <input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      value={passForm.newPassword}
                      onChange={handlePassChange}
                      placeholder="••••••••"
                      className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                        passErrors.newPassword ? 'border-rose-500' : 'border-slate-200'
                      }`}
                    />
                    {passErrors.newPassword && <p className="mt-1 text-xs text-rose-500">{passErrors.newPassword}</p>}
                  </div>

                  <div>
                    <label htmlFor="confirmNewPassword" className="block text-xs font-bold text-slate-600 mb-1">Confirm New Password</label>
                    <input
                      id="confirmNewPassword"
                      name="confirmNewPassword"
                      type="password"
                      value={passForm.confirmNewPassword}
                      onChange={handlePassChange}
                      placeholder="••••••••"
                      className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-emerald-500 transition-all ${
                        passErrors.confirmNewPassword ? 'border-rose-500' : 'border-slate-200'
                      }`}
                    />
                    {passErrors.confirmNewPassword && <p className="mt-1 text-xs text-rose-500">{passErrors.confirmNewPassword}</p>}
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-100">
                    <button
                      type="submit"
                      disabled={isSavingPass}
                      className="px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      {isSavingPass ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
