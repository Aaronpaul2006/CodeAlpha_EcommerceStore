import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getProductById } from '../api/product.api';
import toast from 'react-hot-toast';

/**
 * Scandinavian Minimalist Product Details Page.
 */
const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await getProductById(id);
        if (response.success && response.data.product) {
          setProduct(response.data.product);
        } else {
          setError('Product not found.');
        }
      } catch (err) {
        console.error('Failed to load product detail:', err);
        setError(err.response?.data?.message || 'Product not found or has been deactivated.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleIncrement = () => {
    if (quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    } else {
      toast.error(`Only ${product.stock} units available in stock.`);
    }
  };

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast.error('Product is currently out of stock.');
      return;
    }
    addToCart(product, quantity);
    toast.success(`${quantity}x ${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      toast.error('Product is currently out of stock.');
      return;
    }
    addToCart(product, quantity);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-1/4 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-slate-200 rounded-2xl h-[450px] w-full" />
          <div className="space-y-6">
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-10 bg-slate-200 rounded w-3/4" />
            <div className="h-6 bg-slate-200 rounded w-1/4" />
            <div className="h-24 bg-slate-200 rounded w-full" />
            <div className="h-12 bg-slate-200 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <svg className="w-12 h-12 text-slate-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Product Not Available</h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">{error || 'This product is no longer active.'}</p>
        <Link 
          to="/products" 
          className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all shadow-xs"
        >
          ← Return to Shop Catalog
        </Link>
      </div>
    );
  }

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';
  const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="text-xs font-medium text-slate-500 mb-8" aria-label="Breadcrumb">
          <ol className="list-none p-0 inline-flex items-center space-x-2">
            <li>
              <Link to="/" className="hover:text-slate-900 transition-colors">Home</Link>
            </li>
            <li className="text-slate-300">/</li>
            <li>
              <Link to="/products" className="hover:text-slate-900 transition-colors">Products</Link>
            </li>
            {product.Category?.name && (
              <>
                <li className="text-slate-300">/</li>
                <li>
                  <Link to={`/products?categoryId=${product.categoryId}`} className="hover:text-slate-900 transition-colors">
                    {product.Category.name}
                  </Link>
                </li>
              </>
            )}
            <li className="text-slate-300">/</li>
            <li className="text-slate-900 font-bold truncate max-w-xs">{product.name}</li>
          </ol>
        </nav>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Left: Product Image Box */}
          <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs p-4 flex items-center justify-center min-h-[420px] lg:h-[520px]">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover max-h-[480px] rounded-xl hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center min-h-[350px]">
                <svg className="w-16 h-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>

          {/* Right: Info Column */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs space-y-6">
            <div>
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  product.stock > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' : 'bg-rose-50 text-rose-600'
                }`}>
                  {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Currently Unavailable'}
                </span>
                <span className="text-xs text-slate-400 font-semibold">SKU: NORD-{product.id?.slice(0, 6).toUpperCase()}</span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {product.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs text-emerald-700 font-bold uppercase">Carbon Neutral Shipping Included</span>
              </div>
            </div>

            {/* Tabbed Specs */}
            <div className="border-t border-slate-100 pt-6">
              <div className="flex border-b border-slate-200 text-xs font-bold space-x-6 mb-4">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'description' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'details' ? 'border-slate-900 text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Materials & Care
                </button>
              </div>

              {activeTab === 'description' ? (
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {product.description}
                </p>
              ) : (
                <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4">
                  <li>Engineered from sustainable Nordic raw materials</li>
                  <li>Tested to stringent European quality standards</li>
                  <li>Clean minimal aesthetic designed to match any environment</li>
                </ul>
              )}
            </div>

            {/* Quantity Selector & Action Controls */}
            <div className="border-t border-slate-100 pt-6 space-y-5">
              {product.stock > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Quantity</span>
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                    <button 
                      onClick={handleDecrement} 
                      disabled={quantity <= 1}
                      className="px-3.5 py-1.5 text-slate-600 hover:text-slate-900 font-extrabold disabled:opacity-30 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 font-bold text-slate-900 text-xs select-none">{quantity}</span>
                    <button 
                      onClick={handleIncrement} 
                      disabled={quantity >= product.stock}
                      className="px-3.5 py-1.5 text-slate-600 hover:text-slate-900 font-extrabold disabled:opacity-30 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                {product.stock > 0 ? (
                  <>
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 px-6 py-3 border border-slate-900 text-xs font-bold rounded-xl text-slate-900 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                    >
                      Add to Cart
                    </button>
                    <button
                      onClick={handleBuyNow}
                      className="flex-1 px-6 py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      Buy Now
                    </button>
                  </>
                ) : (
                  <button
                    disabled
                    className="w-full px-6 py-3 text-xs font-bold rounded-xl text-slate-400 bg-slate-100 cursor-not-allowed"
                  >
                    Item Out of Stock
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default ProductDetail;
