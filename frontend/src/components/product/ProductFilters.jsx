import React, { useState, useEffect } from 'react';

/**
 * Scandinavian Minimalist ProductFilters component.
 */
const ProductFilters = ({ categories, filters, onFilterChange, onClearFilters }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(filters.search || '');

  useEffect(() => {
    setLocalSearch(filters.search || '');
  }, [filters.search]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== (filters.search || '')) {
        onFilterChange('search', localSearch);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [localSearch]);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-6">
      {/* Mobile Collapse Toggle Header */}
      <div className="flex items-center justify-between sm:border-b sm:border-slate-100 sm:pb-4">
        <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">Filters</h3>
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="sm:hidden inline-flex items-center px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {isOpen ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Filter Body */}
      <div className={`${isOpen ? 'block' : 'hidden'} sm:block space-y-6`}>
        {/* Search */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Search
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Search catalog..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 pl-9 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-medium text-slate-900 transition-all"
            />
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Categories */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Category
          </label>
          <div className="space-y-2">
            <label className="flex items-center text-xs font-medium text-slate-700 cursor-pointer hover:text-slate-900 transition-colors">
              <input
                type="radio"
                name="categoryId"
                checked={!filters.categoryId}
                onChange={() => onFilterChange('categoryId', '')}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded-full mr-3 cursor-pointer"
              />
              All Categories
            </label>
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center text-xs font-medium text-slate-700 cursor-pointer hover:text-slate-900 transition-colors">
                <input
                  type="radio"
                  name="categoryId"
                  checked={Number(filters.categoryId) === cat.id}
                  onChange={() => onFilterChange('categoryId', cat.id.toString())}
                  className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded-full mr-3 cursor-pointer"
                />
                {cat.name}
              </label>
            ))}
          </div>
        </div>

        {/* Price Limits */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Price Range (₹)
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              placeholder="Min"
              min="0"
              value={filters.minPrice || ''}
              onChange={(e) => onFilterChange('minPrice', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-2 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
            <span className="text-slate-400 text-xs">-</span>
            <input
              type="number"
              placeholder="Max"
              min="0"
              value={filters.maxPrice || ''}
              onChange={(e) => onFilterChange('maxPrice', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-2 text-xs font-medium text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Sort criteria */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Sort Order
          </label>
          <select
            value={filters.sort || 'newest'}
            onChange={(e) => onFilterChange('sort', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Reset Button */}
        <button
          onClick={onClearFilters}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 border border-slate-200 hover:border-slate-400 text-xs font-bold rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
        >
          Reset All Filters
        </button>
      </div>
    </div>
  );
};

export default ProductFilters;
