import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  FileDown,
  Github,
  Linkedin,
  MapPin,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePerformanceMode } from '../hooks/usePerformanceMode';
import { MagneticButton } from './MagneticButton';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

interface EngineeringDomain {
  eyebrow: string;
  title: string;
  description: string;
  stack: string;
}

const CORE_DOMAINS: EngineeringDomain[] = [
  {
    eyebrow: '01 // PERCEPTION',
    title: 'Computer Vision & Geometry',
    description:
      'Real-time visual tracking, calibration, and projective geometry verification.',
    stack: 'Python · OpenCV · C++',
  },
  {
    eyebrow: '02 // AUTONOMY',
    title: 'Multi-Robot Fleet Control',
    description:
      'Distributed path planning, obstacle avoidance, and simulation testing.',
    stack: 'ROS · Gazebo · Webots',
  },
  {
    eyebrow: '03 // HARDWARE & PLC',
    title: 'Industrial & Embedded Systems',
    description:
      'Deterministic supervisory logic and low-latency motor actuation.',
    stack: 'PLC · Modbus TCP · ESP32-S3',
  },
];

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
  const [copiedEmail, setCopiedEmail] = useState(false);
  const { prefersReduced } = usePerformanceMode();
  const { profile, socials } = PORTFOLIO_DATA;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  // Unified text block lifts cleanly without colliding with domains grid below
  const textY = useTransform(smoothProgress, [0, 1], [0, -70]);
  const textOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0.2]);

  const textStyle: MotionStyle = prefersReduced ? {} : { y: textY, opacity: textOpacity };

  const scrollToAbout = () => {
    const target = document.querySelector<HTMLElement>('#about');
    target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const scrollToProjects = () => {
    const target = document.querySelector<HTMLElement>('#work');
    target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const githubLink = socials.find((s) => s.icon === 'github');
  const linkedinLink = socials.find((s) => s.icon === 'linkedin');

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative isolate flex min-h-[calc(100vh-3.5rem)] flex-col justify-center bg-[#050505] px-4 pb-24 pt-16 [contain:layout_paint] sm:px-6 sm:pt-20"
    >
      {/* Subtle ambient radial gradient spot for glass depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
        }}
      />
      {/* Clean 2-zone vertical layout with strict gap-12 spacing */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center gap-12 text-center">
        {/* Zone 1: Open Hero Text, CTAs & Horizontal Metadata Row */}
        <motion.div style={textStyle} className="flex flex-col items-center">
          <h1 className="max-w-5xl text-apple-hero font-bold text-[#EAE6DF]">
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
            I design and ship end-to-end robotics systems—from OpenCV perception and multi-robot
            ROS/Gazebo fleets down to deterministic PLC logic and ESP32-S3 actuator control. Every
            build is engineered to bridge simulation with reliable, real-world physical execution.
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
              className="glass-pill inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-[#EAE6DF] transition-colors hover:border-white/25"
            >
              <FileDown className="h-4 w-4 text-[#3B82F6]" />
              <span data-cursor="Open">Resume PDF</span>
            </MagneticButton>
          </div>

          {/* Single clean horizontal metadata row below CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-1.5 text-neutral-300">
              <MapPin className="h-3.5 w-3.5 text-neutral-500" />
              <span>Pune / New Delhi, India</span>
            </span>

            <span aria-hidden="true" className="hidden h-3 w-px bg-white/10 sm:inline-block" />

            <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3 py-1">
              <span className="relative flex h-2 w-2">
                {!prefersReduced && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-mono text-[11px] tracking-wide text-neutral-300">
                {profile.availability}
              </span>
            </span>

            <span aria-hidden="true" className="hidden h-3 w-px bg-white/10 sm:inline-block" />

            <div className="flex items-center gap-3">
              {githubLink && (
                <a
                  href={githubLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-[#F3EFE6]"
                >
                  <Github className="h-3.5 w-3.5 text-neutral-400" />
                  <span>GitHub</span>
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-neutral-300 transition-colors hover:text-[#F3EFE6]"
                >
                  <Linkedin className="h-3.5 w-3.5 text-neutral-400" />
                  <span>LinkedIn</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleCopyEmail}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-neutral-200 transition-colors hover:border-white/25 hover:text-[#F3EFE6]"
                aria-label={`Copy email ${profile.email}`}
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 text-neutral-400" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Zone 2: Core Engineering Domains Grid */}
        <div className="mx-auto w-full max-w-5xl text-left">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-neutral-500">
            Core Engineering Domains
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {CORE_DOMAINS.map((domain) => (
              <button
                key={domain.eyebrow}
                type="button"
                onClick={scrollToProjects}
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#111113] p-5 text-left transition-colors hover:border-white/25"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-neutral-400">
                      {domain.eyebrow}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-neutral-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#EAE6DF]" />
                  </div>
                  <h2 className="mt-2.5 text-base font-semibold tracking-tight text-[#EAE6DF]">
                    {domain.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                    {domain.description}
                  </p>
                </div>

                <p className="mt-4 border-t border-white/[0.06] pt-3 font-mono text-xs text-neutral-300">
                  {domain.stack}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
