import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { ArrowDown, FileDown } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';
import { MagneticButton } from './MagneticButton';
import { SystemsMatrixConsole } from './SystemsMatrixConsole';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

function HeroMaskLine({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div>{children}</div>;

  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.75, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface HeroProps {
  onOpenResume: () => void;
}

export function Hero({ onOpenResume }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const { prefersReduced, shouldReduceMotion } = usePerformanceMode();
  const { profile } = PORTFOLIO_DATA;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  // Unified text block lifts cleanly without colliding with visual frame below
  const textY = useTransform(smoothProgress, [0, 1], [0, -70]);
  const textOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0.2]);

  // Visual frame shifts slower and scales gently
  const frameY = useTransform(smoothProgress, [0, 1], [0, 40]);
  const frameScale = useTransform(smoothProgress, [0, 1], [1, 1.06]);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 200, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 200, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      shouldReduceMotion ||
      !tiltRef.current ||
      (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches)
    ) {
      return;
    }
    const rect = tiltRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 7);
    rawRotateX.set(-py * 7);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const textStyle: MotionStyle = prefersReduced ? {} : { y: textY, opacity: textOpacity };
  const frameStyle: MotionStyle = prefersReduced ? {} : { y: frameY, scale: frameScale };
  const tiltStyle: MotionStyle = shouldReduceMotion
    ? {}
    : { rotateX, rotateY, transformPerspective: 1000 };

  const scrollToAbout = () => {
    const target = document.querySelector<HTMLElement>('#about');
    target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative isolate flex min-h-screen flex-col justify-center bg-[#050505] px-4 pb-24 pt-28 [contain:layout_paint] sm:px-6"
    >
      <BackgroundParallaxLayer word="ROBOTICS" variant="dark" />

      {/* Clean 2-zone vertical layout with strict gap-12 spacing */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-12 text-center">
        {/* Zone 1: Grouped Text & CTAs */}
        <motion.div style={textStyle} className="flex flex-col items-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/[0.1] bg-[#111113]/95 px-4 py-1.5">
            <span className="relative flex h-2 w-2">
              {!prefersReduced && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="font-mono text-[11px] tracking-wide text-[#A1A1AA]">
              {profile.availability}
            </span>
          </div>

          <h1 className="mt-6 max-w-5xl text-apple-hero font-bold text-[#EAE6DF]">
            <HeroMaskLine delay={0.06}>
              <span>{profile.name} —</span>
            </HeroMaskLine>
            <HeroMaskLine delay={0.14}>
              <span className="text-[#A1A1AA]">Robotics. Vision.</span>
            </HeroMaskLine>
            <HeroMaskLine delay={0.22}>
              <span className="bg-gradient-to-r from-[#EAE6DF] via-[#A1A1AA] to-[#3B82F6] bg-clip-text text-transparent">
                Built for real hardware.
              </span>
            </HeroMaskLine>
          </h1>

          <p className="mt-6 max-w-2xl text-apple-lead font-normal text-[#A1A1AA]">
            {profile.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <MagneticButton
              onClick={scrollToAbout}
              className="inline-flex items-center gap-2 rounded-full bg-[#EAE6DF] px-6 py-3 text-sm font-medium text-[#050505] shadow-[0_8px_28px_rgba(59,130,246,0.2)] transition-colors hover:bg-[#F3EFE6]"
            >
              <span>Explore Engineering</span>
              <ArrowDown className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              onClick={onOpenResume}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#111113] px-6 py-3 text-sm font-medium text-[#EAE6DF] transition-colors hover:border-white/25"
            >
              <FileDown className="h-4 w-4 text-[#3B82F6]" />
              <span data-cursor="Open">Resume PDF</span>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Zone 2: Framed Engineering Lab Visual (Non-Project) */}
        <motion.div style={frameStyle} className="w-full max-w-4xl">
          <motion.div
            ref={tiltRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={tiltStyle}
            className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111113]/95 p-4 shadow-[0_32px_96px_rgba(0,0,0,0.7)] sm:p-6"
          >
            <SystemsMatrixConsole />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
