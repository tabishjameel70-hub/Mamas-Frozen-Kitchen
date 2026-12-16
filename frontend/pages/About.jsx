import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Heart,
  ShieldCheck,
  Flame,
  Snowflake,
  ChefHat,
  ArrowRight,
  Clock,
  Award,
  Users,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';

const JOURNEY_MILESTONES = [
  {
    year: '2022',
    badge: 'The Humble Beginning',
    title: 'Started With One Folding Table & 12 Samosas',
    description:
      'In Ramzan 2022, Mama started rolling Chicken Tikka Samosas and Shaami Kababs in her home kitchen in Karachi for close neighbors and family friends. Word spread fast after the very first batch sold out in two hours.',
    highlight: '50 packs sold in the first month',
  },
  {
    year: '2023',
    badge: 'Growing By Word of Mouth',
    title: 'Expanding the Menu & Freezer Capacity',
    description:
      'Repeat WhatsApp orders pushed us to introduce Chinese Rolls, Cheese Balls, and Chicken Aloo Cutlets. We invested in dedicated deep freezers and food-grade sealed pouches so every snack stayed crisp without preservatives.',
    highlight: '12+ homemade recipes perfected',
  },
  {
    year: '2024',
    badge: 'Trusted For Events & Tea-Time',
    title: 'Becoming a Household Tea-Time Staple',
    description:
      'From sudden guests to school lunchboxes and Hi-Tea platters, families across Karachi began keeping Mama’s packs stocked year-round. Every spice blend remained 100% freshly ground in-house.',
    highlight: '1,500+ happy family orders delivered',
  },
  {
    year: '2026',
    badge: 'Digital Storefront Launch',
    title: 'Mama’s Frozen Kitchen Goes Online',
    description:
      'Today, you can browse our full homemade menu online, customize your snack box in seconds, and get doorstep delivery via Bykea or inDrive—still handmade in small daily batches with the exact same love.',
    highlight: '18 signature snacks • Same-day dispatch',
  },
];

const CORE_PROMISES = [
  {
    icon: ShieldCheck,
    title: '100% Preservative-Free',
    description:
      'Zero artificial colors, zero MSG, and zero chemical binders. Flash-frozen fresh right after folding to lock in real homemade taste.',
    accent: 'bg-[#FF7315]',
  },
  {
    icon: ChefHat,
    title: 'Small-Batch Handcrafted',
    description:
      'Every samosa, wonton, and seekh kabab is hand-rolled and seasoned using Mama’s own roasted masala recipes—never mass-produced by machines.',
    accent: 'bg-[#4E2712]',
  },
  {
    icon: Snowflake,
    title: 'Strict Cold-Chain Hygiene',
    description:
      'Prepared in a sanitized kitchen with fresh halal chicken and beef, packed in airtight zip-lock bags ready for your freezer.',
    accent: 'bg-[#D94E1F]',
  },
  {
    icon: Flame,
    title: 'Freezer to Plate in 6 Mins',
    description:
      'No thawing needed. Drop straight into hot oil or your air fryer for golden, crunchy, restaurant-grade snacks anytime.',
    accent: 'bg-[#E5851E]',
  },
];

