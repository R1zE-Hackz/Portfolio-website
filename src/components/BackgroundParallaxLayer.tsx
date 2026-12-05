import { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { usePerformanceMode } from '../hooks/usePerformanceMode';

interface BackgroundParallaxLayerProps {
  word: string;
  variant?: 'dark' | 'light';
  glowColor?: string;
  horizontal?: boolean;
}

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

/**
 * Deep ambient layer (`z-0 pointer-events-none`) with oversized low-opacity watermark
 * and soft radial gradient drifting across scroll.
 */
export function BackgroundParallaxLayer({
  word,
  variant = 'dark',
  glowColor = 'rgba(59, 130, 246, 0.14)',
  horizontal = false,
}: BackgroundParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { shouldReduceMotion } = usePerformanceMode();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const y = useTransform(smoothProgress, [0, 1], [-160, 160]);
  const x = useTransform(smoothProgress, [0, 1], [-120, 120]);
  const glowY = useTransform(smoothProgress, [0, 1], [100, -100]);

  const wordStyle: MotionStyle = shouldReduceMotion ? {} : horizontal ? { x } : { y };
  const glowStyle: MotionStyle = shouldReduceMotion ? {} : { y: glowY };

  const textColor =
    variant === 'light' ? 'text-black opacity-[0.035]' : 'text-[#EAE6DF] opacity-[0.035]';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <motion.div
        style={{
          ...glowStyle,
          background: `radial-gradient(ellipse at center, ${glowColor} 0%, transparent 70%)`,
        }}
        className="absolute left-1/2 top-1/3 h-[520px] w-[820px] -translate-x-1/2 rounded-full"
      />

      <motion.div
        style={wordStyle}
        className={`flex h-full w-full items-center justify-center select-none font-bold uppercase tracking-tighter text-[16vw] leading-none ${textColor}`}
      >
        {word}
      </motion.div>
    </div>
  );
}
