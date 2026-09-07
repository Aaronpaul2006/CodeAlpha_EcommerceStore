import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { getProducts, createProductAdmin, updateProductAdmin, deleteProductAdmin } from '../../api/product.api';
import { getCategories } from '../../api/category.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Admin Products Management Page.
 */
const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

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

  useEffect(() => {
    const handler = setTimeout(() => {
      setPage(1);
    }, 400);

    return () => clearTimeout(handler);
  }, [search, categoryId]);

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

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const queryParams = {
        limit: 10,
        page,
        includeInactive: 'true'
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
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';

  return (
    <AdminLayout title="Catalog Management">
      <div className="space-y-6">
        
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 bg-white border border-slate-200/80 rounded-xl p-2.5 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500 transition-all shadow-xs"
            />

            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="bg-white border border-slate-200/80 rounded-xl p-2.5 text-xs font-bold text-slate-900 outline-none focus:border-emerald-500 transition-all cursor-pointer shadow-xs"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-xs cursor-pointer"
          >
            + Add New Product
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="text-[10px] uppercase bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-medium">Loading Catalog Items...</td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-10 text-slate-400 font-semibold">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((prod) => {
                    const imageUrl = prod.imageUrl ? `${backendBase}${prod.imageUrl}` : '';
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-3">
                          <div className="w-10 h-10 rounded-lg border border-slate-100 overflow-hidden flex items-center justify-center bg-slate-50 flex-shrink-0">
                            {imageUrl ? (
                              <img src={imageUrl} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs">🛍️</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-3 font-bold text-slate-900 truncate max-w-[200px]">
                          {prod.name}
                        </td>
                        <td className="px-6 py-3 text-slate-600 font-medium">
                          {prod.Category?.name || 'Uncategorized'}
                        </td>
                        <td className="px-6 py-3 font-extrabold text-slate-900">
                          {formatPrice(prod.price)}
                        </td>
                        <td className="px-6 py-3">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            Number(prod.stock) === 0 
                              ? 'bg-rose-50 text-rose-600 border border-rose-200/60' 
                              : Number(prod.stock) < 10 
                                ? 'bg-amber-50 text-amber-700 border border-amber-200/60' 
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                          }`}>
                            {prod.stock}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          {prod.isActive ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-500">
                              Inactive
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEditModal(prod)}
                            className="px-2.5 py-1 border border-slate-200 text-xs font-bold rounded-lg text-slate-700 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleOpenDeleteModal(prod)}
                            className="px-2.5 py-1 border border-slate-200 text-xs font-bold rounded-lg text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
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

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto border border-slate-200/80">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                {selectedProduct ? 'Edit Catalog Product' : 'Add Catalog Product'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="formName" className="block font-bold text-slate-600 mb-1">Product Name *</label>
                  <input
                    id="formName"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label htmlFor="formCategory" className="block font-bold text-slate-600 mb-1">Category *</label>
                  <select
                    id="formCategory"
                    required
                    value={form.categoryId}
                    onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center mt-4">
                  <label htmlFor="formActive" className="flex items-center text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      id="formActive"
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 text-emerald-600 rounded mr-2"
                    />
                    Listed Active Product
                  </label>
                </div>

                <div>
                  <label htmlFor="formPrice" className="block font-bold text-slate-600 mb-1">Price (₹) *</label>
                  <input
                    id="formPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label htmlFor="formStock" className="block font-bold text-slate-600 mb-1">Stock Quantity *</label>
                  <input
                    id="formStock"
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="formDescription" className="block font-bold text-slate-600 mb-1">Description</label>
                  <textarea
                    id="formDescription"
                    rows="3"
                    value={form.description}
                    onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 outline-none focus:border-emerald-500 resize-none"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label htmlFor="formImage" className="block font-bold text-slate-600">Product Image File</label>
                  <input
                    id="formImage"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-xs text-slate-500 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs"
                >
                  {isSaving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {isDeleteOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center border border-slate-200/80">
            <h3 className="text-base font-bold text-slate-900">Deactivate Product?</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to deactivate <strong>{selectedProduct?.name}</strong>?
            </p>

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="px-4 py-2 border border-slate-200 text-xs font-bold rounded-xl text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-xs"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

    </AdminLayout>
  );
};

export default AdminProducts;
