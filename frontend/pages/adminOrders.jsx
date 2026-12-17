import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutGrid,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  Search,
  ChefHat,
  Eye,
  X,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  Banknote,
  FileText,
  ChevronDown,
  MessageCircle,
  Receipt,
  AlertTriangle,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', icon: LayoutGrid, path: '/admin' },
  { label: 'Orders', icon: ShoppingBag, path: '/admin/orders' },
  { label: 'Products', icon: Package, path: '/admin/products' },
  { label: 'Settings', icon: Settings, path: '/admin/settings' },
];

const ORDER_STATUSES = [
  'All',
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const NEXT_STAGE_STATUSES = [
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
];

const STATUS_BADGE_STYLES = {
  Pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Confirmed: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  Preparing: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  'Out for Delivery': 'bg-orange-500/15 text-[#FF7315] border-[#FF7315]/30',
  Delivered: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

const PAYMENT_BADGE_STYLES = {
  Pending: 'bg-amber-500/15 text-amber-300',
  Verified: 'bg-emerald-500/15 text-emerald-400',
  Failed: 'bg-rose-500/15 text-rose-400',
};

const formatPKPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits.startsWith('92') ? digits : `92${digits}`;
};

const getReceiptImage = (order) =>
  order?.paymentDetails?.receiptImage ||
  order?.paymentDetails?.receiptUrl ||
  order?.receiptImage ||
  order?.tidImage ||
  '';

export default function AdminOrders() {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [receiptReviews, setReceiptReviews] = useState({});
  const [receiptAlert, setReceiptAlert] = useState('');

  const authHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('token')}`,
  });

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/admin/orders`,
          { headers: authHeaders() }
        );
        if (data.success) {
          setOrders(data.orders);
          const initialReviews = {};
          (data.orders || []).forEach((ord) => {
            if (ord.paymentDetails?.receiptStatus) {
              initialReviews[ord._id] = ord.paymentDetails.receiptStatus;
            } else if (ord.paymentStatus === 'Verified') {
              initialReviews[ord._id] = 'Received';
            } else if (ord.paymentStatus === 'Failed') {
              initialReviews[ord._id] = 'Wrong / Not Received';
            }
          });
          setReceiptReviews(initialReviews);
        }
      } catch (error) {
        console.error('Error fetching admin orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const isEasyPaisaReceiptConfirmed = (order) => {
    if (!order || order.paymentMethod !== 'EasyPaisa') return true;
    const review = receiptReviews[order._id] || order.paymentDetails?.receiptStatus;
    return review === 'Received' || order.paymentStatus === 'Verified';
  };

  const handleReceiptVerification = async (order, decision) => {
    if (!order) return;
    setReceiptAlert('');
    setReceiptReviews((prev) => ({ ...prev, [order._id]: decision }));

    const nextPaymentStatus =
      decision === 'Received'
        ? 'Verified'
        : decision === 'Wrong / Not Received'
        ? 'Failed'
        : order.paymentStatus;

    setUpdatingId(order._id);
    try {
      const { data } = await axios.patch(
        `${import.meta.env.VITE_API_URL}/api/admin/orders/${order._id}`,
        {
          paymentStatus: nextPaymentStatus,
          paymentDetails: {
            ...(order.paymentDetails || {}),
            receiptStatus: decision,
          },
        },
        { headers: authHeaders() }
      );

      if (data.success) {
        const mergedOrder = {
          ...data.order,
          paymentDetails: {
            ...(data.order.paymentDetails || {}),
            receiptImage:
              data.order.paymentDetails?.receiptImage ||
              order.paymentDetails?.receiptImage ||
              getReceiptImage(order),
            receiptStatus:
              data.order.paymentDetails?.receiptStatus || decision,
          },
        };
        setOrders((prev) =>
          prev.map((ord) => (ord._id === order._id ? mergedOrder : ord))
        );
        if (selectedOrder?._id === order._id) {
          setSelectedOrder(mergedOrder);
        }
      }
    } catch (error) {
      console.error('Failed to update receipt verification:', error);
      setOrders((prev) =>
        prev.map((ord) =>
          ord._id === order._id
            ? {
                ...ord,
                paymentStatus: nextPaymentStatus,
                paymentDetails: {
                  ...(ord.paymentDetails || {}),
                  receiptStatus: decision,
                },
              }
            : ord
        )
      );
      if (selectedOrder?._id === order._id) {
        setSelectedOrder((prev) => ({
          ...prev,
          paymentStatus: nextPaymentStatus,
          paymentDetails: {
            ...(prev.paymentDetails || {}),
            receiptStatus: decision,
          },
        }));
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusUpdate = async (orderId, field, value) => {
    const targetOrder = orders.find((o) => o._id === orderId) || selectedOrder;

    if (
      field === 'orderStatus' &&
      targetOrder?.paymentMethod === 'EasyPaisa' &&
      NEXT_STAGE_STATUSES.includes(value) &&
      !isEasyPaisaReceiptConfirmed(targetOrder)
    ) {
      setReceiptAlert(
        `Order ${targetOrder.orderNumber}: EasyPaisa TID receipt has not been marked as "Receipt Received". Check the receipt image and confirm it before moving to "${value}".`
      );
      return;
    }

    setReceiptAlert('');
    setUpdatingId(orderId);
    try {
      const { data } = await axios.patch(
        `${import.meta.env.VITE_API_URL}/api/admin/orders/${orderId}`,
        { [field]: value },
        { headers: authHeaders() }
      );

      if (data.success) {
        const mergedOrder = {
          ...data.order,
          paymentDetails: {
            ...(data.order.paymentDetails || {}),
            receiptImage:
              data.order.paymentDetails?.receiptImage ||
              targetOrder?.paymentDetails?.receiptImage ||
              getReceiptImage(targetOrder),
          },
        };
        setOrders((prev) =>
          prev.map((ord) => (ord._id === orderId ? mergedOrder : ord))
        );
        if (selectedOrder?._id === orderId) {
          setSelectedOrder(mergedOrder);
        }
      }
    } catch (error) {
      console.error('Failed to update order:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSendWhatsApp = (order) => {
    const rawNumber = order.customer?.whatsapp || order.customer?.phone;
    const customerPhone = formatPKPhone(rawNumber);
    if (!customerPhone) return;

    const itemsList = (order.items || [])
      .map(
        (item) =>
          `• ${item.title} (x${item.quantity}) — Rs. ${(
            item.price * item.quantity
          ).toLocaleString()}`
      )
      .join('\n');

    const addressLine = [
      order.shippingAddress?.streetAddress,
      order.shippingAddress?.area,
      order.shippingAddress?.city,
    ]
      .filter(Boolean)
      .join(', ');

    const message = [
      `Assalam-o-Alaikum *${order.customer?.fullName || 'Customer'}*! 🥟`,
      `Your order *${order.orderNumber}* from *Mama's Frozen Kitchen* (${order.orderStatus}):`,
      ``,
      `*Ordered Products:*`,
      itemsList,
      ``,
      `*Subtotal:* Rs. ${order.pricing?.totalAmount?.toLocaleString()}`,
      `*Payment Method:* ${order.paymentMethod} (${order.paymentStatus})`,
      `*Delivery:* Via Bykea / inDrive (COD & rider fare vary according to your address — we will notify you with the rider fare shortly).`,
      addressLine ? `*Address:* ${addressLine}` : '',
      ``,
      `Thank you for ordering from Mama's Frozen Kitchen!`,
    ]
      .filter(Boolean)
      .join('\n');

    window.open(
      `https://wa.me/${customerPhone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login');
  };

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.orderStatus === 'Pending').length;
    const activeDelivery = orders.filter((o) =>
      ['Confirmed', 'Preparing', 'Out for Delivery'].includes(o.orderStatus)
    ).length;

    const revenue = orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => {
        const productOnly =
          o.pricing?.subtotal ??
          (o.pricing?.totalAmount || 0) - (o.pricing?.deliveryFee || 0);
        return sum + productOnly;
      }, 0);

    return { total, pending, activeDelivery, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' || order.orderStatus === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesStatus;

      const matchesSearch =
        order.orderNumber?.toLowerCase().includes(q) ||
        order.customer?.fullName?.toLowerCase().includes(q) ||
        order.customer?.phone?.includes(q) ||
        order.shippingAddress?.city?.toLowerCase().includes(q) ||
        order.shippingAddress?.area?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  const renderEasyPaisaReceiptBox = (order) => {
    if (!order || order.paymentMethod !== 'EasyPaisa') return null;

    const receiptImg = getReceiptImage(order);
    const receiptStatus =
      receiptReviews[order._id] ||
      order.paymentDetails?.receiptStatus ||
      (order.paymentStatus === 'Verified'
        ? 'Received'
        : order.paymentStatus === 'Failed'
        ? 'Wrong / Not Received'
        : 'Pending Verification');
    const confirmed = isEasyPaisaReceiptConfirmed(order);

    return (
      <div className="mt-3 p-4 rounded-2xl bg-[#161616] border border-[#FF7315]/30 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#FF8533]">
            <Receipt className="w-3.5 h-3.5" />
            <span>EasyPaisa TID Receipt Image</span>
          </span>

          <span
            className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${
              confirmed
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : receiptStatus === 'Wrong / Not Received'
                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
            }`}
          >
            {receiptStatus}
          </span>
        </div>

        {receiptImg ? (
          <div className="space-y-1.5">
            <a
              href={receiptImg}
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl overflow-hidden border border-white/10 bg-[#1F1F1F]"
            >
              <img
                src={receiptImg}
                alt={`EasyPaisa TID receipt for ${order.orderNumber}`}
                className="w-full max-h-64 object-contain mx-auto"
              />
            </a>
            <a
              href={receiptImg}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-[#FF8533] hover:underline font-semibold"
            >
              Open full-size TID image in new tab
            </a>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 font-semibold">
            No TID receipt image attached on this order.
          </div>
        )}

        <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={updatingId === order._id}
              onClick={() => handleReceiptVerification(order, 'Received')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer transition-colors disabled:opacity-50"
            >
              Receipt Received
            </button>
            <button
              type="button"
              disabled={updatingId === order._id}
              onClick={() => handleReceiptVerification(order, 'Wrong / Not Received')}
              className="px-3 py-1.5 rounded-lg bg-[#262626] hover:bg-rose-600 text-zinc-200 hover:text-white font-bold cursor-pointer transition-colors disabled:opacity-50"
            >
              Wrong / Not Received
            </button>
          </div>

          {!confirmed && (
            <span className="text-[11px] text-amber-300 font-medium">
              Confirm receipt before next status
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#181818] text-white flex font-sans">
      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="hidden lg:flex w-64 bg-[#121212] border-r border-white/5 flex-col justify-between p-5 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#FF7315] flex items-center justify-center text-white shadow-md">
              <ChefHat className="w-6 h-6" />
            </div>
            <div className="leading-tight">
              <span className="block font-extrabold text-base italic text-white">
                Mama&apos;s
              </span>
              <span className="block text-[11px] italic text-zinc-400">
                Frozen Kitchen
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#FF7315] text-white shadow-[0_6px_20px_rgba(255,115,21,0.3)]'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-zinc-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-20 px-6 sm:px-8 border-b border-white/5 flex items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search order #, name, phone, city or area..."
              className="w-full bg-[#222222] border border-white/5 rounded-xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#FF7315]/60"
            />
          </div>

          <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-300 shrink-0">
            <div className="w-8 h-8 rounded-full bg-[#FF7315]/20 text-[#FF7315] flex items-center justify-center font-bold text-xs">
              A
            </div>
            <span>Admin</span>
            <ChevronDown className="w-4 h-4 text-zinc-500" />
          </div>
        </header>

        {/* Body */}
        <main className="p-6 sm:p-8 space-y-6 max-w-[1400px] w-full mx-auto">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orders Management</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Track customer deliveries, inspect uploaded EasyPaisa TID receipt images before advancing status, and send WhatsApp order receipts.
            </p>
          </div>

          {receiptAlert && (
            <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs sm:text-sm flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{receiptAlert}</span>
              </div>
              <button
                type="button"
                onClick={() => setReceiptAlert('')}
                className="text-amber-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 4 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-[#202020] rounded-2xl p-5 border border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#FF7315] flex items-center justify-center text-white shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Total Orders</span>
                <span className="text-2xl font-extrabold">{stats.total}</span>
              </div>
            </div>

            <div className="bg-[#202020] rounded-2xl p-5 border border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-500 flex items-center justify-center text-white shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Pending Confirmation</span>
                <span className="text-2xl font-extrabold">{stats.pending}</span>
              </div>
            </div>

            <div className="bg-[#202020] rounded-2xl p-5 border border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-500 flex items-center justify-center text-white shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">In Kitchen / Transit</span>
                <span className="text-2xl font-extrabold">{stats.activeDelivery}</span>
              </div>
            </div>

            <div className="bg-[#202020] rounded-2xl p-5 border border-white/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-500 flex items-center justify-center text-white shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 block">Net Order Value</span>
                <span className="text-2xl font-extrabold">
                  Rs. {stats.revenue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {ORDER_STATUSES.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#FF7315] text-white'
                      : 'bg-[#202020] text-zinc-400 hover:text-white border border-white/5'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          {/* Orders Table */}
          <div className="bg-[#202020] rounded-2xl border border-white/5 overflow-hidden">
            {loading ? (
              <div className="py-16 text-center text-sm text-zinc-400">
                Loading customer orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-16 text-center text-sm text-zinc-400">
                No orders match your current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-[11px] uppercase tracking-wider text-zinc-400 bg-white/[0.02]">
                      <th className="py-4 px-5">Order ID</th>
                      <th className="py-4 px-5">Customer</th>
                      <th className="py-4 px-5">City &amp; Area</th>
                      <th className="py-4 px-5">Items</th>
                      <th className="py-4 px-5">Total</th>
                      <th className="py-4 px-5">Payment &amp; Receipt</th>
                      <th className="py-4 px-5">Order Status</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                    {filteredOrders.map((order) => {
                      const receiptImg = getReceiptImage(order);
                      const receiptConfirmed = isEasyPaisaReceiptConfirmed(order);

                      return (
                        <tr
                          key={order._id}
                          className="hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="py-4 px-5 font-extrabold text-[#FF7315] whitespace-nowrap">
                            {order.orderNumber}
                            <span className="block text-[11px] font-normal text-zinc-500">
                              {new Date(order.createdAt).toLocaleDateString('en-PK', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </td>

                          <td className="py-4 px-5">
                            <span className="font-bold block text-white">
                              {order.customer?.fullName}
                            </span>
                            <span className="text-xs text-zinc-400">
                              {order.customer?.whatsapp || order.customer?.phone}
                            </span>
                          </td>

                          <td className="py-4 px-5">
                            <span className="font-semibold block text-zinc-200">
                              {order.shippingAddress?.city}
                            </span>
                            <span className="text-xs text-zinc-400">
                              {order.shippingAddress?.area}
                            </span>
                          </td>

                          <td className="py-4 px-5 text-zinc-300">
                            {order.items?.reduce((sum, i) => sum + i.quantity, 0)} packs
                          </td>

                          <td className="py-4 px-5 font-extrabold whitespace-nowrap">
                            Rs. {order.pricing?.totalAmount?.toLocaleString()}
                          </td>

                          <td className="py-4 px-5 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              {order.paymentMethod === 'EasyPaisa' && receiptImg && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReceiptAlert('');
                                    setSelectedOrder(order);
                                  }}
                                  title="Click to inspect TID receipt image"
                                  className="w-10 h-10 rounded-lg overflow-hidden border border-white/15 bg-[#161616] shrink-0 cursor-pointer"
                                >
                                  <img
                                    src={receiptImg}
                                    alt="TID Receipt"
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              )}
                              <div>
                                <span className="text-xs font-bold text-zinc-300 block">
                                  {order.paymentMethod}
                                </span>
                                <span
                                  className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    PAYMENT_BADGE_STYLES[order.paymentStatus] || ''
                                  }`}
                                >
                                  {order.paymentMethod === 'EasyPaisa'
                                    ? receiptConfirmed
                                      ? 'Receipt Received'
                                      : order.paymentStatus || 'Pending'
                                    : order.paymentStatus}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-5 whitespace-nowrap">
                            <select
                              disabled={updatingId === order._id}
                              value={order.orderStatus}
                              onChange={(e) =>
                                handleStatusUpdate(order._id, 'orderStatus', e.target.value)
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#181818] cursor-pointer focus:outline-none ${
                                STATUS_BADGE_STYLES[order.orderStatus] || 'border-white/10'
                              }`}
                            >
                              {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                                <option key={st} value={st} className="bg-[#181818] text-white">
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSendWhatsApp(order)}
                                title="Send order receipt on WhatsApp"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </button>

                              <button
                                onClick={() => {
                                  setReceiptAlert('');
                                  setSelectedOrder(order);
                                }}
                                aria-label="Inspect order"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-[#FF7315] text-zinc-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ================= ORDER DETAILS MODAL ================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-2xl max-h-[90vh] bg-[#1E1E1E] border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#FF7315] uppercase tracking-wider">
                  Order Details
                </span>
                <h2 className="text-xl font-black mt-0.5">
                  {selectedOrder.orderNumber}
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSendWhatsApp(selectedOrder)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-md transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send WhatsApp Receipt</span>
                </button>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-zinc-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-sm">
              {receiptAlert && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-200 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{receiptAlert}</span>
                </div>
              )}

              {/* Customer & Address Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#161616] p-4 rounded-2xl border border-white/5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Customer Info
                  </span>
                  <p className="font-bold text-base">{selectedOrder.customer?.fullName}</p>
                  <p className="text-zinc-300 flex items-center gap-2 text-xs">
                    <Phone className="w-3.5 h-3.5 text-[#FF7315]" />
                    <span>Call: {selectedOrder.customer?.phone}</span>
                  </p>
                  {selectedOrder.customer?.whatsapp && (
                    <p className="text-emerald-400 flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>WhatsApp: {selectedOrder.customer?.whatsapp}</span>
                    </p>
                  )}
                </div>

                <div className="bg-[#161616] p-4 rounded-2xl border border-white/5 space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Delivery Location
                  </span>
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#FF7315] shrink-0" />
                    <span>
                      {selectedOrder.shippingAddress?.area},{' '}
                      {selectedOrder.shippingAddress?.city}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-300">
                    {selectedOrder.shippingAddress?.streetAddress}
                  </p>
                  {selectedOrder.shippingAddress?.nearestLandmark && (
                    <p className="text-xs text-amber-400/90 font-medium">
                      Landmark: {selectedOrder.shippingAddress.nearestLandmark}
                    </p>
                  )}
                </div>
              </div>

              {/* EasyPaisa TID Receipt Image Verification Box */}
              {renderEasyPaisaReceiptBox(selectedOrder)}

              {/* Order Notes */}
              {selectedOrder.orderNotes && (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-200">
                  <FileText className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Customer Note:</span>
                    <span>{selectedOrder.orderNotes}</span>
                  </div>
                </div>
              )}

              {/* Ordered Items */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                  Items Ordered ({selectedOrder.items?.length})
                </h3>
                <div className="space-y-2.5">
                  {selectedOrder.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-[#161616] p-3 rounded-2xl border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-12 h-12 rounded-xl object-cover bg-zinc-800"
                          />
                        )}
                        <div>
                          <p className="font-bold text-white">{item.title}</p>
                          <p className="text-xs text-zinc-400">
                            {item.quantity} × Rs. {item.price}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-white">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Verification & Status Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                    Payment Status ({selectedOrder.paymentMethod})
                  </label>
                  <select
                    value={selectedOrder.paymentStatus}
                    onChange={(e) =>
                      handleStatusUpdate(
                        selectedOrder._id,
                        'paymentStatus',
                        e.target.value
                      )
                    }
                    className="w-full bg-[#161616] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#FF7315]"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                    Fulfillment Status
                  </label>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) =>
                      handleStatusUpdate(
                        selectedOrder._id,
                        'orderStatus',
                        e.target.value
                      )
                    }
                    className="w-full bg-[#161616] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-[#FF7315]"
                  >
                    {ORDER_STATUSES.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Footer Totals */}
            <div className="px-6 py-4 bg-[#161616] border-t border-white/10 flex items-center justify-between text-sm">
              <div className="text-zinc-400">
                Subtotal: <strong className="text-white">Rs. {selectedOrder.pricing?.subtotal}</strong> • Delivery:{' '}
                <strong className="text-white">
                  {selectedOrder.pricing?.deliveryFee === 0
                    ? 'Bykea / inDrive'
                    : `Rs. ${selectedOrder.pricing?.deliveryFee}`}
                </strong>
              </div>
              <div className="text-lg font-black text-[#FF7315]">
                Total: Rs. {selectedOrder.pricing?.totalAmount?.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}