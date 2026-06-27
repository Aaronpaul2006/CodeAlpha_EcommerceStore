import React, { useState, useEffect } from 'react';

/**
 * ProductFilters component containing category selections, sorting metrics, and price limits.
 */
const ProductFilters = ({ categories, filters, onFilterChange, onClearFilters }) => {
  const [isOpen, setIsOpen] = useState(false); // Collapsible on mobile state
  const [localSearch, setLocalSearch] = useState(filters.search || '');

  // Sync local search state with parent filters
  useEffect(() => {
    setLocalSearch(filters.search || '');
  }, [filters.search]);

  // Debounce the local search input before calling onFilterChange
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== (filters.search || '')) {
        onFilterChange('search', localSearch);
      }
    }, 400);

    return () => {
      clearTimeout(handler);
    };
  }, [localSearch]);

  const handlePriceChange = (field, val) => {
    onFilterChange(field, val);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm space-y-6">
      {/* Mobile Collapse Toggle Header */}
      <div className="flex items-center justify-between sm:border-b sm:border-gray-50 sm:pb-4">
        <h3 className="text-lg font-bold text-gray-900">Filters</h3>
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="sm:hidden inline-flex items-center px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          {isOpen ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Filter Body (Visible always on desktop, toggled on mobile) */}
      <div className={`${isOpen ? 'block' : 'hidden'} sm:block space-y-6`}>
        {/* Search */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Search
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-2.5 pl-9 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm transition-all"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
            Category
          </label>
          <div className="space-y-2">
            <label className="flex items-center text-sm text-gray-700 cursor-pointer">
              <input
                type="radio"
                name="categoryId"
                checked={!filters.categoryId}
                onChange={() => onFilterChange('categoryId', '')}
                className="w-4 h-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded-full mr-3 cursor-pointer"
              />
              All Categories
            </label>
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center text-sm text-gray-700 cursor-pointer">
                <input
                  type="radio"
                  name="categoryId"
                  checked={Number(filters.categoryId) === cat.id}
                  onChange={() => onFilterChange('categoryId', cat.id.toString())}
                  className="w-4 h-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded-full mr-3 cursor-pointer"
                />
                {cat.name}
              </label>
            ))}
          </div>
        </div>

        {/* Price Limits */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Price Range
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              placeholder="Min"
              min="0"
              value={filters.minPrice || ''}
              onChange={(e) => handlePriceChange('minPrice', e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-2 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm transition-all"
            />
            <span className="text-gray-400 text-xs">-</span>
            <input
              type="number"
              placeholder="Max"
              min="0"
              value={filters.maxPrice || ''}
              onChange={(e) => handlePriceChange('maxPrice', e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-2 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm transition-all"
            />
          </div>
        </div>

        {/* Sort criteria */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
            Sort By
          </label>
          <select
            value={filters.sort || 'newest'}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            className="w-full border border-gray-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm bg-white transition-all cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Reset Buttons */}
        <button
          onClick={onClearFilters}
          className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-200 hover:border-violet-300 text-xs font-semibold rounded-xl text-gray-700 hover:text-violet-600 hover:bg-violet-50 transition-all cursor-pointer"
        >
          Clear Filters
        </button>
      </div>
    </div>
  );
};

export default ProductFilters;
