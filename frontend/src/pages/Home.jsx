import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import { getProducts } from '../api/product.api';

/**
 * Clean Scandinavian Minimalist Home Landing Page.
 */
const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const categories = [
    { name: 'Electronics', icon: '⚡', subtitle: 'Audio, Wearables & Tech', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80' },
    { name: 'Clothing', icon: '👔', subtitle: 'Nordic Knitwear & Essentials', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=80' },
    { name: 'Home & Kitchen', icon: '🏡', subtitle: 'Minimalist Interior Goods', image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f6?w=500&auto=format&fit=crop&q=80' },
    { name: 'Books', icon: '📚', subtitle: 'Design & Architecture Titles', image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500&auto=format&fit=crop&q=80' },
    { name: 'Sports', icon: '🏀', subtitle: 'Outdoor & Performance', image: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=500&auto=format&fit=crop&q=80' }
  ];

  const valueProps = [
    { icon: '🌿', title: 'Sustainable Crafting', desc: 'Sourced from certified eco-conscious suppliers across Scandinavia.' },
    { icon: '🚚', title: 'Carbon Neutral Delivery', desc: 'Free express shipping on all orders over ₹1,999 with zero emissions.' },
    { icon: '🛡️', title: '2-Year Guarantee', desc: 'Complete peace of mind with our extended Nordic hardware warranty.' },
    { icon: '🔄', title: '30-Day Easy Return', desc: 'Hassle-free 100% money-back returns with door-step collection.' }
  ];

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setLoading(true);
        const res = await getProducts({ limit: 8 });
        if (res.data?.products) {
          setFeaturedProducts(res.data.products);
        }
      } catch (err) {
        console.error('Failed to load featured products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 overflow-x-hidden">
      
      {/* Scandinavian Editorial Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden py-24 sm:py-32">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1600&auto=format&fit=crop&q=80" 
            alt="Hero Scandinavian Interior" 
            className="w-full h-full object-cover opacity-35 filter brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 backdrop-blur-md border border-white/15 text-emerald-300 mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              2026 Nordic Autumn Edition
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Designed for Simplicity. <br />
              <span className="text-emerald-400">Built for Life.</span>
            </h1>

            <p className="mt-5 text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
              Discover curated electronics, apparel, and interior goods crafted with Scandinavian minimalism, sustainable materials, and timeless precision.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
                className="px-8 py-3.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-lg shadow-emerald-400/20 transition-all cursor-pointer"
              >
                Shop Essential Collection →
              </Link>
              <Link
                to="/products?category=electronics"
                className="px-8 py-3.5 rounded-xl text-xs font-bold text-white bg-white/10 backdrop-blur-md hover:bg-white/20 border border-white/20 transition-all cursor-pointer"
              >
                Explore Tech & Audio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Grid */}
      <section className="bg-white border-b border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {valueProps.map((vp, idx) => (
              <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors">
                <span className="text-2xl p-3 bg-slate-100 rounded-xl">{vp.icon}</span>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">{vp.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{vp.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Categories Showcase */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Scandinavian Spaces</span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
              Curated Collections
            </h2>
          </div>
          <Link to="/products" className="text-xs font-bold text-slate-700 hover:text-slate-900 border-b border-slate-900 pb-0.5 self-start sm:self-auto">
            Explore All Categories →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.name}
              onClick={() => navigate(`/products?category=${encodeURIComponent(cat.name)}`)}
              className="group relative h-64 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl border border-slate-200/80 transition-all duration-300 cursor-pointer bg-slate-100"
            >
              <img 
                src={cat.image} 
                alt={cat.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-5 text-white">
                <span className="text-2xl mb-2">{cat.icon}</span>
                <h3 className="text-sm font-extrabold tracking-tight group-hover:text-emerald-300 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5 font-normal">{cat.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products Catalog Grid */}
      <section className="py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Selected Works</span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
                Featured Essentials
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors hidden sm:inline"
            >
              View Full Catalog →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-slate-100 rounded-2xl h-80 animate-shimmer"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Minimal Scandinavian Philosophy Banner */}
      <section className="py-20 bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Our Mindset</span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            "Buy Less, Choose Well, Make it Last."
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            Every product in our store is selected based on three criteria: exceptional functionality, sustainable materials, and timeless Scandinavian form.
          </p>
          <div className="pt-4">
            <Link
              to="/products"
              className="inline-block px-8 py-3.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-all shadow-md"
            >
              Browse The Collection
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;
