import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ChefHat,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/admin/login`,
        formData,
        { withCredentials: true }
      );

      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }

      navigate('/admin');
    } catch (error) {
         setErrorMsg(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center p-4 font-sans selection:bg-[#FF7315] selection:text-white relative overflow-hidden">
      {/* Subtle Ambient Background Glow */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#FF7315]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#FFB03A]/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white shadow-[0_10px_28px_rgba(255,115,21,0.35)] mb-4">
            <ChefHat className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white italic">
            Mama&apos;s Frozen Kitchen
          </h1>
          <p className="text-xs font-medium text-neutral-400 mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FF7315]" />
            <span>Admin Portal Authentication</span>
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-3xl p-7 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMsg && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

       

            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-bold text-neutral-300 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@mamasfrozenkitchen.com"
                  className="w-full bg-[#242424] text-sm text-white placeholder-neutral-500 pl-11 pr-4 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-bold text-neutral-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••••"
                  className="w-full bg-[#242424] text-sm text-white placeholder-neutral-500 pl-11 pr-11 py-3 rounded-xl border border-[#323232] focus:outline-none focus:border-[#FF7315] focus:ring-2 focus:ring-[#FF7315]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF8424] to-[#FF6A08] hover:from-[#FF7315] hover:to-[#E55B00] disabled:opacity-60 text-white font-bold text-sm py-3.5 rounded-xl shadow-[0_8px_24px_rgba(255,115,21,0.35)] hover:shadow-[0_12px_28px_rgba(255,115,21,0.5)] transition-all active:scale-[0.99] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}