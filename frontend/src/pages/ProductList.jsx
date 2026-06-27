import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/product.api';
import { getCategories } from '../api/category.api';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';

/**
 * ProductList Page.
 * Displays e-commerce products grid with category list filter sidebar, sorting select, price sliders, and pagination.
 * Synchronizes search states with browser URL query searchParams.
 */
const ProductList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize filter parameters from URL query parameters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    categoryId: searchParams.get('categoryId') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: searchParams.get('page') || '1'
  });

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 12
  });
  const [loading, setLoading] = useState(true);

  // Sync state with back/forward history navigation parameter changes
  useEffect(() => {
    setFilters({
      search: searchParams.get('search') || '',
      categoryId: searchParams.get('categoryId') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      sort: searchParams.get('sort') || 'newest',
      page: searchParams.get('page') || '1'
    });
  }, [searchParams]);

  // Load categories list on startup
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const response = await getCategories();
        // Backend returns: { success, message, data: { categories } }
        setCategories(response.data.categories || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    
    fetchCats();
  }, []);

  // Fetch products whenever filters modify
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = {
          limit: 12,
          page: filters.page,
          sort: filters.sort
        };
        if (filters.search) queryParams.search = filters.search;
        if (filters.categoryId) queryParams.categoryId = filters.categoryId;
        if (filters.minPrice) queryParams.minPrice = filters.minPrice;
        if (filters.maxPrice) queryParams.maxPrice = filters.maxPrice;

        const response = await getProducts(queryParams);
        // Backend returns: { success, message, data: { products }, pagination }
        setProducts(response.data.products || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    // Reset to page 1 on parameter change
    const newFilters = { ...filters, [key]: value, page: '1' };
    setFilters(newFilters);

    // Sync URL queries
    const newParams = {};
    Object.keys(newFilters).forEach((fKey) => {
      if (newFilters[fKey]) {
        newParams[fKey] = newFilters[fKey];
      }
    });
    setSearchParams(newParams);
  };

  const handlePageChange = (pageNum) => {
    const newFilters = { ...filters, page: pageNum.toString() };
    setFilters(newFilters);

    const newParams = {};
    Object.keys(newFilters).forEach((fKey) => {
      if (newFilters[fKey]) {
        newParams[fKey] = newFilters[fKey];
      }
    });
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    const reset = {
      search: '',
      categoryId: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
      page: '1'
    };
    setFilters(reset);
    setSearchParams({});
  };

  // Render skeletal loading elements during API fetches
  const renderSkeletons = () => {
    return Array.from({ length: 8 }).map((_, idx) => (
      <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-4 animate-pulse">
        <div className="h-48 bg-gray-200 rounded-xl w-full" />
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-2/3" />
          <div className="h-3 bg-gray-200 rounded w-full" />
          <div className="h-3 bg-gray-200 rounded w-5/6" />
        </div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-5 bg-gray-200 rounded w-1/4" />
          <div className="h-8 bg-gray-200 rounded-lg w-1/3" />
        </div>
      </div>
    ));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Filter Component */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <ProductFilters
            categories={categories}
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />
        </aside>

        {/* Product Grid Catalog Area */}
        <main className="flex-grow">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Our Products</h2>
            {!loading && (
              <span className="text-xs font-semibold text-gray-500">
                Showing {products.length} of {pagination.totalItems} results
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {renderSkeletons()}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-bold text-gray-900 mb-1">No products found</h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mb-4">
                We couldn't find any products matching your filter criteria. Try adjusting your search term or price limits.
              </p>
              <button
                onClick={handleClearFilters}
                className="px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Product Cards Grid Layout */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>

              {/* Pagination controls */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-10">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="p-2 border border-gray-350 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                  >
                    <svg className="w-5 h-5 text-gray-650" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="text-sm font-semibold text-gray-700 px-4">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-2 border border-gray-350 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                  >
                    <svg className="w-5 h-5 text-gray-655" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}
        </main>

      </div>
    </div>
  );
};

export default ProductList;
