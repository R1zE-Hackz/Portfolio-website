import { type ReactNode, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

interface HorizontalScrollTrackProps {
  children: ReactNode;
  mobileChildren: ReactNode;
  heightClassName?: string;
  endPercent?: string;
}

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

/**
 * Maps vertical scroll progress (0 -> 1) inside a tall container to horizontal `x` translation
 * on desktop (`lg:`), falling back cleanly to a vertical stack on mobile (`< lg`).
 */
export function HorizontalScrollTrack({
  children,
  mobileChildren,
  heightClassName = 'lg:h-[260vh]',
  endPercent = '-58%',
}: HorizontalScrollTrackProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const x = useTransform(smoothProgress, [0, 1], ['0%', endPercent]);
  const trackStyle: MotionStyle = prefersReduced ? {} : { x };

  if (prefersReduced) {
    return <div className="space-y-8">{mobileChildren}</div>;
  }

  return (
    <>
      {/* Desktop Sticky Horizontal Track */}
      <div ref={trackRef} className={`relative hidden lg:block ${heightClassName}`}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div
            style={trackStyle}
            className="flex items-stretch gap-8 pl-6 pr-24 will-change-transform"
          >
            {children}
          </motion.div>
        </div>
      </div>

      {/* Mobile / Tablet Vertical Stack */}
      <div className="space-y-8 lg:hidden">{mobileChildren}</div>
    </>
  );
}
