import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChefHat,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Truck,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const whatsappUrl = `https://wa.me/923178593854?text=${encodeURIComponent(
    "Assalam-o-Alaikum Mama's Frozen Kitchen! I would like to place an order."
  )}`;

  return (
    <footer className="bg-[#3B1E0E] text-white mt-20 rounded-t-[40px] border-t border-[#522B15] relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FF7315]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#FFB03A]/10 blur-3xl" />

      <div className="max-w-[1200px] mx-auto px-6 pt-14 pb-8 relative z-10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Column 1: Brand & Story */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FFB03A] to-[#FF7315] flex items-center justify-center text-white shadow-[0_6px_18px_rgba(255,115,21,0.4)] group-hover:scale-105 transition-transform">
                <ChefHat className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="leading-tight">
                <span className="block font-extrabold text-xl tracking-tight text-white italic">
                  Mama&apos;s
                </span>
                <span className="block font-bold text-xs text-[#FFB03A] -mt-0.5 italic">
                  Frozen Kitchen
                </span>
              </div>
            </Link>

            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              100% homemade, preservative-free frozen snacks prepared in small
              daily batches in Sindh, Karachi. Straight from your freezer to the
              pan in 6 minutes.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-xs font-bold text-[#FFB03A]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Handmade With Love Since 2022</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FFB03A]">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm font-semibold text-white/80">
              <li>
                <Link to="/" className="hover:text-[#FF7315] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#FF7315] transition-colors">
                  Our Story (About)
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#FF7315] transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#25D366] transition-colors"
                >
                  <span>Order on WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Popular Categories */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FFB03A]">
              Kitchen Specialties
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-white/75">
              <li>Chicken Samosas</li>
              <li>Chinese Rolls</li>
              <li>Shaami Kababs</li>
              <li>Seekh Kababs</li>
              <li>Cheese Balls</li>
              <li>Chicken Nuggets</li>
              <li>Crispy Wontons</li>
              <li>Aloo Cutlets</li>
            </ul>
          </div>

          {/* Column 4: Contact & Delivery */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FFB03A]">
              Order &amp; Delivery
            </h3>

            <div className="space-y-3 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <a
                  href="tel:03178593854"
                  className="font-semibold hover:text-white transition-colors"
                >
                  0317-8593854
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <a
                  href="mailto:shazmashazma845@gmail.com"
                  className="font-semibold hover:text-white transition-colors break-all"
                >
                  shazmashazma845@gmail.com
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <span>Sindh, Karachi (Citywide Dispatch)</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <span>Delivered via Bykea &amp; inDrive (COD available)</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#FF7315] shrink-0 mt-0.5" />
                <span>Daily: 11:00 AM – 10:00 PM</span>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-extrabold shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>
            &copy; {currentYear} Mama&apos;s Frozen Kitchen. All rights reserved.
          </p>
          <p className="font-semibold text-white/75">
            Freshly Frozen &bull; Zero Preservatives &bull; 100% Halal
          </p>
        </div>
      </div>
    </footer>
  );
}