import { type ReactNode, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

interface ParallaxLayerProps {
  children: ReactNode;
  range?: [number, number];
  className?: string;
}

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

/**
 * Conservative, collision-safe differential vertical parallax for independent grid columns.
 */
export function ParallaxLayer({
  children,
  range = [35, -35],
  className = '',
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const y = useTransform(smoothProgress, [0, 1], range);
  const style: MotionStyle = prefersReduced ? {} : { y };

  return (
    <div ref={ref} className={`relative py-8 ${className}`}>
      <motion.div style={style} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
