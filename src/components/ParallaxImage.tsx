import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  objectPositionClassName?: string;
}

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

/**
 * Inner-window scrubbed image parallax.
 * Motion stays strictly inside the overflow-hidden frame — zero risk of overlapping nearby text.
 */
export function ParallaxImage({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[16/10]',
  objectPositionClassName = 'object-center',
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const y = useTransform(smoothProgress, [0, 1], ['-14%', '14%']);
  const scale = useTransform(smoothProgress, [0, 1], [1.32, 1.18]);

  const imgStyle: MotionStyle = prefersReduced ? {} : { y, scale };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl ${aspectClassName} ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={imgStyle}
        className={`h-full w-full object-cover ${objectPositionClassName} ${
          prefersReduced ? '' : 'scale-[1.28]'
        } will-change-transform`}
      />
    </div>
  );
}
