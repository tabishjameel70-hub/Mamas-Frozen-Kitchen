import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Heart,
  Plus,
  Check,
  Sparkles,
  Layers,
  ChefHat,
  Flame,
} from 'lucide-react';

// Import your local assets from src/assets/
import samosaImg from '../src/assets/samosa.jpeg';

const getSessionId = () => {
  let sessionId = localStorage.getItem('guest_session_id');
  if (!sessionId) {
    sessionId = 'guest_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem('guest_session_id', sessionId);
  }
  return sessionId;
};

const CATEGORY_PORTALS = [
  {
    name: 'Samosas',
    watermark: 'Samosas',
    tagline: 'Crispy fillings, golden & ready to fry',
    cta: 'Get crunchy',
    bg: 'bg-[#FF6300]',
    glow: 'from-[#FF8224] to-[#E65100]',
    image: samosaImg,
  },
  {
    name: 'Rolls',
    watermark: 'Rolls',
    tagline: 'Chinese & Malai Boti flaky loaded wraps',
    cta: 'Roll in',
    bg: 'bg-[#4E2712]',
    glow: 'from-[#703A1D] to-[#2E1508]',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Kebabs',
    watermark: 'Kebabs',
    tagline: 'Beef Shaami, Chicken Shaami & Seekh Kababs',
    cta: 'Sizzle now',
    bg: 'bg-[#D94E1F]',
    glow: 'from-[#F26A3D] to-[#A8350E]',
    image:
      'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Wontons',
    watermark: 'Wontons',
    tagline: 'Golden crunchy homemade chicken wontons',
    cta: 'Crunch in',
    bg: 'bg-[#8F3814]',
    glow: 'from-[#B84D21] to-[#592008]',
    image:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Nuggets',
    watermark: 'Nuggets',
    tagline: 'Crunchy outside, tender chicken inside',
    cta: 'Crunch time',
    bg: 'bg-[#E5851E]',
    glow: 'from-[#FFA53E] to-[#B86209]',
    image:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Cheese Balls',
    watermark: 'Cheesy',
    tagline: 'Molten, gooey & irresistibly crispy',
    cta: 'Melt in',
    bg: 'bg-[#F05A24]',
    glow: 'from-[#FF7D4D] to-[#C23B0B]',
    image:
      'https://images.unsplash.com/photo-1548340748-6d2b7d7da280?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Cutlets',
    watermark: 'Cutlets',
    tagline: 'Homestyle Chicken Aloo spiced patties',
    cta: 'Taste home',
    bg: 'bg-[#7A3518]',
    glow: 'from-[#9E4925] to-[#4F1F0B]',
    image:
      'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Drum Sticks',
    watermark: 'Drumsticks',
    tagline: 'Juicy, crispy-coated chicken drumsticks',
    cta: 'Grab a pack',
    bg: 'bg-[#B84314]',
    glow: 'from-[#DE5924] to-[#7D2907]',
    image:
      'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Strips',
    watermark: 'Strips',
    tagline: 'Golden crispy chicken tenders with a kick',
    cta: 'Crunch now',
    bg: 'bg-[#5E2C16]',
    glow: 'from-[#854224] to-[#381709]',
    image:
      'https://images.unsplash.com/photo-1562967916-eb82221dfb92?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Chicken Shots',
    watermark: 'Shots',
    tagline: 'Bite-sized crispy chicken poppers',
    cta: 'Pop in',
    bg: 'bg-[#E66414]',
    glow: 'from-[#FF8538] to-[#AD4607]',
    image:
      'https://images.unsplash.com/photo-1619881590738-a111d176d906?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Kofte',
    watermark: 'Kofte',
    tagline: 'Rich, tender homemade Chicken Kofte',
    cta: 'Cook fresh',
    bg: 'bg-[#6B2D14]',
    glow: 'from-[#914120] to-[#401808]',
    image:
      'https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=700&q=85',
  },
  {
    name: 'Fries',
    watermark: 'Fries',
    tagline: '1kg crispy-cut frozen potato fries',
    cta: 'Fry up',
    bg: 'bg-[#D97714]',
    glow: 'from-[#F79633] to-[#9E5206]',
    image:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=700&q=85',
  },
];

const INTRO_WORDS = ["Mama's", 'food', 'kitchen'];

