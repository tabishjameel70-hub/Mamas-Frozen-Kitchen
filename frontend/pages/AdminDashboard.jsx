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

  const handleLogout = () => {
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

  return (
    <div className="min-h-screen bg-[#141414] text-white flex font-sans selection:bg-[#FF7315] selection:text-white">
      {/* Left Sidebar */}
      <aside className="w-64 bg-[#181818] border-r border-[#262626] flex flex-col justify-between p-5 shrink-0">
        <div>
          {/* Brand Logo */}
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

          {/* Navigation Items */}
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-20 px-8 border-b border-[#242424] flex items-center justify-between gap-4 bg-[#161616]">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleGlobalSearch}
              placeholder="Search orders or press Enter..."
              className="w-full bg-[#222222] text-sm text-white placeholder-neutral-500 pl-11 pr-4 py-2.5 rounded-xl border border-[#2E2E2E] focus:outline-none focus:border-[#FF7315] transition-colors"
            />
          </div>

          <button className="flex items-center gap-3 hover:bg-[#222222] px-3 py-1.5 rounded-xl transition-colors cursor-pointer">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
              alt="Admin Avatar"
              className="w-9 h-9 rounded-full object-cover border border-[#383838]"
            />
            <span className="text-sm font-semibold text-neutral-200">Admin</span>
            <ChevronDown className="w-4 h-4 text-neutral-400" />
          </button>
        </header>

        {/* Dashboard Body */}
        <main className="p-8 space-y-6 overflow-y-auto">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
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
                  className={`bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-5 flex items-center gap-4 hover:border-[#3A3A3A] transition-colors ${
                    card.id === 'orders' || card.id === 'pending' ? 'cursor-pointer' : ''
                  }`}
                >
                  <div
                    className={`w-13 h-13 rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-lg`}
                  >
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-neutral-400">
                      {card.title}
                    </p>
                    <p className="text-2xl font-extrabold tracking-tight text-white mt-0.5">
                      {card.value}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[11px] font-semibold text-neutral-400">
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{card.subtext}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Grid: Sales Overview Chart + Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales Overview Card */}
            <div className="lg:col-span-8 bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-bold text-white tracking-tight">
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
                <div className="flex items-center gap-1.5 bg-[#262626] p-1 rounded-xl border border-[#323232]">
                  {['7D', '30D', '90D'].map((range) => (
                    <button
                      key={range}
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
                className="relative w-full h-64 select-none"
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Floating Tooltip */}
                {hoveredPoint && (
                  <div
                    style={{
                      left: `${(hoveredPoint.x / 620) * 100}%`,
                      top: `${Math.max((hoveredPoint.y / 235) * 100 - 22, 0)}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 z-20 bg-[#141414] border border-[#383838] rounded-xl px-3 py-2 shadow-xl whitespace-nowrap"
                  >
                    <p className="text-[11px] font-semibold text-neutral-400">
                      {hoveredPoint.label} • {hoveredPoint.orderCount}{' '}
                      {hoveredPoint.orderCount === 1 ? 'order' : 'orders'}
                    </p>
                    <p className="text-sm font-extrabold text-[#FF7315]">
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

                  {/* Horizontal Grid Lines & Right-Aligned Y-Axis Labels */}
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

                  {/* Vertical Hover Crosshair */}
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

                  {/* Area Fill */}
                  <path d={chartData.areaPath} fill="url(#salesGradient)" />

                  {/* Orange Smooth Line */}
                  <path
                    d={chartData.linePath}
                    fill="none"
                    stroke="#FF7315"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Data Point Dots + Invisible Wide Hover Hitboxes */}
                  {chartData.points.map((pt, idx) => {
                    const isHovered = hoveredPoint?.label === pt.label;
                    const isLast = idx === chartData.points.length - 1;
                    return (
                      <g
                        key={idx}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPoint(pt)}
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

                  {/* X-Axis Labels */}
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
            <div className="lg:col-span-4 bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight mb-6">
                  Top Products
                </h2>

                {topProductsData.list.length === 0 ? (
                  <p className="text-sm text-neutral-400 py-8 text-center">
                    No completed orders yet to rank top products.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {topProductsData.list.map((product) => (
                      <div key={product.name} className="flex items-center gap-3.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover bg-[#2A2A2A] shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold text-neutral-200 truncate">
                              {product.name}
                            </span>
                            <span className="text-sm font-bold text-white ml-2">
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

              <div className="pt-6 mt-6 border-t border-[#2A2A2A] flex items-center justify-between text-xs text-neutral-400">
                <span>Live order analytics</span>
                <span className="text-[#FF7315] font-semibold">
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