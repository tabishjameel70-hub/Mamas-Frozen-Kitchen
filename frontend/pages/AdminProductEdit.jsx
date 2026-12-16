import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Settings,
  LogOut,
  ChefHat,
  ArrowLeft,
  Save,
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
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

export default function AdminProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'Samosas',
    piecesPerPack: '',
    weightGrams: '',
    isAvailable: true,
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/products/${id}`);
        const prod = data.product || data.data || data;

        if (!prod || !prod._id) {
          setErrorMsg('Product not found.');
          return;
        }

        setFormData({
          title: prod.title || '',
          description: prod.description || '',
          price: prod.price ?? '',
          category: prod.category || 'Samosas',
          piecesPerPack: prod.packInfo?.piecesPerPack ?? '',
          weightGrams: prod.packInfo?.weightGrams ?? '',
          isAvailable: typeof prod.isAvailable === 'boolean' ? prod.isAvailable : true,
        });
        setExistingImages(prod.productImages || []);
      } catch (err) {
        setErrorMsg(err.response?.data?.message || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, API_URL]);

  useEffect(() => {
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [newPreviews]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login', { replace: true });
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;

    if (existingImages.length + newFiles.length + selected.length > 4) {
      setErrorMsg('Maximum 4 images allowed per product.');
      e.target.value = '';
      return;
    }

    setErrorMsg('');
    setNewFiles((prev) => [...prev, ...selected]);
    setNewPreviews((prev) => [
      ...prev,
      ...selected.map((file) => URL.createObjectURL(file)),
    ]);
    e.target.value = '';
  };

  const removeExistingImage = (imgUrl) => {
    setExistingImages((prev) => prev.filter((url) => url !== imgUrl));
  };

  const removeNewFile = (idx) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (existingImages.length === 0 && newFiles.length === 0) {
      setErrorMsg('Please keep or upload at least 1 product image.');
      return;
    }

    setSaving(true);
    try {
      let uploadedNewUrls = [];
      if (newFiles.length > 0) {
        uploadedNewUrls = await uploadFilesToCloudinary(newFiles);
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        price: Number(formData.price),
        isAvailable: formData.isAvailable,
        packInfo: {
          piecesPerPack: Number(formData.piecesPerPack || 0),
          weightGrams: Number(formData.weightGrams || 0),
        },
        productImages: [...existingImages, ...uploadedNewUrls],
      };

      const { data } = await axios.put(
        `${API_URL}/api/admin/products/${id}`,
        payload,
        getAuthConfig()
      );

      if (data.success) {
        setSuccessMsg('Product updated successfully!');
        setTimeout(() => navigate('/admin/products'), 800);
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || err.message || 'Failed to update product.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex font-sans selection:bg-[#FF7315] selection:text-white">
      {/* Left Sidebar */}
      <aside className="w-64 bg-[#181818] border-r border-[#262626] flex-col justify-between p-5 shrink-0 hidden md:flex">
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 px-6 sm:px-8 border-b border-[#242424] flex items-center justify-between bg-[#161616]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#222222] hover:bg-[#2C2C2C] text-sm font-semibold text-neutral-200 border border-[#303030] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Products</span>
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Edit Product
            </h1>
          </div>
        </header>

        <main className="p-6 sm:p-8 max-w-4xl w-full mx-auto">
          {loading ? (
            <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-16 flex flex-col items-center justify-center text-neutral-400 gap-3">
              <Loader2 className="w-8 h-8 text-[#FF7315] animate-spin" />
              <p className="text-sm font-semibold">Loading product details...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-semibold">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Basic Information */}
              <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
                <h2 className="text-base font-bold text-white border-b border-[#2A2A2A] pb-3">
                  Basic Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Product Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Pricing & Pack Details */}
              <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
                <h2 className="text-base font-bold text-white border-b border-[#2A2A2A] pb-3">
                  Pricing &amp; Pack Details
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Price (Rs.) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({ ...formData, price: e.target.value })
                      }
                      className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Pieces Per Pack
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.piecesPerPack}
                      onChange={(e) =>
                        setFormData({ ...formData, piecesPerPack: e.target.value })
                      }
                      className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
                      Weight (Grams)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.weightGrams}
                      onChange={(e) =>
                        setFormData({ ...formData, weightGrams: e.target.value })
                      }
                      className="w-full bg-[#141414] border border-[#2E2E2E] focus:border-[#FF7315] rounded-xl px-4 py-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      isAvailable: !prev.isAvailable,
                    }))
                  }
                  className="flex items-center justify-between p-4 rounded-2xl bg-[#141414] border border-[#2E2E2E] cursor-pointer"
                >
                  <div>
                    <span className="block text-sm font-bold text-white">
                      Available for Order
                    </span>
                    <span className="block text-xs text-neutral-400 mt-0.5">
                      Show this item on the customer menu
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.isAvailable}
                    className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 cursor-pointer ${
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

              {/* Product Images */}
              <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 space-y-5">
                <h2 className="text-base font-bold text-white border-b border-[#2A2A2A] pb-3">
                  Product Images (Max 4)
                </h2>

                {(existingImages.length > 0 || newPreviews.length > 0) && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {existingImages.map((url, idx) => {
                      const src = typeof url === 'string' ? url : url?.url;
                      return (
                        <div
                          key={`existing-${idx}`}
                          className="relative rounded-xl overflow-hidden border border-[#303030] h-32 bg-[#141414]"
                        >
                          <img
                            src={src}
                            alt={`Product ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingImage(url)}
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}

                    {newPreviews.map((url, idx) => (
                      <div
                        key={`new-${idx}`}
                        className="relative rounded-xl overflow-hidden border border-[#FF7315]/60 h-32 bg-[#141414]"
                      >
                        <img
                          src={url}
                          alt={`New ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded bg-[#FF7315] text-[10px] font-bold text-white">
                          New
                        </span>
                        <button
                          type="button"
                          onClick={() => removeNewFile(idx)}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#323232] hover:border-[#FF7315] rounded-2xl p-6 cursor-pointer transition-colors bg-[#171717]">
                  <UploadCloud className="w-8 h-8 text-[#FF7315] mb-2" />
                  <span className="text-sm font-bold text-neutral-200">
                    Click to upload additional images
                  </span>
                  <span className="text-xs text-neutral-500 mt-1">
                    PNG, JPG, or WebP
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/admin/products')}
                  className="px-6 py-3 rounded-xl bg-[#242424] hover:bg-[#2F2F2F] text-sm font-bold text-neutral-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#FF7315] hover:bg-[#E86207] disabled:opacity-60 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(255,115,21,0.35)] transition-all cursor-pointer"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}