const KITCHEN_STATS = [
  { label: 'Started In', value: '2022', icon: Clock },
  { label: 'Homemade Varieties', value: '10+', icon: Award },
  { label: 'Happy Families', value: '100+', icon: Users },
  { label: 'Preservatives Used', value: '0%', icon: ShieldCheck },
];
export default function About() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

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

  const whatsappUrl = `https://wa.me/923332545401?text=${encodeURIComponent(
    "Assalam-o-Alaikum Mama's Frozen Kitchen! I read your story and would love to order."
  )}`;

  return (
    <div className="min-h-screen bg-[#FFF3E6] text-[#3B1E0E] font-sans selection:bg-[#FF7315] selection:text-white pb-24">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 space-y-16">
        {/* ================= 1. HERO STORY BANNER ================= */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[36px] bg-white border border-[#F5E3D3] p-7 sm:p-12 shadow-[0_18px_48px_rgba(120,60,20,0.07)] overflow-hidden"
        >
          {/* Ambient Glow Orbs */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#FF7315]/12 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#FFB03A]/15 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF3E6] border border-[#F2DFCE] text-xs font-extrabold uppercase tracking-wider text-[#FF7315]">
                <Sparkles className="w-3.5 h-3.5" />
                Our Story • Est. 2022
              </span>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.12] text-[#3B1E0E]">
                Born in a Home Kitchen, Made With{' '}
                <span className="text-[#FF7315] italic">Mama&apos;s Love.</span>
              </h1>

              <p className="text-base sm:text-lg font-medium text-[#6E4932] leading-relaxed">
                What started in <strong>2022</strong> with a single rolling pin, fresh
                spices, and a passion for real homemade food has grown into a trusted
                frozen kitchen for thousands of families. We believe frozen snacks should
                never taste factory-made—they should taste like someone in your own home
                prepared them just for you.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FF8424] to-[#FF6B08] hover:from-[#FF7315] hover:to-[#E85D00] text-white font-extrabold text-sm shadow-[0_10px_24px_rgba(255,115,21,0.35)] transition-all cursor-pointer group"
                >
                  <span>Explore Our Menu</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FFF8F1] hover:bg-[#FFF0E0] text-[#3B1E0E] font-extrabold text-sm border border-[#F2D7C0] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Chat With Us</span>
                </a>
              </div>
            </div>

            {/* Right Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-[28px] bg-gradient-to-br from-[#FF7315] to-[#D94E1F] p-6 sm:p-7 text-white shadow-[0_20px_40px_rgba(255,115,21,0.28)]">
                <div className="rounded-2xl overflow-hidden h-56 sm:h-64 mb-5 border-2 border-white/25 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85"
                    alt="Homemade Crispy Samosas"
                    className="w-full h-full object-cover"
                  />
                </div>

                <blockquote className="text-sm sm:text-base font-bold italic leading-relaxed text-white/95">
                  &ldquo;If I wouldn&apos;t serve a snack to my own children at the dinner
                  table, it never leaves our kitchen.&rdquo;
                </blockquote>
                <div className="mt-3 flex items-center justify-between text-xs font-extrabold text-white/85">
                  <span>— Mama, Founder</span>
                  <span className="px-3 py-1 rounded-full bg-white/20">
                    Karachi, Pakistan
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ================= 2. 4 QUICK STATS BAR ================= */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {KITCHEN_STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="bg-white rounded-[26px] p-5 sm:p-6 border border-[#F5E3D3] shadow-[0_10px_28px_rgba(120,60,20,0.05)] flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FFF3E6] text-[#FF7315] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <span className="block text-2xl sm:text-3xl font-black text-[#3B1E0E]">
                    {stat.value}
                  </span>
                  <span className="block text-xs font-bold text-[#7A543B] mt-0.5">
                    {stat.label}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* ================= 3. MAMA'S JOURNEY TIMELINE (2022 - 2026) ================= */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF7315] mb-1.5">
              <Heart className="w-3.5 h-3.5 fill-[#FF7315]" />
              How It All Happened
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#3B1E0E]">
              Our Journey Since <span className="text-[#FF7315] italic">2022</span>
            </h2>
            <p className="text-sm sm:text-base font-medium text-[#6E4932] mt-2">
              Four years of early mornings, freshly ground masalas, and thousands of
              crispy tea-times.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {JOURNEY_MILESTONES.map((item, idx) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="bg-white rounded-[30px] p-7 border border-[#F5E3D3] shadow-[0_12px_32px_rgba(120,60,20,0.06)] flex flex-col justify-between hover:border-[#FF7315]/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="px-4 py-1.5 rounded-full bg-[#FF7315] text-white font-black text-sm shadow-xs">
                      {item.year}
                    </span>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#7A543B] bg-[#FFF3E6] px-3 py-1 rounded-full">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-[#3B1E0E] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm font-medium text-[#6E4932] leading-relaxed mt-2.5">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-dashed border-[#EBD5C3] flex items-center gap-2 text-xs font-extrabold text-[#FF7315]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{item.highlight}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ================= 4. WHY FAMILIES TRUST OUR KITCHEN ================= */}
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF7315]">
                The Homemade Standard
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#3B1E0E] mt-1">
                Why Every Bite Tastes{' '}
                <span className="text-[#FF7315] italic">Different</span>
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#7A543B] max-w-md">
              Everything is homemade—from our samosa patti to our marinated malai boti and
              seekh kabab fillings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_PROMISES.map((promise, idx) => {
              const Icon = promise.icon;
              return (
                <motion.div
                  key={promise.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.07 }}
                  className="bg-white rounded-[28px] p-6 border border-[#F5E3D3] shadow-[0_10px_28px_rgba(120,60,20,0.05)] space-y-4"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl ${promise.accent} text-white flex items-center justify-center shadow-md`}
                  >
                    <Icon className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <h3 className="text-lg font-black text-[#3B1E0E]">{promise.title}</h3>
                  <p className="text-sm font-medium text-[#6E4932] leading-relaxed">
                    {promise.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ================= 5. BOTTOM CALL TO ACTION ================= */}
        <section className="rounded-[34px] bg-[#3B1E0E] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_20px_48px_rgba(59,30,14,0.22)]">
          <div className="space-y-2 text-center md:text-left">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 text-[#FFB03A] text-xs font-extrabold uppercase tracking-wider">
              Ready When You Are
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
              Stock Your Freezer With Homemade Goodness
            </h2>
            <p className="text-sm text-white/80 max-w-xl">
              Order online in seconds or call/WhatsApp us at{' '}
              <strong className="text-white">0333-2545401</strong> /{' '}
              <strong className="text-white">0312-1047442</strong> for fresh packs
              delivered straight to your door.
            </p>
          </div>

          <button
            onClick={() => navigate('/')}
            className="px-7 py-4 rounded-full bg-[#FF7315] hover:bg-[#FF8424] text-white font-black text-sm sm:text-base shadow-lg transition-all cursor-pointer shrink-0 flex items-center gap-2"
          >
            <span>Order Your Snack Box</span>
            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </section>
      </div>
    </div>
  );
}