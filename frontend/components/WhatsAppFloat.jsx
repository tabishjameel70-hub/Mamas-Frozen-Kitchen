import React from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppFloat() {
  const { pathname } = useLocation();

  // Hide on admin dashboard routes
  if (pathname.startsWith('/admin')) return null;

  const phoneNumber = '923332545401'; // 0333-2545401 in international format
  const defaultMessage = encodeURIComponent(
    "Assalam-o-Alaikum Mama's Frozen Kitchen! I want to place an order / ask about your menu."
  );

  return (
    <a
      href={`https://wa.me/${phoneNumber}?text=${defaultMessage}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-6 right-6 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white pl-4 pr-5 py-3.5 rounded-full shadow-[0_12px_28px_rgba(37,211,102,0.4)] hover:shadow-[0_16px_34px_rgba(37,211,102,0.55)] hover:scale-105 active:scale-95 transition-all duration-300"
    >
      {/* Subtle pulse ring */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping pointer-events-none" />

      <MessageCircle className="w-6 h-6 fill-white text-[#25D366] shrink-0 relative z-10" />
      <span className="text-sm font-extrabold tracking-tight relative z-10 hidden sm:inline">
        Order on WhatsApp
      </span>
    </a>
  );
}