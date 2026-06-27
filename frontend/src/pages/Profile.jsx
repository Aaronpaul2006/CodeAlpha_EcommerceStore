import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile as updateProfileApi, changePassword as changePasswordApi } from '../api/auth.api';
import toast from 'react-hot-toast';

/**
 * Profile Dashboard Page.
 * Allows customers to edit personal profiles and update user passwords.
 */
const Profile = () => {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState('info'); // 'info' | 'password'

  // Personal Info Form States
  const [infoForm, setInfoForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [infoErrors, setInfoErrors] = useState({});

  // Password Change Form States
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
      errors.phone = 'Please enter a valid phone number (10-15 digits)';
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

      // API outputs: { success, message, data: { user } }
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
    } else if (!/\d/.test(passForm.newPassword)) {
      errors.newPassword = 'New password must contain at least one number';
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

  // Get User Initials
  const getInitials = () => {
    if (!user?.name) return 'U';
    const parts = user.name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-gray-950 mb-8">My Account</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Avatar and Tab Navigation */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
            {/* Colored initials avatar */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-extrabold shadow-md mb-4 select-none">
              {getInitials()}
            </div>
            
            <h2 className="text-xl font-bold text-gray-950">{user?.name}</h2>
            <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
            <span className="mt-3 px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-violet-50 text-violet-700 border border-violet-100">
              {user?.role}
            </span>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white border border-gray-100 rounded-2xl p-3 shadow-sm space-y-1">
            <button
              onClick={() => setActiveTab('info')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'info' 
                  ? 'bg-violet-50 text-violet-600' 
                  : 'text-gray-600 hover:bg-neutral-50'
              }`}
            >
              Personal Information
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'password' 
                  ? 'bg-violet-50 text-violet-600' 
                  : 'text-gray-600 hover:bg-neutral-50'
              }`}
            >
              Change Password
            </button>
          </div>
        </div>

        {/* Right Column: Tab Forms details */}
        <div className="lg:col-span-8">
          
          {/* TAB 1: Personal Information */}
          {activeTab === 'info' && (
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                <h2 className="text-xl font-bold text-gray-955">Personal Information</h2>
                {!isEditingInfo && (
                  <button
                    onClick={() => setIsEditingInfo(true)}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-200 hover:border-violet-300 text-xs font-semibold rounded-lg text-gray-700 hover:text-violet-600 hover:bg-violet-50 transition-all cursor-pointer"
                  >
                    Edit Details
                  </button>
                )}
              </div>

              {isEditingInfo ? (
                <form onSubmit={handleInfoSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-700">Full Name</label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={infoForm.name}
                        onChange={handleInfoChange}
                        className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                          infoErrors.name ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {infoErrors.name && <p className="mt-1 text-xs text-red-500">{infoErrors.name}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-gray-700">Phone Number</label>
                      <input
                        id="phone"
                        name="phone"
                        type="text"
                        value={infoForm.phone}
                        onChange={handleInfoChange}
                        placeholder="9876543210"
                        className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                          infoErrors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {infoErrors.phone && <p className="mt-1 text-xs text-red-500">{infoErrors.phone}</p>}
                    </div>

                    {/* Address */}
                    <div className="sm:col-span-2">
                      <label htmlFor="address" className="block text-sm font-semibold text-gray-700">Permanent Address</label>
                      <textarea
                        id="address"
                        name="address"
                        rows="3"
                        value={infoForm.address}
                        onChange={handleInfoChange}
                        placeholder="Apartment details, city, state, PIN code"
                        className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all resize-none"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-gray-50">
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
                      className="px-4 py-2 border border-gray-200 hover:bg-neutral-50 text-sm font-semibold rounded-lg text-gray-700 transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingInfo}
                      className="px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm hover:shadow disabled:opacity-50 cursor-pointer"
                    >
                      {isSavingInfo ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                    <div>
                      <span className="block font-medium text-gray-400 uppercase tracking-wider text-[10px]">Email Address</span>
                      <span className="block font-semibold text-gray-800 mt-1 select-all">{user?.email}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-400 uppercase tracking-wider text-[10px]">Phone Number</span>
                      <span className="block font-semibold text-gray-805 mt-1">{user?.phone || 'Not provided'}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="block font-medium text-gray-400 uppercase tracking-wider text-[10px]">Shipping Address</span>
                      <span className="block font-semibold text-gray-805 mt-1 whitespace-pre-line leading-relaxed">
                        {user?.address || 'Not provided'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Change Password */}
          {activeTab === 'password' && (
            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
              <h2 className="text-xl font-bold text-gray-955 border-b border-gray-50 pb-3">Change Password</h2>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                {/* Current Password */}
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-semibold text-gray-700">Current Password</label>
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    value={passForm.currentPassword}
                    onChange={handlePassChange}
                    placeholder="••••••••"
                    className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                      passErrors.currentPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {passErrors.currentPassword && <p className="mt-1 text-xs text-red-500">{passErrors.currentPassword}</p>}
                </div>

                {/* New Password */}
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700">New Password</label>
                  <input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    value={passForm.newPassword}
                    onChange={handlePassChange}
                    placeholder="••••••••"
                    className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                      passErrors.newPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {passErrors.newPassword && <p className="mt-1 text-xs text-red-500">{passErrors.newPassword}</p>}
                </div>

                {/* Confirm New Password */}
                <div>
                  <label htmlFor="confirmNewPassword" className="block text-sm font-semibold text-gray-700">Confirm New Password</label>
                  <input
                    id="confirmNewPassword"
                    name="confirmNewPassword"
                    type="password"
                    value={passForm.confirmNewPassword}
                    onChange={handlePassChange}
                    placeholder="••••••••"
                    className={`mt-1 block w-full border rounded-lg p-2.5 shadow-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none text-sm transition-all ${
                      passErrors.confirmNewPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {passErrors.confirmNewPassword && <p className="mt-1 text-xs text-red-500">{passErrors.confirmNewPassword}</p>}
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-50">
                  <button
                    type="submit"
                    disabled={isSavingPass}
                    className="px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm hover:shadow disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingPass ? 'Changing Password...' : 'Change Password'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Profile;
