import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import samosaImg from '../src/assets/samosa.jpeg';

const MARQUEE_ITEMS = [
  'MAMA’S FROZEN KITCHEN',
  'READY TO FRY',
  'HOMEMADE IN KARACHI',
  'CRISPY SAMOSAS & ROLLS',
  'SHAAMI & SEEKH KEBABS',
];

const SECONDARY_IMG =
  'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=700&q=85';

export default function Preloader({ isReady = true, onComplete }) {
  const containerRef = useRef(null);
  const marqueeTweenRef = useRef(null);
  const exitPlayedRef = useRef(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set('.preloader-word-inner', {
        yPercent: 115,
        rotateX: 28,
        transformOrigin: '50% 100%',
      });

      gsap.set('.preloader-hero-card', {
        opacity: 0,
        scale: 0.84,
        y: 44,
        rotate: -7,
        rotateY: -12,
        transformPerspective: 1000,
      });

      gsap.set('.preloader-secondary-card', {
        opacity: 0,
        scale: 0.86,
        y: 52,
        rotate: 8,
        rotateY: 12,
        transformPerspective: 1000,
      });

      gsap.set('.preloader-marquee-wrap', {
        opacity: 0,
        yPercent: 35,
      });

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      // 1. Oversized 3D masked typography entrance
      tl.to('.preloader-word-inner', {
        yPercent: 0,
        rotateX: 0,
        duration: 0.95,
        stagger: 0.09,
      })
        // 2. Floating product imagery entering with depth
        .to(
          '.preloader-hero-card',
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotate: -3,
            rotateY: 0,
            duration: 0.9,
            ease: 'expo.out',
          },
          '-=0.62'
        )
        .to(
          '.preloader-secondary-card',
          {
            opacity: 1,
            scale: 1,
            y: 0,
            rotate: 5,
            rotateY: 0,
            duration: 0.9,
            ease: 'expo.out',
          },
          '-=0.72'
        )
        // 3. Bold orange horizontal marquee reveal
        .to(
          '.preloader-marquee-wrap',
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.65,
            ease: 'power3.out',
          },
          '-=0.55'
        );

      // Continuous horizontal ticker loop
      marqueeTweenRef.current = gsap.to('.preloader-marquee-track', {
        xPercent: -50,
        repeat: -1,
        duration: 14,
        ease: 'none',
      });

      // Subtle continuous depth drift while holding final frame
      gsap.to('.preloader-hero-card', {
        y: -8,
        rotate: -1.5,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.9,
      });

      gsap.to('.preloader-secondary-card', {
        y: 8,
        rotate: 3,
        duration: 2.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1.0,
      });
    }, containerRef);

    return () => {
      marqueeTweenRef.current?.kill();
      ctx.revert();
    };
  }, [onComplete]);

  // Trigger smooth exit only after minimum staging + actual app/image readiness
  useEffect(() => {
    if (!visible || !isReady || exitPlayedRef.current) return;

    let cancelled = false;
    const minDisplayTimer = setTimeout(() => {
      if (cancelled || exitPlayedRef.current) return;
      exitPlayedRef.current = true;

      const ctx = gsap.context(() => {
        const exitTl = gsap.timeline({
          onComplete: () => {
            marqueeTweenRef.current?.kill();
            setVisible(false);
            onComplete?.();
          },
        });

        exitTl
          .to('.preloader-layer-fg', {
            y: -36,
            opacity: 0,
            duration: 0.45,
            ease: 'power3.inOut',
          })
          .to(
            containerRef.current,
            {
              clipPath: 'inset(0% 0% 100% 0%)',
              duration: 0.72,
              ease: 'expo.inOut',
            },
            '-=0.2'
          );
      }, containerRef);

      return () => ctx.revert();
    }, 1150);

    return () => {
      cancelled = true;
      clearTimeout(minDisplayTimer);
    };
  }, [isReady, visible, onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#FFF3E6] text-[#3B1E0E] select-none pointer-events-auto"
    >
      {/* Subtle editorial radial warmth */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 115, 21, 0.14), transparent 65%)',
        }}
      />

      {/* Center Editorial Composition */}
      <div className="preloader-layer-fg relative z-10 h-full w-full max-w-[1320px] mx-auto px-4 sm:px-8 flex flex-col justify-between py-7 sm:py-10">
        {/* Top Micro-Label */}
        <div className="flex items-center justify-between text-[11px] sm:text-xs font-black uppercase tracking-[0.2em] text-[#7A543B]">
          <span>Mama&apos;s Frozen Kitchen</span>
          <span className="text-[#FF7315]">Est. Karachi</span>
        </div>

        {/* Overlapping 3D Typography + Floating Visuals */}
        <div className="relative my-auto flex items-center justify-center min-h-[340px] sm:min-h-[440px]">
          {/* Oversized Masked Display Typography */}
          <div className="relative z-10 text-center leading-[0.88] tracking-tighter font-black uppercase">
            <div className="overflow-hidden" style={{ perspective: '1000px' }}>
              <div className="preloader-word-inner text-[52px] sm:text-[96px] lg:text-[132px] text-[#3B1E0E]">
                MAMA&apos;S
              </div>
            </div>
            <div className="overflow-hidden" style={{ perspective: '1000px' }}>
              <div className="preloader-word-inner text-[44px] sm:text-[84px] lg:text-[116px] italic text-[#FF7315]">
                FROZEN
              </div>
            </div>
            <div className="overflow-hidden" style={{ perspective: '1000px' }}>
              <div className="preloader-word-inner text-[48px] sm:text-[92px] lg:text-[124px] text-[#3B1E0E]">
                KITCHEN
              </div>
            </div>
          </div>

          {/* Floating Foreground Product Visual (Left / Center-Left) */}
          <div className="preloader-hero-card pointer-events-none absolute z-20 -left-2 sm:left-8 lg:left-16 top-4 sm:top-6 w-28 h-28 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-[26px] sm:rounded-[34px] overflow-hidden shadow-[0_26px_55px_rgba(59,30,14,0.28)] ring-4 ring-white/80 bg-[#FBEAD8]">
            <img
              src={samosaImg}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Floating Secondary Product Visual (Right / Lower-Right) */}
          <div className="preloader-secondary-card pointer-events-none absolute z-20 -right-2 sm:right-8 lg:right-16 bottom-4 sm:bottom-6 w-28 h-28 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-full overflow-hidden shadow-[0_26px_55px_rgba(59,30,14,0.28)] ring-4 ring-white/80 bg-[#FBEAD8]">
            <img
              src={SECONDARY_IMG}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Spacer for Marquee */}
        <div className="h-10 sm:h-12" />
      </div>

      {/* Bold Orange Horizontal Scrolling Marquee */}
      <div className="preloader-marquee-wrap preloader-layer-fg pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-8 z-30 -rotate-2 bg-[#FF7315] text-white border-y-2 border-[#3B1E0E] py-2.5 sm:py-3 shadow-[0_14px_34px_rgba(255,115,21,0.35)] overflow-hidden">
        <div className="preloader-marquee-track flex w-max whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {MARQUEE_ITEMS.map((label) => (
                <span
                  key={`${dup}-${label}`}
                  className="mx-5 sm:mx-8 text-xs sm:text-base font-black uppercase italic tracking-wider flex items-center gap-5 sm:gap-8"
                >
                  <span>{label}</span>
                  <span className="w-2 h-2 rounded-full bg-[#FFF3E6]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}