export default function Home() {
  const navigate = useNavigate();

  const [showIntro, setShowIntro] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [wishlist, setWishlist] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    getSessionId();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 1850);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const sessionId = getSessionId();
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`, {
          headers: { 'session-id': sessionId },
        });
        if (data.success) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const enrichedPortals = useMemo(() => {
    return CATEGORY_PORTALS.map((portal) => {
      const matchingProducts = products.filter(
        (p) => p.category?.toLowerCase() === portal.name.toLowerCase()
      );
      return {
        ...portal,
        count: matchingProducts.length,
      };
    });
  }, [products]);

  const activeCategoryProducts = useMemo(() => {
    if (!selectedCategory) return [];
    if (selectedCategory === 'All') return products;
    return products.filter(
      (p) => p.category?.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [products, selectedCategory]);

  const handleOpenCategory = (categoryName) => {
    setSelectedCategory(categoryName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleWishlist = (e, id) => {
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddToCart = async (e, id) => {
    e.stopPropagation();
    const sessionId = getSessionId();
    setAddedId(id);
    setTimeout(() => setAddedId(null), 700);

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/cart-product/${id}`,
        { quantity: 1 },
        { headers: { 'session-id': sessionId } }
      );
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FFF3E6] text-[#3B1E0E] font-sans selection:bg-[#FF7315] selection:text-white pb-16 sm:pb-20">
      {/* ================= ANIMATED BRAND INTRO SPLASH ================= */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="mamas-intro-splash"
            initial={{ opacity: 1, clipPath: 'circle(150% at 50% 50%)' }}
            animate={{ opacity: 1, clipPath: 'circle(150% at 50% 50%)' }}
            exit={{
              opacity: 0,
              scale: 1.05,
              clipPath: 'circle(0% at 50% 50%)',
            }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-5 bg-gradient-to-br from-[#231006] via-[#3B1E0E] to-[#1A0B04] text-white overflow-hidden select-none"
          >
            {/* Ambient Pulsing Glow Orbs */}
            <motion.div
              animate={{
                scale: [1, 1.25, 1],
                opacity: [0.35, 0.6, 0.35],
              }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#FF7315]/30 blur-3xl"
            />
            <motion.div
              animate={{
                rotate: [0, 180, 360],
                scale: [0.95, 1.08, 0.95],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute w-60 h-60 sm:w-80 sm:h-80 rounded-full border border-dashed border-[#FFB03A]/25"
            />

            {/* Skip Button */}
            <button
              type="button"
              onClick={() => setShowIntro(false)}
              className="absolute top-5 right-5 sm:top-7 sm:right-7 z-20 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-xs font-bold text-[#FFE5CC] border border-white/15 transition-colors cursor-pointer"
            >
              Skip →
            </button>

            {/* Center Animated Logo Emblem */}
            <div className="relative z-10 flex flex-col items-center text-center max-w-md">
              <motion.div
                initial={{ scale: 0.3, rotate: -25, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 18,
                  delay: 0.08,
                }}
                className="relative mb-6"
              >
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-[28px] bg-gradient-to-tr from-[#FF6500] via-[#FF8524] to-[#FFB84D] flex items-center justify-center text-white shadow-[0_20px_50px_rgba(255,115,21,0.55)] ring-4 ring-white/15"
                >
                  <ChefHat className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.2]" />
                </motion.div>

                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.35, type: 'spring', stiffness: 320 }}
                  className="absolute -bottom-2 -right-2 w-8 h-8 rounded-2xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center shadow-lg"
                >
                  <Flame className="w-4 h-4 fill-[#FF7315]" />
                </motion.span>
              </motion.div>

              {/* Staggered Brand Name: "Mama's food kitchen" */}
              <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 sm:gap-x-3 overflow-hidden py-1">
                {INTRO_WORDS.map((word, i) => (
                  <motion.span
                    key={word}
                    initial={{ y: 42, opacity: 0, skewY: 6 }}
                    animate={{ y: 0, opacity: 1, skewY: 0 }}
                    transition={{
                      delay: 0.22 + i * 0.12,
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`font-black tracking-tight text-2xl sm:text-4xl ${
                      i === 0
                        ? 'text-[#FF8A2B] italic'
                        : i === 1
                        ? 'text-white'
                        : 'text-[#FFE2C2]'
                    }`}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.62, duration: 0.45 }}
                className="mt-2.5 text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#E8C5A5]"
              >
                Homemade Frozen Snacks • Ready to Fry
              </motion.p>

              {/* Animated Progress Sweep Bar */}
              <div className="mt-7 w-44 sm:w-56 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '0%' }}
                  transition={{ duration: 1.55, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#FFB84D] via-[#FF7315] to-[#FF4D00]"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1240px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <AnimatePresence mode="wait">
          {/* ================= VIEW 1: CATEGORY PORTAL BOUNCERS ================= */}
          {!selectedCategory ? (
            <motion.div
              key="portal-grid"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Top Heading Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8 px-0.5 sm:px-1">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-[#FF7315] mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    Everything Is Homemade &amp; Ready to Fry
                  </span>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#3B1E0E] leading-[1.12]">
                    What are you craving{' '}
                    <span className="text-[#FF7315] italic">today?</span>
                  </h1>
                </div>

                <button
                  onClick={() => handleOpenCategory('All')}
                  className="self-start md:self-auto inline-flex items-center gap-2 min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full bg-white hover:bg-[#FF7315] text-[#3B1E0E] hover:text-white text-xs sm:text-sm font-extrabold border border-[#F2D7C0] shadow-xs transition-all cursor-pointer shrink-0"
                >
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>Browse Full Menu ({products.length})</span>
                </button>
              </div>

              {/* Vertical Interactive Category Bouncer Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {enrichedPortals.map((portal, idx) => {
                  const isPngCutout =
                    typeof portal.image === 'string' &&
                    portal.image.toLowerCase().endsWith('.png');

                  return (
                    <motion.div
                      key={portal.name}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: Math.min(idx * 0.05, 0.45),
                        type: 'spring',
                        stiffness: 240,
                        damping: 24,
                      }}
                      whileHover="hovered"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => handleOpenCategory(portal.name)}
                      className={`relative h-[380px] sm:h-[450px] lg:h-[510px] rounded-[26px] sm:rounded-[34px] ${portal.bg} overflow-hidden p-5 sm:p-7 flex flex-col justify-between cursor-pointer shadow-[0_18px_42px_rgba(59,30,14,0.14)] group select-none`}
                    >
                      {/* Subtle Dot-Matrix Texture Overlay */}
                      <div
                        className="pointer-events-none absolute inset-0 opacity-20"
                        style={{
                          backgroundImage:
                            'radial-gradient(rgba(255,255,255,0.65) 1px, transparent 1px)',
                          backgroundSize: '14px 14px',
                        }}
                      />

                      {/* Ambient Gradient Glow */}
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${portal.glow} opacity-40`}
                      />

                      {/* Top Bar: Category Title & Live Item Count Pill */}
                      <div className="relative z-20 flex items-center justify-between gap-2">
                        <span className="text-white font-black text-lg sm:text-xl tracking-tight">
                          {portal.name}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-extrabold border border-white/25 whitespace-nowrap">
                          {portal.count > 0
                            ? `${portal.count} ${portal.count === 1 ? 'Item' : 'Items'}`
                            : 'Coming Soon'}
                        </span>
                      </div>

                      {/* Giant Outlined Italic Watermark Typography */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                        <motion.span
                          variants={{
                            hovered: { scale: 1.08, x: -8 },
                          }}
                          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                          style={{
                            WebkitTextStroke: '1.5px rgba(255, 255, 255, 0.28)',
                            color: 'transparent',
                          }}
                          className="text-[54px] sm:text-[78px] lg:text-[98px] font-black italic tracking-tighter whitespace-nowrap leading-none"
                        >
                          {portal.watermark}
                        </motion.span>
                      </div>

                      {/* Center Dedicated Category Hero */}
                      <div className="relative z-10 flex-1 flex items-center justify-center my-1 sm:my-2">
                        <motion.div
                          animate={{ y: [0, -11, 0] }}
                          transition={{
                            duration: 3.6,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: (idx % 3) * 0.3,
                          }}
                          variants={{
                            hovered: {
                              scale: 1.12,
                              rotate: -4,
                              y: -14,
                            },
                          }}
                          className="relative w-40 h-40 sm:w-56 sm:h-56 lg:w-64 lg:h-64 flex items-center justify-center"
                        >
                          {isPngCutout ? (
                            <img
                              src={portal.image}
                              alt={portal.name}
                              className="w-full h-full object-contain drop-shadow-[0_26px_28px_rgba(0,0,0,0.45)] pointer-events-none select-none"
                            />
                          ) : (
                            <div className="w-36 h-36 sm:w-52 sm:h-52 lg:w-60 lg:h-60 rounded-full overflow-hidden shadow-[0_24px_45px_rgba(0,0,0,0.4)] ring-4 ring-white/25">
                              <img
                                src={portal.image}
                                alt={portal.name}
                                className="w-full h-full object-cover pointer-events-none select-none"
                              />
                            </div>
                          )}
                        </motion.div>
                      </div>

                      {/* Bottom Tagline + Action Pill Button */}
                      <div className="relative z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                        <p className="text-white/95 font-bold text-xs sm:text-sm lg:text-[15px] leading-snug max-w-full sm:max-w-[185px]">
                          {portal.tagline}
                        </p>

                        <motion.span
                          variants={{
                            hovered: { scale: 1.06, x: 3 },
                          }}
                          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#FFF8F1] text-[#3B1E0E] font-extrabold italic text-xs sm:text-sm shadow-lg shrink-0 group-hover:bg-white transition-colors"
                        >
                          <span>{portal.cta}</span>
                          <ArrowRight className="w-4 h-4 text-[#FF7315] stroke-[2.6] group-hover:translate-x-1 transition-transform" />
                        </motion.span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            /* ================= VIEW 2: EXPANDED CATEGORY PRODUCTS ================= */
            <motion.div
              key="category-products"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Top Back & Quick Category Switcher Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="self-start inline-flex items-center gap-2 min-h-[42px] px-4 sm:px-5 py-2 rounded-full bg-white hover:bg-[#3B1E0E] text-[#3B1E0E] hover:text-white font-extrabold text-xs sm:text-sm border border-[#F2D7C0] shadow-xs transition-all cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
                  <span>All Categories</span>
                </button>

                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto sm:flex-wrap no-scrollbar bg-white/80 backdrop-blur-md p-1.5 rounded-2xl sm:rounded-3xl border border-[#F2D7C0]">
                  {['All', ...CATEGORY_PORTALS.map((c) => c.name)].map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#FF7315] text-white shadow-sm'
                            : 'text-[#3B1E0E] hover:bg-[#FFF3E6]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category Heading */}
              <div className="mb-5 sm:mb-6 px-0.5 sm:px-1">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#3B1E0E] tracking-tight">
                  {selectedCategory === 'All' ? 'All Homemade Frozen Snacks' : selectedCategory}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#7A543B] mt-1">
                  Showing {activeCategoryProducts.length}{' '}
                  {activeCategoryProducts.length === 1 ? 'item' : 'items'} — click any card for
                  pack details
                </p>
              </div>

              {/* Products Grid */}
              {loading ? (
                <p className="text-center py-14 sm:py-16 text-sm sm:text-base font-bold text-[#5C3D28]">
                  Loading products...
                </p>
              ) : activeCategoryProducts.length === 0 ? (
                <div className="bg-white rounded-[24px] sm:rounded-[32px] p-7 sm:p-12 text-center border border-[#F5E4D6] shadow-sm">
                  <p className="text-base sm:text-lg font-extrabold text-[#3B1E0E]">
                    No products added in {selectedCategory} yet.
                  </p>
                  <p className="text-xs sm:text-sm text-[#7A543B] mt-1">
                    Add products under &ldquo;{selectedCategory}&rdquo; in your Admin Dashboard to
                    see them here.
                  </p>
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="mt-5 min-h-[42px] px-6 py-2.5 rounded-full bg-[#FF7315] text-white text-xs sm:text-sm font-bold cursor-pointer"
                  >
                    Back to Categories
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                  {activeCategoryProducts.map((product, index) => {
                    const isLiked = !!wishlist[product._id];
                    const isAdded = addedId === product._id;

                    return (
                      <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => navigate(`/product/${product._id}`)}
                        className="bg-white rounded-[20px] sm:rounded-[24px] p-2.5 sm:p-3.5 shadow-[0_10px_28px_rgba(120,60,20,0.06)] hover:shadow-[0_16px_36px_rgba(120,60,20,0.13)] border border-[#F5E4D6] transition-all duration-300 flex flex-col justify-between group cursor-pointer"
                      >
                        <div className="relative h-36 sm:h-48 rounded-[14px] sm:rounded-[18px] overflow-hidden bg-[#FBEAD8]">
                          <img
                            src={
                              product.productImages?.[0] ||
                              'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80'
                            }
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {product.packInfo?.piecesPerPack && (
                            <span className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] sm:text-[11px] font-extrabold text-[#3B1E0E]">
                              {product.packInfo.piecesPerPack} pcs
                            </span>
                          )}

                          {product.packInfo?.weightGrams && !product.packInfo?.piecesPerPack && (
                            <span className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] sm:text-[11px] font-extrabold text-[#3B1E0E]">
                              {product.packInfo.weightGrams}g
                            </span>
                          )}

                          <button
                            onClick={(e) => toggleWishlist(e, product._id)}
                            aria-label={`Favorite ${product.title}`}
                            className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 transition-colors ${
                                isLiked
                                  ? 'fill-[#FF5A1F] text-[#FF5A1F]'
                                  : 'text-[#FF7315] stroke-[2.2]'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="pt-2.5 sm:pt-3.5 px-0.5 sm:px-1 pb-0.5 sm:pb-1 flex items-end justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-sm sm:text-[16px] text-[#3B1E0E] leading-snug truncate group-hover:text-[#FF7315] transition-colors">
                              {product.title}
                            </h3>
                            <p className="mt-1 font-extrabold text-xs sm:text-[15px] text-[#3B1E0E]">
                              Rs. {product.price}
                            </p>
                          </div>

                          <button
                            onClick={(e) => handleAddToCart(e, product._id)}
                            aria-label={`Add ${product.title} to cart`}
                            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white shadow-md transition-all cursor-pointer shrink-0 ${
                              isAdded
                                ? 'bg-[#22C55E] scale-110'
                                : 'bg-[#FF7315] hover:bg-[#E86005] active:scale-95'
                            }`}
                          >
                            {isAdded ? (
                              <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.8]" />
                            ) : (
                              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.8]" />
                            )}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}