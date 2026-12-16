import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Search,
  ChevronDown,
  ChefHat,
  ArrowUpRight,
  Clock,
  Menu,
  X,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [timeframe, setTimeframe] = useState('7D');
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [ordersRes, productsRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_API_URL}/api/admin/orders`, { headers }),
          axios.get(`${import.meta.env.VITE_API_URL}/api/products`),
        ]);

        if (ordersRes.data?.success) {
          setOrders(ordersRes.data.orders || []);
        }
        if (productsRes.data?.success) {
          setProducts(productsRes.data.products || []);
        }
      } catch (error) {
        console.error('DASHBOARD FETCH ERROR:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen]);

  const handleLogout = () => {
    setMobileNavOpen(false);
    localStorage.removeItem('token');
    navigate('/admin/login', { replace: true });
  };

  // Helper: pure product revenue (excludes cancelled orders & Bykea/inDrive delivery charges)
  const getOrderNetAmount = (order) => {
    if (typeof order.pricing?.subtotal === 'number') {
      return order.pricing.subtotal;
    }
    return (order.pricing?.totalAmount || 0) - (order.pricing?.deliveryFee || 0);
  };

  // Live KPI stats
  const kpiCards = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const netRevenue = validOrders.reduce((sum, o) => sum + getOrderNetAmount(o), 0);
    const pendingCount = orders.filter((o) => o.orderStatus === 'Pending').length;

    const uniquePhones = new Set(
      orders.map((o) => o.customer?.phone).filter(Boolean)
    );

    return [
      {
        id: 'orders',
        title: 'Total Orders',
        value: loading ? '...' : orders.length.toLocaleString(),
        subtext: `${validOrders.length} active / completed`,
        icon: ShoppingBag,
        iconBg: 'bg-[#FF7315]',
        iconColor: 'text-white',
      },
      {
        id: 'revenue',
        title: 'Net Product Revenue',
        value: loading ? '...' : `Rs. ${netRevenue.toLocaleString()}`,
        subtext: 'Excludes rider delivery fares',
        icon: BarChart3,
        iconBg: 'bg-[#0D9488]',
        iconColor: 'text-white',
      },
      {
        id: 'customers',
        title: 'Total Customers',
        value: loading ? '...' : uniquePhones.size.toLocaleString(),
        subtext: 'Unique phone numbers',
        icon: Users,
        iconBg: 'bg-[#6366F1]',
        iconColor: 'text-white',
      },
      {
        id: 'pending',
        title: 'Pending Orders',
        value: loading ? '...' : pendingCount.toLocaleString(),
        subtext: 'Awaiting confirmation',
        icon: Clock,
        iconBg: 'bg-[#F43F5E]',
        iconColor: 'text-white',
      },
    ];
  }, [orders, loading]);

  // Top 3 Selling Products calculated from non-cancelled orders
  const topProductsData = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const itemMap = {};
    let totalPacksSold = 0;

    validOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const key = item.title || 'Unknown Item';
        const qty = item.quantity || 1;
        totalPacksSold += qty;

        if (!itemMap[key]) {
          const matchedProd = products.find(
            (p) => p.title?.toLowerCase() === key.toLowerCase()
          );
          itemMap[key] = {
            name: key,
            qty: 0,
            image:
              item.image ||
              matchedProd?.productImages?.[0] ||
              'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=200&q=80',
          };
        }
        itemMap[key].qty += qty;
      });
    });

    const sorted = Object.values(itemMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 3)
      .map((entry) => ({
        ...entry,
        percentage:
          totalPacksSold > 0 ? Math.round((entry.qty / totalPacksSold) * 100) : 0,
      }));

    const topShare = sorted.reduce((sum, p) => sum + p.percentage, 0);
    return { list: sorted, topShare };
  }, [orders, products]);

  // Dynamic SVG Area Chart computed from real order dates & net product revenue
  const chartData = useMemo(() => {
    const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
    const now = new Date();
    const bucketCount = 7;
    const daysPerBucket = timeframe === '7D' ? 1 : timeframe === '30D' ? 4 : 13;

    const buckets = Array.from({ length: bucketCount }, (_, i) => {
      const bucketEnd = new Date(now);
      bucketEnd.setHours(23, 59, 59, 999);
      bucketEnd.setDate(now.getDate() - (bucketCount - 1 - i) * daysPerBucket);

      const bucketStart = new Date(bucketEnd);
      bucketStart.setHours(0, 0, 0, 0);
      bucketStart.setDate(bucketEnd.getDate() - (daysPerBucket - 1));

      const label =
        timeframe === '7D'
          ? bucketEnd.toLocaleDateString('en-US', { weekday: 'short' })
          : bucketEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      const bucketOrders = validOrders.filter((o) => {
        const d = new Date(o.createdAt);
        return d >= bucketStart && d <= bucketEnd;
      });

      const value = bucketOrders.reduce((sum, o) => sum + getOrderNetAmount(o), 0);

      return { label, value, orderCount: bucketOrders.length };
    });

    const periodTotal = buckets.reduce((sum, b) => sum + b.value, 0);
    const maxVal = Math.max(...buckets.map((b) => b.value), 1000);
    const yTop = 30;
    const yBottom = 205;
    const xStart = 60;
    const xEnd = 600;
    const xStep = (xEnd - xStart) / (bucketCount - 1);

    const points = buckets.map((b, idx) => {
      const x = xStart + idx * xStep;
      const ratio = b.value / maxVal;
      const y = yBottom - ratio * (yBottom - yTop);
      return {
        x,
        y,
        label: b.label,
        value: b.value,
        orderCount: b.orderCount,
      };
    });

    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const midX = (curr.x + next.x) / 2;
      linePath += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }

    const areaPath = `${linePath} L ${points[points.length - 1].x} ${yBottom} L ${points[0].x} ${yBottom} Z`;

    const yTicks = [1, 0.75, 0.5, 0.25, 0].map((fraction) => ({
      y: yBottom - fraction * (yBottom - yTop),
      label: Math.round(maxVal * fraction).toLocaleString(),
    }));

    return {
      points,
      linePath,
      areaPath,
      yTicks,
      periodTotal,
      xStart,
      xEnd,
      yTop,
      yBottom,
    };
  }, [orders, timeframe]);

  const handleGlobalSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate('/admin/orders');
    }
  };

  const tooltipLeftPercent = hoveredPoint
    ? Math.min(Math.max((hoveredPoint.x / 620) * 100, 18), 82)
    : 50;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#141414] text-white flex font-sans selection:bg-[#FF7315] selection:text-white">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Left Sidebar (Drawer on mobile/tablet, sticky rail on desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#181818] border-r border-[#262626] flex flex-col justify-between p-5 shrink-0 transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Logo & Mobile Close */}
          <div className="flex items-center justify-between px-2 mb-8">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white shadow-md shrink-0">
                <ChefHat className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="leading-tight min-w-0">
                <span className="block font-extrabold text-lg tracking-tight text-white italic truncate">
                  Mama&apos;s
                </span>
                <span className="block font-semibold text-xs text-neutral-400 -mt-0.5 italic truncate">
                  Frozen Kitchen
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden w-8 h-8 rounded-lg bg-[#222222] text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#FF7315] text-white shadow-[0_6px_20px_rgba(255,115,21,0.3)]'
                        : 'text-neutral-400 hover:text-white hover:bg-[#222222]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[2.2] shrink-0" />
                  <span className="truncate">{item.label}</span>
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
          <LogOut className="w-4 h-4 stroke-[2.2] shrink-0" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="min-h-16 sm:h-20 px-4 sm:px-6 lg:px-8 py-3 border-b border-[#242424] flex items-center justify-between gap-2.5 sm:gap-4 bg-[#161616] sticky top-0 z-30">
          <div className="flex items-center gap-2.5 flex-1 max-w-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#222222] border border-[#2E2E2E] text-neutral-200 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative w-full min-w-0">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleGlobalSearch}
                placeholder="Search orders, press Enter..."
                className="w-full bg-[#222222] text-xs sm:text-sm text-white placeholder-neutral-500 pl-9 sm:pl-11 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-xl border border-[#2E2E2E] focus:outline-none focus:border-[#FF7315] transition-colors"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin/settings')}
            className="flex items-center gap-2 sm:gap-3 hover:bg-[#222222] px-2 sm:px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
              alt="Admin Avatar"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#383838] shrink-0"
            />
            <span className="hidden sm:inline text-sm font-semibold text-neutral-200">
              Admin
            </span>
            <ChevronDown className="hidden sm:block w-4 h-4 text-neutral-400" />
          </button>
        </header>

        {/* Dashboard Body */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6 flex-1 min-w-0">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-5">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  onClick={() =>
                    card.id === 'orders' || card.id === 'pending'
                      ? navigate('/admin/orders')
                      : undefined
                  }
                  className={`bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-4 sm:p-5 flex items-center gap-3.5 sm:gap-4 hover:border-[#3A3A3A] transition-colors min-w-0 ${
                    card.id === 'orders' || card.id === 'pending' ? 'cursor-pointer' : ''
                  }`}
                >
                  <div
                    className={`w-11 h-11 sm:w-13 sm:h-13 rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-lg`}
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-neutral-400 truncate">
                      {card.title}
                    </p>
                    <p className="text-lg sm:text-2xl font-extrabold tracking-tight text-white mt-0.5 truncate">
                      {card.value}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[11px] font-semibold text-neutral-400 truncate">
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{card.subtext}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Grid: Sales Overview Chart + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
            {/* Sales Overview Card */}
            <div className="lg:col-span-8 bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-4 sm:p-6 flex flex-col justify-between min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      Sales Overview
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF7315]/15 text-[#FF7315] text-xs font-bold">
                      Rs. {chartData.periodTotal.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Net product revenue over the last {timeframe}
                  </p>
                </div>

                {/* Timeframe Switcher */}
                <div className="flex items-center gap-1 bg-[#262626] p-1 rounded-xl border border-[#323232] self-start sm:self-auto shrink-0">
                  {['7D', '30D', '90D'].map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => {
                        setTimeframe(range);
                        setHoveredPoint(null);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        timeframe === range
                          ? 'bg-[#3A3A3A] text-white shadow-sm'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive SVG Smooth Area Chart */}
              <div
                className="relative w-full h-52 sm:h-64 select-none"
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {hoveredPoint && (
                  <div
                    style={{
                      left: `${tooltipLeftPercent}%`,
                      top: `${Math.max((hoveredPoint.y / 235) * 100 - 22, 0)}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 z-20 bg-[#141414] border border-[#383838] rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-xl whitespace-nowrap"
                  >
                    <p className="text-[10px] sm:text-[11px] font-semibold text-neutral-400">
                      {hoveredPoint.label} • {hoveredPoint.orderCount}{' '}
                      {hoveredPoint.orderCount === 1 ? 'order' : 'orders'}
                    </p>
                    <p className="text-xs sm:text-sm font-extrabold text-[#FF7315]">
                      Rs. {hoveredPoint.value.toLocaleString()}
                    </p>
                  </div>
                )}

                <svg
                  viewBox="0 0 620 235"
                  className="w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF7315" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#FF7315" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {chartData.yTicks.map((row, idx) => (
                    <g key={idx}>
                      <text
                        x={chartData.xStart - 10}
                        y={row.y + 4}
                        textAnchor="end"
                        fill="#737373"
                        fontSize="11"
                        fontFamily="sans-serif"
                      >
                        {row.label}
                      </text>
                      <line
                        x1={chartData.xStart}
                        y1={row.y}
                        x2={chartData.xEnd}
                        y2={row.y}
                        stroke="#2B2B2B"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                  {hoveredPoint && (
                    <line
                      x1={hoveredPoint.x}
                      y1={chartData.yTop}
                      x2={hoveredPoint.x}
                      y2={chartData.yBottom}
                      stroke="#FF7315"
                      strokeOpacity="0.45"
                      strokeDasharray="3 3"
                      strokeWidth="1.5"
                    />
                  )}

                  <path d={chartData.areaPath} fill="url(#salesGradient)" />

                  <path
                    d={chartData.linePath}
                    fill="none"
                    stroke="#FF7315"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {chartData.points.map((pt, idx) => {
                    const isHovered = hoveredPoint?.label === pt.label;
                    const isLast = idx === chartData.points.length - 1;
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(pt)}
                        onClick={() => setHoveredPoint(pt)}
                      >
                        <rect
                          x={pt.x - 35}
                          y={chartData.yTop - 10}
                          width="70"
                          height={chartData.yBottom - chartData.yTop + 20}
                          fill="transparent"
                        />

                        {isHovered && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="11"
                            fill="#FF7315"
                            fillOpacity="0.2"
                          />
                        )}

                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6.5 : isLast ? 5.5 : 4}
                          fill="#FF7315"
                          stroke="#1E1E1E"
                          strokeWidth="2"
                        />
                      </g>
                    );
                  })}

                  {chartData.points.map((pt, idx) => {
                    const isHovered = hoveredPoint?.label === pt.label;
                    return (
                      <text
                        key={idx}
                        x={pt.x}
                        y="230"
                        textAnchor="middle"
                        fill={isHovered ? '#FFFFFF' : '#737373'}
                        fontWeight={isHovered ? '700' : '400'}
                        fontSize="11"
                        fontFamily="sans-serif"
                      >
                        {pt.label}
                      </text>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Top Products Card */}
            <div className="lg:col-span-4 bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-4 sm:p-6 flex flex-col justify-between min-w-0">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mb-5 sm:mb-6">
                  Top Products
                </h2>

                {topProductsData.list.length === 0 ? (
                  <p className="text-xs sm:text-sm text-neutral-400 py-8 text-center">
                    No completed orders yet to rank top products.
                  </p>
                ) : (
                  <div className="space-y-5 sm:space-y-6">
                    {topProductsData.list.map((product) => (
                      <div key={product.name} className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover bg-[#2A2A2A] shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1.5 sm:mb-2 gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-neutral-200 truncate">
                              {product.name}
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-white shrink-0">
                              {product.percentage}%
                            </span>
                          </div>

                          <div className="w-full h-1.5 bg-[#2D2D2D] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#FF7315] rounded-full transition-all duration-500"
                              style={{ width: `${product.percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-[#2A2A2A] flex items-center justify-between gap-2 text-xs text-neutral-400">
                <span>Live order analytics</span>
                <span className="text-[#FF7315] font-semibold shrink-0">
                  {topProductsData.topShare}% of total packs
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}