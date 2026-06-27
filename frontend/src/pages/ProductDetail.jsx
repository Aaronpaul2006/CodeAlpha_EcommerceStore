import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getProductById } from '../api/product.api';
import toast from 'react-hot-toast';

/**
 * Product Details Page.
 * Displays large image, category breadcrumbs, formatted INR pricing, stock status, quantity increments, and Cart actions.
 */
const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Retrieve product details on mount
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await getProductById(id);
        // Backend output: { success, message, data: { product } }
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
      currency: 'INR'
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

  // Render stock inventory badge
  const renderStockBadge = () => {
    const stock = Number(product.stock);
    if (stock <= 0) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          Currently Unavailable
        </span>
      );
    } else if (stock < 5) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
          Only {stock} left in stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
        In Stock
      </span>
    );
  };

  // Render loading skeletons
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="h-4 bg-gray-250 rounded w-1/4 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-gray-250 rounded-2xl h-[450px] w-full" />
          <div className="space-y-6">
            <div className="h-4 bg-gray-250 rounded w-1/3" />
            <div className="h-10 bg-gray-250 rounded w-3/4" />
            <div className="h-6 bg-gray-250 rounded w-1/4" />
            <div className="h-24 bg-gray-250 rounded w-full" />
            <div className="h-12 bg-gray-250 rounded w-1/3" />
            <div className="h-12 bg-gray-250 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Render error screen (e.g. 404 Not Found)
  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Available</h2>
        <p className="text-gray-500 max-w-md mx-auto mb-6">{error || 'This product is no longer active or could not be found.'}</p>
        <Link 
          to="/products" 
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg text-white bg-violet-600 hover:bg-violet-700 transition-colors shadow-sm"
        >
          &larr; Return to Catalog
        </Link>
      </div>
    );
  }

  const backendBase = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:3000';
  const imageUrl = product.imageUrl ? `${backendBase}${product.imageUrl}` : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Category Breadcrumbs */}
      <nav className="text-sm font-medium text-gray-500 mb-8" aria-label="Breadcrumb">
        <ol className="list-none p-0 inline-flex space-x-2">
          <li className="flex items-center">
            <Link to="/" className="hover:text-violet-600 transition-colors">Home</Link>
            <span className="mx-2 text-gray-400">/</span>
          </li>
          <li className="flex items-center">
            <Link to="/products" className="hover:text-violet-600 transition-colors">Products</Link>
            <span className="mx-2 text-gray-400">/</span>
          </li>
          {product.Category?.name && (
            <li className="flex items-center">
              <Link to={`/products?categoryId=${product.categoryId}`} className="hover:text-violet-600 transition-colors">
                {product.Category.name}
              </Link>
              <span className="mx-2 text-gray-400">/</span>
            </li>
          )}
          <li className="text-gray-800 font-semibold truncate max-w-xs">{product.name}</li>
        </ol>
      </nav>

      {/* Main product layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* Left Column: Image Area */}
        <div className="bg-neutral-50 rounded-2xl overflow-hidden flex items-center justify-center border border-gray-100 min-h-[350px] lg:h-[500px] shadow-sm relative group">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover max-h-[500px] hover:scale-102 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-violet-100 to-indigo-50 flex items-center justify-center min-h-[350px]">
              <svg className="w-20 h-20 text-violet-300 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>

        {/* Right Column: Details Info */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              {renderStockBadge()}
            </div>
            
            <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-950 tracking-tight mb-4">
              {product.name}
            </h1>

            <div className="text-3xl font-extrabold text-violet-600 mb-6">
              {formatPrice(product.price)}
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">Description</h3>
              <p className="text-base text-gray-600 leading-relaxed mb-6">
                {product.description}
              </p>
            </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-gray-100">
            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">Quantity</span>
                <div className="flex items-center border border-gray-300 rounded-xl bg-white shadow-sm overflow-hidden">
                  <button 
                    onClick={handleDecrement} 
                    disabled={quantity <= 1}
                    className="px-4 py-2 text-gray-500 hover:text-violet-600 font-extrabold transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 font-bold text-gray-800 text-sm select-none">{quantity}</span>
                  <button 
                    onClick={handleIncrement} 
                    disabled={quantity >= product.stock}
                    className="px-4 py-2 text-gray-500 hover:text-violet-600 font-extrabold transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {product.stock > 0 ? (
                <>
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 inline-flex items-center justify-center px-6 py-3.5 border border-gray-250 text-sm font-bold rounded-xl text-gray-750 hover:text-violet-600 bg-white hover:bg-violet-50 hover:border-violet-300 transition-all shadow-sm cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-bold rounded-xl text-white bg-violet-600 hover:bg-violet-700 transition-all shadow-md hover:shadow-lg cursor-pointer"
                  >
                    Buy Now
                  </button>
                </>
              ) : (
                <button
                  disabled
                  className="w-full inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-bold rounded-xl text-gray-400 bg-gray-100 cursor-not-allowed"
                >
                  Currently Unavailable
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ProductDetail;
