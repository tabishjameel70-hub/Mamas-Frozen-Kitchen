import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  ChefHat,
  User,
  Mail,
  KeyRound,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSettings() {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('SUPERADMIN');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/api/admin-page`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });

        const rawData = response.data?.data || response.data;
        const admin = Array.isArray(rawData) ? rawData[0] : rawData;

        if (admin?.name) setAdminName(admin.name);
        if (admin?.email) setEmail(admin.email);
        if (admin?.role) setRole(admin.role.toUpperCase());
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(err.response?.data?.message || 'Admin data not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [API_URL, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col md:flex-row font-sans selection:bg-[#FF7315] selection:text-white">
      {/* Mobile Top Bar (< 768px) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#262626] bg-[#181818] px-4 py-3.5 md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white">
            <ChefHat className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="leading-tight">
            <span className="block font-extrabold text-base text-white italic">
              Mama&apos;s
            </span>
            <span className="block text-[10px] font-semibold text-neutral-400 italic">
              Frozen Kitchen
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2E2E2E] bg-[#222222] text-neutral-200 hover:text-white cursor-pointer"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#181818] border-r border-[#262626] flex flex-col justify-between p-5 shrink-0 transition-transform duration-200 ease-in-out md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-2 mb-8">
            <div className="flex items-center gap-3">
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

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white md:hidden cursor-pointer"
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 px-6 sm:px-8 border-b border-[#242424] flex items-center justify-between bg-[#161616]">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              Admin Profile
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              View administrator details and manage account security.
            </p>
          </div>

          <div className="flex items-center gap-2.5 bg-[#1E1E1E] border border-[#2C2C2C] px-3.5 py-1.5 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-[#FF7315]" />
            <span className="text-xs font-bold text-neutral-200 tracking-wider">
              {role}
            </span>
          </div>
        </header>

        <section className="p-6 sm:p-8 flex-1">
          <div className="max-w-lg bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 sm:p-7 shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
            <div className="mb-6">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FF7315]">
                Credentials
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                Account Details
              </h2>
              <p className="mt-1 text-xs text-neutral-400">
                Administrator profile information.
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="py-10 flex items-center justify-center gap-2.5 text-neutral-400 text-xs font-semibold">
                <Loader2 className="w-5 h-5 text-[#FF7315] animate-spin" />
                <span>Loading credentials...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="adminName"
                    className="mb-1.5 block text-xs font-bold text-neutral-300"
                  >
                    Admin Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="adminName"
                      name="adminName"
                      value={adminName}
                      readOnly
                      type="text"
                      className="w-full rounded-xl border border-[#2D2D2D] bg-[#141414] pl-10 pr-4 py-3 text-sm font-semibold text-white outline-none cursor-default"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-bold text-neutral-300"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="email"
                      name="email"
                      value={email}
                      readOnly
                      type="email"
                      className="w-full rounded-xl border border-[#2D2D2D] bg-[#141414] pl-10 pr-4 py-3 text-sm font-semibold text-white outline-none cursor-default"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <NavLink
                    to="/admin/changepassword"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF8424] to-[#FF6A08] hover:from-[#FF7315] hover:to-[#E55B00] py-3 text-sm font-bold text-white shadow-[0_8px_22px_rgba(255,115,21,0.32)] transition-all"
                  >
                    <KeyRound className="w-4 h-4 stroke-[2.3]" />
                    <span>Change Password</span>
                  </NavLink>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}