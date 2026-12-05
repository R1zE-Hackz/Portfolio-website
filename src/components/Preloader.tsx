import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PORTFOLIO_DATA } from '../data/portfolio';

const SESSION_KEY = 'portfolio-v2-preloaded';
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Preloader() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    if (prefersReduced) {
      setVisible(false);
      return;
    }

    const duration = 680;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // Ignore storage errors
        }
        window.setTimeout(() => setVisible(false), 90);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [visible, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: EASE }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#050505] px-6 py-10 text-[#EAE6DF] will-change-transform sm:px-10"
        >
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[#71717A]">
            <span>{PORTFOLIO_DATA.profile.name}</span>
            <span>INITIALIZING</span>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-3 flex items-baseline justify-between font-mono">
              <span className="text-xs uppercase tracking-widest text-[#A1A1AA]">
                Loading Systems
              </span>
              <span className="text-3xl font-bold tabular-nums text-[#EAE6DF]">
                {String(progress).padStart(2, '0')}
              </span>
            </div>
            <div className="h-[2px] w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-[#3B82F6] transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[#71717A]">
            <span>{PORTFOLIO_DATA.profile.role}</span>
            <span>{PORTFOLIO_DATA.profile.location}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
