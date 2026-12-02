import { useEffect, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionStyle,
} from 'framer-motion';

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [isVisible, setIsVisible] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const x = useSpring(rawX, { stiffness: 450, damping: 32 });
  const y = useSpring(rawY, { stiffness: 450, damping: 32 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isFinePointer || prefersReduced) return;

    const handleMouseMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setIsVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>('[data-cursor]');
      setCursorLabel(el?.getAttribute('data-cursor') ?? '');
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      setCursorLabel('');
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseover', handleMouseOver, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isFinePointer, prefersReduced, rawX, rawY]);

  if (!isFinePointer || prefersReduced || !isVisible) {
    return null;
  }

  const cursorStyle: MotionStyle = {
    x,
    y,
    translateX: '-50%',
    translateY: '-50%',
  };

  const hasLabel = cursorLabel.length > 0;

  return (
    <motion.div
      aria-hidden="true"
      style={cursorStyle}
      animate={{
        width: hasLabel ? 'auto' : 14,
        height: hasLabel ? 30 : 14,
        opacity: isVisible ? 1 : 0,
      }}
      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
      className={`pointer-events-none fixed left-0 top-0 z-[90] flex items-center justify-center rounded-full will-change-transform ${
        hasLabel
          ? 'bg-[#F5F5F7] px-3 text-[11px] font-semibold tracking-wide text-[#050505] shadow-[0_6px_20px_rgba(0,0,0,0.35)]'
          : 'border border-white/60 bg-[#3B82F6]/30 backdrop-blur-[1px]'
      }`}
    >
      {hasLabel && <span>{cursorLabel}</span>}
    </motion.div>
  );
}
