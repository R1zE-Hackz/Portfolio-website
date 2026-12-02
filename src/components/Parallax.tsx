import { type ReactNode, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

interface ParallaxProps {
  children: ReactNode;
  offset?: number;
  scaleRange?: [number, number];
  rotateRange?: [number, number];
  className?: string;
}

const PARALLAX_SPRING = { stiffness: 90, damping: 25, mass: 0.5 };

/**
 * Reusable scroll-linked parallax wrapper.
 * Container is explicitly `relative` so Framer Motion tracks scroll progress accurately.
 */
export function Parallax({
  children,
  offset = 80,
  scaleRange,
  rotateRange,
  className = '',
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  const y = useTransform(smoothProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], scaleRange[1], scaleRange[0]] : [1, 1, 1],
  );
  const rotate = useTransform(
    smoothProgress,
    [0, 1],
    rotateRange ? [rotateRange[0], rotateRange[1]] : [0, 0],
  );

  const motionStyle: MotionStyle = prefersReduced
    ? {}
    : {
        y,
        ...(scaleRange ? { scale } : {}),
        ...(rotateRange ? { rotate } : {}),
      };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={motionStyle} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
