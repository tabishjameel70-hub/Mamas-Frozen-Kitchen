import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Search,
  ShoppingBag,
  User,
  ChefHat,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Truck,
  Menu,
  Loader2,
} from 'lucide-react';

const getSessionId = () => {
  let sessionId = localStorage.getItem('guest_session_id');
  if (!sessionId) {
    sessionId = 'guest_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem('guest_session_id', sessionId);
  }
  return sessionId;
};

const NAV_LINKS = ['Home', 'Shop', 'About'];

export default function Navbar({
  cartItems = [],
  setCartItems,
  onSearchChange,
  externalCartOpen,
  setExternalCartOpen,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeNav, setActiveNav] = useState('Home');
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allProducts, setAllProducts] = useState([]);
  const [isSearchingProducts, setIsSearchingProducts] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, active: false });

  const navRefs = useRef([]);
  const searchContainerRef = useRef(null);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const [internalCartOpen, setInternalCartOpen] = useState(false);
  const isCartOpen =
    typeof externalCartOpen === 'boolean' ? externalCartOpen : internalCartOpen;
  const setIsCartOpen = setExternalCartOpen || setInternalCartOpen;

  const [localCart, setLocalCart] = useState([]);
  const hasExternalCart = typeof setCartItems === 'function';
  const activeCart = hasExternalCart ? cartItems : localCart;

  const updateCartState = useCallback(
    (updater) => {
      if (hasExternalCart) {
        setCartItems(updater);
      } else {
        setLocalCart(updater);
      }
    },
    [hasExternalCart, setCartItems]
  );

  // Sync active route
  useEffect(() => {
    if (location.pathname === '/about') {
      setActiveNav('About');
    } else if (location.pathname === '/shop') {
      setActiveNav('Shop');
    } else {
      setActiveNav('Home');
    }
  }, [location.pathname]);

  // Update sliding glass pill position when activeNav changes or window resizes
  const recalcPill = useCallback(() => {
    const idx = NAV_LINKS.indexOf(activeNav);
    const el = navRefs.current[idx];
    if (el && !searchOpen) {
      setPillStyle({
        left: el.offsetLeft,
        width: el.offsetWidth,
        opacity: 1,
      });
    } else {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [activeNav, searchOpen]);

  useEffect(() => {
    recalcPill();
    window.addEventListener('resize', recalcPill);
    return () => window.removeEventListener('resize', recalcPill);
  }, [recalcPill]);

  // Fetch products from /api/products when search or mobile menu opens
  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen) return;
    if (allProducts.length > 0) return;

    const loadProducts = async () => {
      try {
        setIsSearchingProducts(true);
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/products`
        );
        const list = Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        setAllProducts(list);
      } catch (err) {
        console.error('Failed to fetch products for search:', err);
      } finally {
        setIsSearchingProducts(false);
      }
    };

    loadProducts();
  }, [searchOpen, mobileMenuOpen, allProducts.length]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setSearchOpen(false);
      }
    };
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isCartOpen, setIsCartOpen]);

  useEffect(() => {
    if (hasExternalCart) return;
    const fetchCart = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/cart-product`,
          { headers: { 'session-id': getSessionId() } }
        );
        if (data.success) {
          updateCartState(data.data || []);
        }
      } catch (err) {
        console.error('Failed to load cart:', err);
      }
    };
    fetchCart();
  }, [isCartOpen, hasExternalCart, updateCartState]);

  const totalCount = activeCart.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = activeCart.reduce((acc, item) => {
    const prod = item.productId || item;
    return acc + (prod.price || 0) * (item.quantity || 1);
  }, 0);

  const handleNavClick = (item) => {
    setActiveNav(item);
    setMobileMenuOpen(false);
    if (item === 'Home' || item === 'Shop') navigate('/');
    if (item === 'About') navigate('/about');
  };

  const handleQuantityChange = async (productId, delta) => {
    updateCartState((prev) =>
      prev
        .map((item) => {
          const id = item.productId?._id || item._id;
          if (id === productId) {
            return { ...item, quantity: Math.max(0, (item.quantity || 1) + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/cart-product/${productId}`,
        { quantity: delta },
        { headers: { 'session-id': getSessionId() } }
      );
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const handleRemoveItem = async (productId) => {
    const existingItem = activeCart.find(
      (item) => (item.productId?._id || item._id) === productId
    );
    const currentQty = existingItem?.quantity || 1;

    updateCartState((prev) =>
      prev.filter((item) => (item.productId?._id || item._id) !== productId)
    );

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/cart-product/${productId}`,
        { quantity: -currentQty },
        { headers: { 'session-id': getSessionId() } }
      );
    } catch (err) {
      console.error('Failed to remove item from cart:', err);
    }
  };

  const handleSearch = (val) => {
    setSearchQuery(val);
    if (onSearchChange) onSearchChange(val);
  };

  const handleSelectSearchedProduct = (productId) => {
    setSearchOpen(false);
    setMobileMenuOpen(false);
    setSearchQuery('');
    if (onSearchChange) onSearchChange('');
    navigate(`/product/${productId}`);
  };

  const filteredSearchProducts = searchQuery.trim()
    ? allProducts.filter((prod) => {
        const q = searchQuery.toLowerCase();
        return (
          prod.title?.toLowerCase().includes(q) ||
          prod.category?.toLowerCase().includes(q) ||
          prod.description?.toLowerCase().includes(q)
        );
      })
    : [];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <>
      {/* Floating Modern Ambient Capsule Navbar */}
      <div
        ref={searchContainerRef}
        className={`sticky z-40 w-full px-3 sm:px-6 mx-auto transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? 'top-2.5 sm:top-3 max-w-[1060px]' : 'top-3 sm:top-5 max-w-[1160px]'
        }`}
      >
        <header
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setMousePos((prev) => ({ ...prev, active: false }))}
          className={`relative overflow-hidden rounded-full px-3 sm:px-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] border ${
            scrolled
              ? 'py-2 sm:py-2.5 bg-white/80 backdrop-blur-2xl shadow-[0_20px_50px_rgba(255,115,21,0.12)] border-[#FF7315]/25'
              : 'py-2.5 sm:py-3.5 bg-white/70 backdrop-blur-xl shadow-[0_12px_36px_rgba(59,30,14,0.06)] border-white/80'
          }`}
        >
          {/* Cursor-Tracking Ambient Spotlight Glow */}
          <div
            className="pointer-events-none absolute -inset-px transition-opacity duration-500"
            style={{
              opacity: mousePos.active ? 1 : 0,
              background: `radial-gradient(260px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255, 115, 21, 0.14), transparent 70%)`,
            }}
          />

          {/* Top Shimmer Light Beam */}
          <div className="pointer-events-none absolute inset-x-10 sm:inset-x-20 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FF7315]/70 to-transparent" />

          <div className="relative flex items-center justify-between gap-2 sm:gap-3 min-w-0">
            {/* Modern Brand Mark */}
            <Link
              to="/"
              onClick={() => setActiveNav('Home')}
              className="flex items-center gap-2 sm:gap-3 group shrink-0 min-w-0"
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-[#FF6500] via-[#FF8524] to-[#FFB84D] flex items-center justify-center text-white shadow-[0_8px_20px_rgba(255,115,21,0.35)] group-hover:shadow-[0_10px_28px_rgba(255,115,21,0.55)] group-hover:scale-105 group-hover:-rotate-3 transition-all duration-300 ease-out shrink-0">
                <ChefHat className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.3]" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />
              </div>
              <div className="leading-tight min-w-0">
                <span className="block font-black text-base sm:text-[18px] tracking-tight text-[#2B1508] group-hover:text-[#FF7315] transition-colors duration-300 truncate">
                  Mama&apos;s
                </span>
                <span className="block font-semibold text-[10px] sm:text-[11px] tracking-wide text-[#7E573E] -mt-0.5 truncate">
                  Frozen Kitchen
                </span>
              </div>
            </Link>

            {/* Center Morphing Area: Sliding Pill Nav <-> Expandable Search */}
            <div className="hidden md:flex items-center justify-center flex-1 max-w-md mx-3 lg:mx-4 min-w-0">
              {searchOpen ? (
                <div className="w-full flex items-center bg-[#FFF6EC]/90 border border-[#FF7315]/35 rounded-full px-4 py-2 shadow-[0_0_24px_rgba(255,115,21,0.12)] transition-all duration-300">
                  <Search className="w-4 h-4 text-[#FF7315] mr-2.5 shrink-0" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search samosas, rolls, nuggets..."
                    className="w-full bg-transparent text-sm font-medium text-[#2B1508] placeholder-[#9B755D] focus:outline-none min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      handleSearch('');
                    }}
                    aria-label="Close search"
                    className="p-1 rounded-full text-[#8C6A54] hover:text-[#2B1508] hover:bg-black/5 transition-all cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <nav className="relative flex items-center gap-1 bg-[#FFF5EA]/80 p-1.5 rounded-full border border-[#F2DEC9]/80">
                  <div
                    style={{
                      transform: `translateX(${pillStyle.left}px)`,
                      width: `${pillStyle.width}px`,
                      opacity: pillStyle.opacity,
                    }}
                    className="absolute top-1.5 bottom-1.5 left-0 rounded-full bg-gradient-to-r from-[#FF8424] to-[#FF6A08] shadow-[0_4px_14px_rgba(255,115,21,0.38)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
                  />

                  {NAV_LINKS.map((item, idx) => {
                    const isActive = activeNav === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        ref={(el) => (navRefs.current[idx] = el)}
                        onClick={() => handleNavClick(item)}
                        className={`relative z-10 px-4 lg:px-5 py-1.5 rounded-full text-sm font-bold transition-colors duration-300 cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'text-white'
                            : 'text-[#5A3924] hover:text-[#FF7315]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Right Interactive Action Cluster */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Search Button (Desktop triggers inline search, Mobile opens menu with search) */}
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 768) {
                    setMobileMenuOpen((prev) => !prev);
                  } else {
                    setSearchOpen((prev) => !prev);
                  }
                }}
                aria-label="Search"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer active:scale-90 ${
                  searchOpen
                    ? 'bg-[#FF7315] text-white shadow-[0_6px_18px_rgba(255,115,21,0.4)] rotate-90'
                    : 'bg-[#FFF5EA]/90 hover:bg-[#FFE6CC] text-[#3B1E0E] border border-[#F2DEC9]'
                }`}
              >
                <Search className="w-4 h-4 stroke-[2.3]" />
              </button>

              {/* Admin Login Button */}
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                aria-label="Admin Portal"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF5EA]/90 hover:bg-[#FFE6CC] text-[#3B1E0E] border border-[#F2DEC9] flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-90 cursor-pointer"
              >
                <User className="w-4 h-4 stroke-[2.3]" />
              </button>

              {/* Glowing Modern Cart Pill */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label="Open Cart"
                className="relative inline-flex items-center gap-1.5 sm:gap-2.5 pl-2.5 sm:pl-3.5 pr-2.5 sm:pr-4 py-2 rounded-full bg-gradient-to-r from-[#2B1508] to-[#462310] hover:from-[#FF8424] hover:to-[#FF6A08] text-white shadow-[0_8px_22px_rgba(43,21,8,0.2)] hover:shadow-[0_10px_26px_rgba(255,115,21,0.42)] transition-all duration-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer group"
              >
                <ShoppingBag className="w-4 h-4 text-[#FFB03A] group-hover:text-white stroke-[2.3] transition-colors shrink-0" />
                <span className="hidden sm:inline text-xs font-extrabold tracking-wide">
                  Cart
                </span>
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF7315] group-hover:bg-white group-hover:text-[#FF7315] text-white text-[11px] font-black flex items-center justify-center transition-colors">
                  {totalCount}
                </span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Menu"
                className="md:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFF5EA] border border-[#F2DEC9] flex items-center justify-center text-[#3B1E0E] transition-transform duration-300 active:scale-90 cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* Desktop Live Search Results Dropdown */}
        {searchOpen && searchQuery.trim() !== '' && (
          <div className="hidden md:block max-w-lg mx-auto mt-2.5 bg-white/95 backdrop-blur-2xl rounded-3xl p-3 shadow-[0_24px_60px_rgba(43,21,8,0.16)] border border-[#F2DEC9] transition-all duration-300">
            {isSearchingProducts ? (
              <div className="py-8 flex items-center justify-center gap-2.5 text-sm font-semibold text-[#7E573E]">
                <Loader2 className="w-4 h-4 text-[#FF7315] animate-spin" />
                <span>Searching kitchen menu...</span>
              </div>
            ) : filteredSearchProducts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-bold text-[#2B1508]">
                  No snacks found for &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-xs text-[#8C6A54] mt-1">
                  Try searching samosa, roll, kebab, or nuggets
                </p>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-[#F5E6D8]">
                {filteredSearchProducts.slice(0, 6).map((prod) => {
                  const img =
                    prod.productImages?.[0] ||
                    'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80';
                  return (
                    <button
                      key={prod._id}
                      type="button"
                      onClick={() => handleSelectSearchedProduct(prod._id)}
                      className="w-full flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-[#FFF5EA] transition-colors text-left cursor-pointer group"
                    >
                      <img
                        src={img}
                        alt={prod.title}
                        className="w-12 h-12 rounded-xl object-cover bg-[#FBEAD8] shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-extrabold text-[#2B1508] truncate group-hover:text-[#FF7315] transition-colors">
                          {prod.title}
                        </p>
                        <p className="text-[11px] font-semibold text-[#8C6A54] truncate">
                          {prod.category}
                          {prod.packInfo?.piecesPerPack
                            ? ` • ${prod.packInfo.piecesPerPack} pcs`
                            : ''}
                        </p>
                      </div>
                      <span className="text-sm font-black text-[#FF7315] shrink-0">
                        Rs. {prod.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Smooth Expanding Mobile Glass Menu + Live Results */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen
              ? 'max-h-[480px] opacity-100 translate-y-2'
              : 'max-h-0 opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <div className="bg-white/95 backdrop-blur-2xl rounded-3xl p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(59,30,14,0.12)] border border-white space-y-3">
            <div className="flex items-center bg-[#FFF6EC] border border-[#F2DEC9] rounded-full px-3.5 py-2.5">
              <Search className="w-4 h-4 text-[#FF7315] mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search snacks..."
                className="w-full bg-transparent text-sm text-[#2B1508] focus:outline-none min-w-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearch('')}
                  aria-label="Clear search"
                  className="text-[#8C6A54] hover:text-[#2B1508] cursor-pointer ml-1 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchQuery.trim() !== '' && (
              <div className="max-h-56 overflow-y-auto rounded-2xl bg-[#FFF9F3] border border-[#F2DEC9] divide-y divide-[#F3E4D5]">
                {isSearchingProducts ? (
                  <div className="py-5 flex items-center justify-center gap-2 text-xs font-semibold text-[#7E573E]">
                    <Loader2 className="w-4 h-4 text-[#FF7315] animate-spin" />
                    <span>Searching...</span>
                  </div>
                ) : filteredSearchProducts.length === 0 ? (
                  <p className="py-5 text-center text-xs font-bold text-[#7E573E]">
                    No products found
                  </p>
                ) : (
                  filteredSearchProducts.slice(0, 5).map((prod) => (
                    <button
                      key={prod._id}
                      type="button"
                      onClick={() => handleSelectSearchedProduct(prod._id)}
                      className="w-full flex items-center justify-between gap-2.5 p-2.5 hover:bg-[#FFF1E2] text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={
                            prod.productImages?.[0] ||
                            'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=150&q=80'
                          }
                          alt={prod.title}
                          className="w-10 h-10 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#2B1508] truncate">
                            {prod.title}
                          </p>
                          <p className="text-[10px] font-semibold text-[#8C6A54] truncate">
                            {prod.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-[#FF7315] shrink-0">
                        Rs. {prod.price}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {NAV_LINKS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`py-2.5 px-2 rounded-2xl text-center text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                    activeNav === item
                      ? 'bg-gradient-to-r from-[#FF8424] to-[#FF6A08] text-white shadow-md'
                      : 'bg-[#FFF7EF] text-[#3B1E0E] hover:bg-[#FFE9D4]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MODERN AMBIENT CART DRAWER ================= */}
      <div
        onClick={() => setIsCartOpen(false)}
        className={`fixed inset-0 z-50 bg-[#1C0D05]/45 backdrop-blur-md transition-opacity duration-500 ${
          isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Shopping Cart"
        className={`fixed top-2 bottom-2 right-2 sm:top-3 sm:bottom-3 sm:right-3 z-50 w-[calc(100%-16px)] sm:w-[calc(100%-24px)] max-w-[420px] rounded-[24px] sm:rounded-[32px] bg-[#FFFBF7]/95 backdrop-blur-2xl text-[#2B1508] shadow-[-24px_0_60px_rgba(28,13,5,0.22)] border border-white flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isCartOpen
            ? 'translate-x-0 opacity-100 scale-100'
            : 'translate-x-[110%] opacity-0 scale-95'
        }`}
      >
        <div className="pointer-events-none -top-20 -right-20 absolute w-64 h-64 rounded-full bg-[#FF7315]/15 blur-3xl" />
        <div className="pointer-events-none -bottom-20 -left-20 absolute w-64 h-64 rounded-full bg-[#FFB03A]/15 blur-3xl" />

        {/* Drawer Header */}
        <div className="relative px-4 sm:px-6 pt-5 sm:pt-6 pb-4 border-b border-[#F3E2D2] flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF6500] to-[#FFB84D] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(255,115,21,0.3)] shrink-0">
              <ShoppingBag className="w-5 h-5 stroke-[2.3]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-black text-base sm:text-lg tracking-tight text-[#2B1508] truncate">
                Your Snack Box
              </h2>
              <p className="text-xs font-semibold text-[#8A624A]">
                {totalCount} {totalCount === 1 ? 'pack' : 'packs'} ready to fry
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
            className="w-9 h-9 rounded-full bg-[#FFF2E4] hover:bg-[#FF7315] text-[#2B1508] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer hover:rotate-90 active:scale-90 shrink-0"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Bykea / inDrive & Variable COD Notice Banner */}
        <div className="mx-4 sm:mx-5 mt-3.5 p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF1E2] to-[#FDE4CA] border border-[#F5D6B8] flex items-start gap-2.5 text-xs text-[#2B1508]">
          <Truck className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-snug">
            <span className="block font-extrabold">
              COD / delivery charges may vary according to your address.
            </span>
            <span className="block font-medium text-[#6E4932]">
              You will get notified of your COD &amp; rider fare from Bykea or inDrive.
            </span>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3.5 space-y-3">
          {activeCart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#FFE7D0] to-[#FFF5EA] flex items-center justify-center mb-4 shadow-inner">
                <ShoppingBag className="w-9 h-9 text-[#FF7315]" />
              </div>
              <h3 className="font-black text-lg text-[#2B1508]">
                Your freezer box is empty
              </h3>
              <p className="text-sm text-[#7A543B] max-w-[240px] mt-1">
                Explore crispy samosas, rolls, and kebabs to fill it up!
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF8424] to-[#FF6A08] text-white text-sm font-bold shadow-[0_8px_20px_rgba(255,115,21,0.35)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Browse Snacks
              </button>
            </div>
          ) : (
            activeCart.map((item, index) => {
              const prod = item.productId || item;
              const id = prod._id || index;
              const image =
                prod.productImages?.[0] ||
                'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80';

              return (
                <div
                  key={id}
                  style={{
                    transitionDelay: isCartOpen ? `${Math.min(index * 60, 320)}ms` : '0ms',
                  }}
                  className={`group bg-white/90 hover:bg-white rounded-2xl p-2.5 sm:p-3 border border-[#F3E2D2] hover:border-[#FF7315]/30 shadow-[0_4px_16px_rgba(59,30,14,0.04)] hover:shadow-[0_10px_24px_rgba(255,115,21,0.10)] flex items-center gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCartOpen
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  <img
                    src={image}
                    alt={prod.title}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover bg-[#FBEAD8] shrink-0 group-hover:scale-105 transition-transform duration-300"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-extrabold text-xs sm:text-sm text-[#2B1508] truncate">
                      {prod.title}
                    </h4>
                    {prod.packInfo?.piecesPerPack && (
                      <p className="text-[11px] font-semibold text-[#8C6A54]">
                        {prod.packInfo.piecesPerPack} pcs / pack
                      </p>
                    )}
                    <p className="mt-1 font-black text-xs sm:text-sm text-[#FF7315]">
                      Rs. {(prod.price || 0) * (item.quantity || 1)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(id)}
                      aria-label="Remove item"
                      className="p-1 text-[#B5927B] hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1 bg-[#FFF4E8] rounded-full p-1 border border-[#F2DEC9]">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(id, -1)}
                        aria-label="Decrease quantity"
                        className="w-6 h-6 rounded-full bg-white text-[#2B1508] hover:bg-[#FF7315] hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                      >
                        <Minus className="w-3 h-3 stroke-[2.8]" />
                      </button>
                      <span className="text-xs font-extrabold px-1.5 min-w-[20px] text-center">
                        {item.quantity || 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(id, 1)}
                        aria-label="Increase quantity"
                        className="w-6 h-6 rounded-full bg-white text-[#2B1508] hover:bg-[#FF7315] hover:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                      >
                        <Plus className="w-3 h-3 stroke-[2.8]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {activeCart.length > 0 && (
          <div className="p-4 sm:p-5 bg-white/85 backdrop-blur-md border-t border-[#F3E2D2] space-y-3.5">
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#7A543B] font-semibold">
                <span>Subtotal</span>
                <span>Rs. {subtotal}</span>
              </div>
              <div className="flex justify-between text-[#7A543B] font-semibold">
                <span>Delivery (Bykea / inDrive)</span>
                <span className="text-[11px] sm:text-xs font-bold text-[#FF7315]">
                  Varies by address
                </span>
              </div>
              <div className="flex justify-between text-sm sm:text-base font-black text-[#2B1508] pt-2 border-t border-[#F0DEC9]">
                <span>Total</span>
                <span className="text-[#FF7315]">Rs. {subtotal}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#FF8424] to-[#FF6500] hover:from-[#FF7315] hover:to-[#E55800] text-white font-extrabold text-xs sm:text-sm shadow-[0_12px_28px_rgba(255,115,21,0.38)] hover:shadow-[0_16px_34px_rgba(255,115,21,0.5)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 stroke-[2.6] group-hover:translate-x-1.5 transition-transform duration-300" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}