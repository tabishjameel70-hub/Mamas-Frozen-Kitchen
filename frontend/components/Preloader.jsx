import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MARQUEE_ITEMS = [
  "MAMA'S FOOD KITCHEN",
  'READY TO FRY',
  'HOMEMADE IN KARACHI',
  'CRISPY SAMOSAS & ROLLS',
  'SHAAMI & SEEKH KEBABS',
];

const INTRO_FOOD_LEFT =
  'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85';
const INTRO_FOOD_RIGHT =
  'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=85';

export default function Preloader({ isReady = true, onComplete }) {
  const exitTriggeredRef = useRef(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery =
      typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (mediaQuery?.matches) {
      setReducedMotion(true);
      setVisible(false);
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 1250);

    return () => clearTimeout(timer);
  }, [onComplete]);

  useEffect(() => {
    if (!visible || reducedMotion || !minTimeElapsed || !isReady || exitTriggeredRef.current) {
      return;
    }

    exitTriggeredRef.current = true;
    const exitTimer = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 750);

    return () => clearTimeout(exitTimer);
  }, [visible, reducedMotion, minTimeElapsed, isReady, onComplete]);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="mamas-ambient-preloader"
          aria-hidden="true"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          animate={
            minTimeElapsed && isReady
              ? { clipPath: 'inset(0% 0% 100% 0%)' }
              : { clipPath: 'inset(0% 0% 0% 0%)' }
          }
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.72, ease: [0.85, 0, 0.15, 1] }}
          className="fixed inset-0 z-50 overflow-hidden bg-[#0E0A08] text-[#FFF3E6] select-none pointer-events-auto"
        >
          {/* Ambient radial glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(255, 115, 21, 0.22), rgba(14, 10, 8, 0.92) 70%)',
            }}
          />

          <motion.div
            animate={
              minTimeElapsed && isReady
                ? { y: -36, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-full w-full max-w-[1320px] mx-auto px-4 sm:px-8 flex flex-col justify-between py-7 sm:py-10"
          >
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-[#A98B75]">
              <span>Mama&apos;s food kitchen</span>
              <span className="text-[#FF7315]">Homemade &amp; Frozen</span>
            </div>

            <div className="relative my-auto flex items-center justify-center min-h-[340px] sm:min-h-[440px]">
              {/* Oversized Display Business Name */}
              <div className="relative z-10 text-center leading-[0.9] tracking-tighter font-black uppercase">
                <div className="overflow-hidden" style={{ perspective: '1000px' }}>
                  <motion.div
                    initial={{ y: '115%', rotateX: 28 }}
                    animate={{ y: '0%', rotateX: 0 }}
                    transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[48px] sm:text-[90px] lg:text-[124px] text-[#FFF5EB]"
                  >
                    MAMA&apos;S
                  </motion.div>
                </div>
                <div className="overflow-hidden" style={{ perspective: '1000px' }}>
                  <motion.div
                    initial={{ y: '115%', rotateX: 28 }}
                    animate={{ y: '0%', rotateX: 0 }}
                    transition={{ duration: 0.9, delay: 0.17, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[44px] sm:text-[82px] lg:text-[112px] italic text-[#FF7315] drop-shadow-[0_0_28px_rgba(255,115,21,0.35)]"
                  >
                    FOOD
                  </motion.div>
                </div>
                <div className="overflow-hidden" style={{ perspective: '1000px' }}>
                  <motion.div
                    initial={{ y: '115%', rotateX: 28 }}
                    animate={{ y: '0%', rotateX: 0 }}
                    transition={{ duration: 0.9, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[48px] sm:text-[90px] lg:text-[120px] text-[#FFF5EB]"
                  >
                    KITCHEN
                  </motion.div>
                </div>
              </div>

              {/* Floating Food Photo 1 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.84, y: 44, rotate: -7 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [-3, -11, -3],
                  rotate: [-3, -1.5, -3],
                }}
                transition={{
                  opacity: { duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 1.1 },
                  rotate: { duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 1.1 },
                }}
                style={{ transformPerspective: 1000 }}
                className="pointer-events-none absolute z-20 -left-2 sm:left-8 lg:left-16 top-4 sm:top-6 w-28 h-28 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-[26px] sm:rounded-[34px] overflow-hidden shadow-[0_26px_55px_rgba(0,0,0,0.65)] ring-2 ring-[#FF7315]/40 bg-[#1B120C]"
              >
                <img src={INTRO_FOOD_LEFT} alt="" className="w-full h-full object-cover" />
              </motion.div>

              {/* Floating Food Photo 2 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.86, y: 52, rotate: 8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [3, 11, 3],
                  rotate: [5, 3, 5],
                }}
                transition={{
                  opacity: { duration: 0.75, delay: 0.45, ease: [0.16, 1, 0.3, 1] },
                  scale: { duration: 0.75, delay: 0.45, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.2 },
                  rotate: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.2 },
                }}
                style={{ transformPerspective: 1000 }}
                className="pointer-events-none absolute z-20 -right-2 sm:right-8 lg:right-16 bottom-4 sm:bottom-6 w-28 h-28 sm:w-44 sm:h-44 lg:w-52 lg:h-52 rounded-full overflow-hidden shadow-[0_26px_55px_rgba(0,0,0,0.65)] ring-2 ring-white/20 bg-[#1B120C]"
              >
                <img src={INTRO_FOOD_RIGHT} alt="" className="w-full h-full object-cover" />
              </motion.div>
            </div>

            <div className="h-10 sm:h-12" />
          </motion.div>

          {/* Bold Orange Marquee Strip */}
          <motion.div
            initial={{ opacity: 0, y: '35%' }}
            animate={
              minTimeElapsed && isReady
                ? { opacity: 0, y: -36 }
                : { opacity: 1, y: '0%' }
            }
            transition={{ duration: 0.6, delay: minTimeElapsed && isReady ? 0 : 0.45 }}
            className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-8 z-30 -rotate-2 bg-[#FF7315] text-[#140B06] border-y-2 border-[#FFE6CE]/30 py-2.5 sm:py-3 shadow-[0_14px_38px_rgba(255,115,21,0.35)] overflow-hidden"
          >
            <motion.div
              className="flex w-max whitespace-nowrap"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ repeat: Infinity, ease: 'linear', duration: 14 }}
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center shrink-0">
                  {MARQUEE_ITEMS.map((label) => (
                    <span
                      key={`${dup}-${label}`}
                      className="mx-5 sm:mx-8 text-xs sm:text-base font-black uppercase italic tracking-wider flex items-center gap-5 sm:gap-8"
                    >
                      <span>{label}</span>
                      <span className="w-2 h-2 rounded-full bg-[#140B06]" />
                    </span>
                  ))}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}