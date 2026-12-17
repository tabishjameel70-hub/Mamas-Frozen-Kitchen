import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Lenis from 'lenis';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  Search,
  ChevronDown,
  ChefHat,
  Plus,
  Edit3,
  Trash2,
  X,
  UploadCloud,
  Check,
  Star,
  Sparkles,
  AlertCircle,
  Menu,
} from 'lucide-react';
import { uploadFilesToCloudinary } from '../utils/uploadToCloudinary';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const CATEGORIES = [
  'Samosas',
  'Rolls',
  'Kebabs',
  'Nuggets',
  'Cutlets',
  'Cheese Balls',
  'Strips',
  'Combo Deals',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Samosas',
  packInfo: {
    piecesPerPack: '',
    weightGrams: '',
  },
  isAvailable: true,
  price: '',
};

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [productMedia, setProductMedia] = useState([]);

  // Mobile sidebar state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Drawer & submission states
  const [isDrawerMounted, setIsDrawerMounted] = useState(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [previews, setPreviews] = useState([]);

  const scrollWrapperRef = useRef(null);
  const scrollContentRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL;

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login', { replace: true });
  };

  // Fetch products from backend on mount
  const fetchProducts = async () => {
    try {
      setIsLoadingProducts(true);
      const res = await axios.get(`${API_URL}/api/admin-products`, getAuthConfig());
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];
      setProducts(list);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Open drawer with smooth two-frame animation
  const openDrawer = () => {
    setIsMobileMenuOpen(false);
    previews.forEach((url) => URL.revokeObjectURL(url));
    setIsSuccess(false);
    setErrorMsg('');
    setFormData(INITIAL_FORM);
    setProductMedia([]);
    setPreviews([]);
    setIsDrawerMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsDrawerVisible(true);
      });
    });
  };

  // Close drawer gracefully before unmounting
  const closeDrawer = () => {
    setIsDrawerVisible(false);
    setTimeout(() => {
      previews.forEach((url) => URL.revokeObjectURL(url));
      setPreviews([]);
      setProductMedia([]);
      setIsDrawerMounted(false);
      setIsSuccess(false);
      setErrorMsg('');
    }, 450);
  };

  // Initialize Lenis smooth scroll inside the drawer
  useEffect(() => {
    if (!isDrawerMounted || !scrollWrapperRef.current || !scrollContentRef.current) {
      return;
    }

    const lenis = new Lenis({
      wrapper: scrollWrapperRef.current,
      content: scrollContentRef.current,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [isDrawerMounted]);

  // Unified file validation + preview handler
  const handleMediaChange = (e) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);
    const combinedFiles = [...productMedia, ...selectedFiles];

    if (combinedFiles.length > 4) {
      setErrorMsg('You can upload up to 4 files total.');
      e.target.value = '';
      return;
    }

    const hasAtLeastOneImage = combinedFiles.some((f) =>
      f.type.startsWith('image/')
    );
    if (!hasAtLeastOneImage) {
      setErrorMsg('Please include at least 1 cover image.');
      e.target.value = '';
      return;
    }

    setErrorMsg('');
    setProductMedia(combinedFiles);

    const newUrls = selectedFiles.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newUrls]);
    e.target.value = '';
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setProductMedia((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Upload to Cloudinary first, then POST JSON payload to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    if (productMedia.length === 0) {
      setErrorMsg('Please select at least 1 image.');
      setIsSubmitting(false);
      return;
    }

    try {
      const uploadedUrls = await uploadFilesToCloudinary(productMedia);

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        price: Number(formData.price),
        isAvailable: formData.isAvailable,
        packInfo: {
          piecesPerPack: Number(formData.packInfo.piecesPerPack),
          weightGrams: Number(formData.packInfo.weightGrams || 0),
        },
        productImages: uploadedUrls,
      };

      const res = await axios.post(
        `${API_URL}/api/post-product`,
        payload,
        getAuthConfig()
      );

      const createdProduct = res.data?.data;
      if (createdProduct && createdProduct._id) {
        setProducts((prev) => [createdProduct, ...prev]);
      } else {
        await fetchProducts();
      }

      setIsSubmitting(false);
      setIsSuccess(true);

      setTimeout(() => {
        closeDrawer();
      }, 950);
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          'Failed to create product. Please try again.'
      );
    }
  };

  // Filter products by category pill and top search bar
  const filteredProducts = products.filter((item) => {
    const productName = (item.title || item.name || '').toLowerCase();
    const matchesSearch = productName.includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#141414] text-white flex font-sans selection:bg-[#FF7315] selection:text-white overflow-x-hidden">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#181818] border-r border-[#262626] flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white shadow-md">
              <ChefHat className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div className="leading-tight">
              <span className="block font-extrabold text-lg tracking-tight text-white italic">
                Mama&apos;s
              </span>
              <span className="block font-semibold text-xs text-neutral-400 -mt-0.5 italic">
                Frozen Kitchen
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#FF7315] text-white shadow-[0_6px_20px_rgba(255,115,21,0.3)]'
                        : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-neutral-400 hover:text-rose-400 hover:bg-[#222222] transition-colors cursor-pointer mt-6"
        >
          <LogOut className="w-4 h-4 stroke-[2.2]" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#181818] border-r border-[#262626] h-full flex flex-col justify-between p-5 shadow-2xl">
            <div>
              <div className="flex items-center justify-between px-1 mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white shadow-md">
                    <ChefHat className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="leading-tight">
                    <span className="block font-extrabold text-base tracking-tight text-white italic">
                      Mama&apos;s
                    </span>
                    <span className="block font-semibold text-[11px] text-neutral-400 -mt-0.5 italic">
                      Frozen Kitchen
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="p-2 rounded-xl bg-[#222222] text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          isActive
                            ? 'bg-[#FF7315] text-white shadow-[0_6px_20px_rgba(255,115,21,0.3)]'
                            : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 stroke-[2.2]" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-neutral-400 hover:text-rose-400 hover:bg-[#222222] transition-colors cursor-pointer mt-6"
            >
              <LogOut className="w-4 h-4 stroke-[2.2]" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDrawerVisible ? 'scale-[0.985] opacity-60 blur-[1px]' : 'scale-100 opacity-100'
        }`}
      >
        {/* Top Header */}
        <header className="min-h-16 sm:h-20 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-0 border-b border-[#242424] flex items-center justify-between gap-2.5 sm:gap-4 bg-[#161616]">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2.5 rounded-xl bg-[#222222] text-neutral-300 hover:text-white border border-[#2E2E2E] shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-[#222222] text-xs sm:text-sm text-white placeholder-neutral-500 pl-10 sm:pl-11 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-xl border border-[#2E2E2E] focus:outline-none focus:border-[#FF7315] transition-colors"
              />
            </div>
          </div>

          <button
            type="button"
            className="flex items-center gap-2 sm:gap-3 hover:bg-[#222222] px-2 sm:px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
              alt="Admin"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#383838]"
            />
            <span className="hidden sm:inline text-sm font-semibold text-neutral-200">
              Admin
            </span>
            <ChevronDown className="hidden sm:block w-4 h-4 text-neutral-400" />
          </button>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 flex-1 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                Products
              </h1>
              <p className="text-xs text-neutral-400 mt-0.5">
                Manage menu items, pack sizes, and storefront visibility
              </p>
            </div>

            <button
              type="button"
              onClick={openDrawer}
              className="group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF8424] to-[#FF6A08] hover:from-[#FF7315] hover:to-[#E55B00] text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-[0_8px_25px_rgba(255,115,21,0.35)] hover:shadow-[0_12px_30px_rgba(255,115,21,0.5)] transition-all duration-300 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.6] group-hover:rotate-90 transition-transform duration-300" />
              <span>Add Product</span>
            </button>
          </div>

          {/* Category Filter Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 -mx-4 px-4 sm:mx-0 sm:px-0">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#FF7315] text-white border-[#FF7315]'
                    : 'bg-[#1E1E1E] text-neutral-400 border-[#2A2A2A] hover:text-white hover:border-[#3A3A3A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Cards Grid */}
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-4 h-36 animate-pulse"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl py-14 sm:py-16 px-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#262626] flex items-center justify-center mx-auto mb-3 text-neutral-400">
                <Package className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-neutral-300">
                No products found
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Click &quot;Add Product&quot; to create your first frozen snack item.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {filteredProducts.map((product) => {
                const firstImg = product.productImages?.[0] || product.images?.[0];
                const imgSrc = typeof firstImg === 'string' ? firstImg : firstImg?.url;

                return (
                  <div
                    key={product._id}
                    className="bg-[#1E1E1E] border border-[#2A2A2A] hover:border-[#3A3A3A] rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="flex items-start gap-3 sm:gap-3.5">
                      <img
                        src={imgSrc}
                        alt={product.title || product.name}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-[#262626] shrink-0 border border-[#323232]"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-sm text-white truncate">
                            {product.title || product.name}
                          </h3>
                          <button
                            type="button"
                            aria-label="Favorite"
                            className="text-neutral-500 hover:text-[#FF7315] transition-colors cursor-pointer shrink-0"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                        </div>

                        <span className="inline-block text-[11px] font-semibold text-[#FF7315] bg-[#FF7315]/10 px-2 py-0.5 rounded-md mt-1">
                          {product.category}
                        </span>

                        <p className="text-xs text-neutral-400 line-clamp-1 mt-1.5">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#2A2A2A] flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm sm:text-base font-extrabold text-white">
                          Rs. {product.price}
                        </span>
                        <span className="block text-[11px] text-neutral-400">
                          {product.packInfo?.piecesPerPack} pcs • {product.packInfo?.weightGrams}g
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold bg-[#262626] text-neutral-300">
                          {product.isAvailable ? 'Available' : 'Unavailable'}
                        </span>

                        <button
                          type="button"
                          onClick={() => navigate(`/admin/products/edit/${product._id}`)}
                          aria-label="Edit product"
                          className="p-2 rounded-xl bg-[#262626] hover:bg-[#FF7315] text-neutral-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete product"
                          className="p-2 rounded-xl bg-[#262626] hover:bg-rose-600 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Slide-Over Glassmorphic Product Drawer */}
      {isDrawerMounted && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            onClick={closeDrawer}
            className={`fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isDrawerVisible ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Sliding Drawer Panel */}
          <div
            className={`relative z-10 w-full sm:max-w-xl bg-[#191919]/95 backdrop-blur-2xl border-l border-[#2E2E2E] h-full shadow-[-20px_0_60px_rgba(0,0,0,0.75)] flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isDrawerVisible ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#FF7315]/15 blur-3xl pointer-events-none" />

            {/* Drawer Header */}
            <div className="px-4 sm:px-7 py-4 sm:py-5 border-b border-[#262626] flex items-center justify-between gap-3 shrink-0 relative">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FF7315]/15 border border-[#FF7315]/30 flex items-center justify-center text-[#FF7315] shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-white tracking-tight truncate">
                    Create New Product
                  </h2>
                  <p className="text-[11px] text-neutral-400 truncate">
                    Add a fresh item to Mama&apos;s Frozen Kitchen
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 rounded-xl bg-[#242424] text-neutral-400 hover:text-white hover:bg-[#303030] hover:rotate-90 transition-all duration-300 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Success Confirmation Overlay */}
            {isSuccess ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(16,185,129,0.25)] scale-110 transition-transform">
                  <Check className="w-8 h-8 stroke-[2.8]" />
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  Product Created!
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Closing editor...
                </p>
              </div>
            ) : (
              /* Lenis Smooth-Scrollable Form Body */
              <div
                ref={scrollWrapperRef}
                className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 sm:py-6"
              >
                <div ref={scrollContentRef}>
                  <form id="create-product-form" onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                    {errorMsg && (
                      <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-400">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {/* 1. productImages */}
                    <div
                      className={`transition-all duration-500 delay-75 ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                        Product Images (Max 4)
                      </label>
                      <label className="group flex flex-col items-center justify-center border-2 border-dashed border-[#323232] hover:border-[#FF7315] rounded-2xl p-5 sm:p-6 bg-[#141414]/80 hover:bg-[#FF7315]/[0.04] cursor-pointer transition-all duration-300 text-center">
                        <div className="w-11 h-11 rounded-xl bg-[#222222] group-hover:bg-[#FF7315]/20 flex items-center justify-center mb-2 transition-colors">
                          <UploadCloud className="w-5 h-5 text-[#FF7315]" />
                        </div>
                        <span className="text-xs font-bold text-neutral-200">
                          Drop images here or click to browse
                        </span>
                        <span className="text-[11px] text-neutral-500 mt-0.5">
                          PNG, JPG or WebP (Up to 4 files)
                        </span>
                        <input
                          type="file"
                          name="productImages"
                          multiple
                          accept="image/*,video/*"
                          onChange={handleMediaChange}
                          className="hidden"
                        />
                      </label>

                      {previews.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-3">
                          {previews.map((src, idx) => (
                            <div
                              key={idx}
                              className="relative group aspect-square rounded-xl overflow-hidden border border-[#343434] bg-[#222222]"
                            >
                              <img
                                src={src}
                                alt={`Preview ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-lg bg-black/75 text-white flex items-center justify-center opacity-100 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-600 transition-all cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. title */}
                    <div
                      className={`transition-all duration-500 delay-100 ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                        Title
                      </label>
                      <input
                        type="text"
                        name="title"
                        required
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        placeholder="e.g., Chicken Tikka Samosa"
                        className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 px-4 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                      />
                    </div>

                    {/* 3. category & 4. price */}
                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 gap-4 transition-all duration-500 delay-150 ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <div>
                        <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                          Category
                        </label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={(e) =>
                            setFormData({ ...formData, category: e.target.value })
                          }
                          className="w-full bg-[#222222] text-sm text-white px-4 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                          Price (Rs.)
                        </label>
                        <input
                          type="number"
                          name="price"
                          min="0"
                          required
                          value={formData.price}
                          onChange={(e) =>
                            setFormData({ ...formData, price: e.target.value })
                          }
                          placeholder="450"
                          className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 px-4 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                        />
                      </div>
                    </div>

                    {/* 5. packInfo (piecesPerPack & weightGrams) */}
                    <div
                      className={`transition-all duration-500 delay-200 ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                        Pack Info
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div className="relative">
                          <input
                            type="number"
                            min="1"
                            required
                            value={formData.packInfo.piecesPerPack}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                packInfo: {
                                  ...formData.packInfo,
                                  piecesPerPack: e.target.value,
                                },
                              })
                            }
                            placeholder="12"
                            className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 pl-4 pr-14 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                          />
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500">
                            pcs
                          </span>
                        </div>

                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            value={formData.packInfo.weightGrams}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                packInfo: {
                                  ...formData.packInfo,
                                  weightGrams: e.target.value,
                                },
                              })
                            }
                            placeholder="480"
                            className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 pl-4 pr-14 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                          />
                          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-500">
                            grams
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 6. description */}
                    <div
                      className={`transition-all duration-500 delay-[250ms] ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                        Description
                      </label>
                      <textarea
                        rows="3"
                        name="description"
                        required
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        placeholder="Describe taste, filling, and crispiness..."
                        className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 px-4 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all resize-none"
                      />
                    </div>

                    {/* 7. isAvailable */}
                    <div
                      className={`transition-all duration-500 delay-300 ${
                        isDrawerVisible
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-4'
                      }`}
                    >
                      <div
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            isAvailable: !prev.isAvailable,
                          }))
                        }
                        className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-[#222222] border border-[#323232] hover:border-[#404040] cursor-pointer transition-colors"
                      >
                        <div className="min-w-0">
                          <span className="block text-sm font-bold text-white">
                            Available for Order
                          </span>
                          <span className="block text-xs text-neutral-400 mt-0.5">
                            Show this item immediately on the customer menu
                          </span>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={formData.isAvailable}
                          className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 shrink-0 cursor-pointer ${
                            formData.isAvailable ? 'bg-[#FF7315]' : 'bg-[#383838]'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 ${
                              formData.isAvailable ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Sticky Bottom Action Bar */}
            {!isSuccess && (
              <div className="px-4 sm:px-7 py-3.5 sm:py-4 border-t border-[#262626] bg-[#161616] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-neutral-400 hover:text-white hover:bg-[#242424] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="create-product-form"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF8424] to-[#FF6A08] hover:from-[#FF7315] hover:to-[#E55B00] disabled:opacity-60 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-[0_8px_20px_rgba(255,115,21,0.35)] transition-all active:scale-95 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[2.6]" />
                      <span>Create Product</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}