import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { getProducts, createProductAdmin, updateProductAdmin, deleteProductAdmin } from '../../api/product.api';
import { getCategories } from '../../api/category.api';
import toast from 'react-hot-toast';

/**
 * Admin Products Management Page.
 * Renders lists, query search boxes, category filters, edit/create forms, file upload selectors, and soft delete modals.
 */
const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter State
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // Null for create
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [form, setForm] = useState({
    name: '',
    categoryId: '',
    price: '',
    stock: '',
    description: '',
    isActive: true,
    imageFile: null,
    imagePreview: ''
  });

  const [formErrors, setFormErrors] = useState({});

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1); // Reset page on filter change
    }, 400);

    return () => clearTimeout(handler);
  }, [search, categoryId]);

  // Load categories list on startup
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const response = await getCategories();
        setCategories(response.data.categories || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = {
        limit: 10,
        page,
        includeInactive: 'true' // Admins should see active and inactive items
      };
      if (search.trim()) queryParams.search = search;
      if (categoryId) queryParams.categoryId = categoryId;

      const response = await getProducts(queryParams);
      setProducts(response.data.products || []);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
      toast.error('Failed to load products listing.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, categoryId, search]);

  const handleOpenAddModal = () => {
    setSelectedProduct(null);
    setForm({
      name: '',
      categoryId: categories[0]?.id?.toString() || '',
      price: '',
      stock: '',
      description: '',
      isActive: true,
      imageFile: null,
      imagePreview: ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setSelectedProduct(product);
    setForm({
      name: product.name || '',
      categoryId: product.categoryId?.toString() || '',
      price: product.price || '',
      stock: product.stock || '',
      description: product.description || '',
      isActive: !!product.isActive,
      imageFile: null,
      imagePreview: product.imageUrl 
        ? `${import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:3000'}${product.imageUrl}` 
        : ''
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenDeleteModal = (product) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file)
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Product name is required';
    if (!form.categoryId) errors.categoryId = 'Category is required';
    if (!form.price || parseFloat(form.price) <= 0) errors.price = 'Enter a valid price greater than 0';
    if (form.stock === '' || parseInt(form.stock, 10) < 0) errors.stock = 'Enter a valid stock number';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      // Build FormData payload to allow image uploads
      const data = new FormData();
      data.append('name', form.name.trim());
      data.append('categoryId', form.categoryId);
      data.append('price', form.price);
      data.append('stock', form.stock);
      data.append('description', form.description.trim());
      data.append('isActive', form.isActive ? 'true' : 'false');
      
      if (form.imageFile) {
        data.append('image', form.imageFile);
      }

      if (selectedProduct) {
        await updateProductAdmin(selectedProduct.id, data);
        toast.success('Product updated successfully!');
      } else {
        await createProductAdmin(data);
        toast.success('Product created successfully!');
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to save product details.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProductAdmin(selectedProduct.id);
      toast.success('Product deactivated successfully.');
      setIsDeleteOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(price);
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <AdminLayout title="Manage Products">
      <div className="space-y-6">
        
        {/* Header and Toolbar Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {/* Search filter */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 border border-gray-300 rounded-xl p-2 pl-8 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm transition-all bg-white"
              />
              <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            {/* Category Dropdown filter */}
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="border border-gray-300 rounded-xl p-2 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm bg-white cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-semibold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-sm hover:shadow cursor-pointer"
          >
            Add Product
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-500">
              <thead className="text-xs uppercase bg-gray-50 text-gray-700 font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-12 w-12 bg-gray-200 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-2/3" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/4" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/6" /></td>
                      <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-16" /></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-gray-200 rounded w-12 ml-auto" /></td>
                    </tr>
                  ))
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-gray-400 font-semibold">
                      No products found. Add catalog items or adjust filters.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => {
                    const imageUrl = prod.imageUrl ? `${backendBase}${prod.imageUrl}` : '';
                    return (
                      <tr key={prod.id} className="hover:bg-neutral-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="w-12 h-12 rounded-lg border border-gray-150 overflow-hidden flex items-center justify-center bg-gray-50 flex-shrink-0">
                            {imageUrl ? (
                              <img src={imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-tr from-violet-100 to-indigo-50 flex items-center justify-center">
                                <svg className="w-4 h-4 text-violet-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-900 truncate max-w-[200px]" title={prod.name}>
                          {prod.name}
                        </td>
                        <td className="px-6 py-4 text-xs font-semibold text-gray-600">
                          {prod.Category?.name || 'Uncategorized'}
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-800">
                          {formatPrice(prod.price)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${
                            Number(prod.stock) === 0 
                              ? 'bg-red-50 text-red-700' 
                              : Number(prod.stock) < 10 
                                ? 'bg-amber-50 text-amber-700' 
                                : 'bg-green-50 text-green-700'
                          }`}>
                            {prod.stock}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {prod.isActive ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-800 border border-green-100">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 border border-gray-200">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEditModal(prod)}
                              className="text-gray-400 hover:text-violet-600 p-1.5 hover:bg-neutral-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit product"
                            >
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleOpenDeleteModal(prod)}
                              className="text-gray-400 hover:text-rose-600 p-1.5 hover:bg-neutral-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete product"
                            >
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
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

      {/* CREATE / EDIT PRODUCT OVERLAY MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Header close trigger */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-905">
                {selectedProduct ? 'Edit Catalog Product' : 'Add Catalog Product'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form details */}
            <form onSubmit={handleFormSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="formName" className="block text-xs font-semibold text-gray-700">Product Name *</label>
                  <input
                    id="formName"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    placeholder="Wireless Headphones"
                    className={`mt-1 block w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all ${
                      formErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.name && <p className="mt-1 text-[11px] text-red-500">{formErrors.name}</p>}
                </div>

                {/* Category Selector */}
                <div>
                  <label htmlFor="formCategory" className="block text-xs font-semibold text-gray-700">Category *</label>
                  <select
                    id="formCategory"
                    required
                    value={form.categoryId}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, categoryId: e.target.value }));
                      if (formErrors.categoryId) setFormErrors((prev) => ({ ...prev, categoryId: '' }));
                    }}
                    className={`mt-1 block w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 bg-white transition-all cursor-pointer ${
                      formErrors.categoryId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {formErrors.categoryId && <p className="mt-1 text-[11px] text-red-500">{formErrors.categoryId}</p>}
                </div>

                {/* Status active toggle */}
                <div className="flex items-center mt-6">
                  <label htmlFor="formActive" className="flex items-center text-xs font-semibold text-gray-750 cursor-pointer select-none">
                    <input
                      id="formActive"
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded mr-3 cursor-pointer"
                    />
                    Listed Active Catalog
                  </label>
                </div>

                {/* Price input */}
                <div>
                  <label htmlFor="formPrice" className="block text-xs font-semibold text-gray-700">Price (INR) *</label>
                  <input
                    id="formPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, price: e.target.value }));
                      if (formErrors.price) setFormErrors((prev) => ({ ...prev, price: '' }));
                    }}
                    placeholder="2999"
                    className={`mt-1 block w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all ${
                      formErrors.price ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.price && <p className="mt-1 text-[11px] text-red-500">{formErrors.price}</p>}
                </div>

                {/* Stock input */}
                <div>
                  <label htmlFor="formStock" className="block text-xs font-semibold text-gray-700">Stock Inventory *</label>
                  <input
                    id="formStock"
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, stock: e.target.value }));
                      if (formErrors.stock) setFormErrors((prev) => ({ ...prev, stock: '' }));
                    }}
                    placeholder="25"
                    className={`mt-1 block w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all ${
                      formErrors.stock ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {formErrors.stock && <p className="mt-1 text-[11px] text-red-500">{formErrors.stock}</p>}
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label htmlFor="formDescription" className="block text-xs font-semibold text-gray-700">Product Description</label>
                  <textarea
                    id="formDescription"
                    rows="3"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Write detailed specifications..."
                    className="mt-1 block w-full border border-gray-300 rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all resize-none"
                  />
                </div>

                {/* Image upload selector & Preview */}
                <div className="sm:col-span-2 space-y-2">
                  <label htmlFor="formImage" className="block text-xs font-semibold text-gray-700">Product Visual Image</label>
                  <div className="flex gap-4 items-center">
                    <div className="w-16 h-16 rounded-xl border border-gray-150 overflow-hidden flex items-center justify-center bg-gray-50 flex-shrink-0">
                      {form.imagePreview ? (
                        <img src={form.imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-6 h-6 text-gray-350" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      )}
                    </div>
                    <input
                      id="formImage"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-xs text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 cursor-pointer"
                    />
                  </div>
                </div>

              </div>

              {/* Submit CTA */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 hover:bg-neutral-50 font-semibold rounded-lg text-gray-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm hover:shadow disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-rose-50 mb-3">
              <svg className="h-6 w-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h3 className="text-lg font-bold text-gray-905">Deactivate Product?</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Are you sure you want to deactivate <strong>{selectedProduct?.name}</strong>? This will soft-delete the catalog item and hide it from customer views.
            </p>

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-neutral-50 font-semibold rounded-lg text-gray-700 transition-colors cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminProducts;
