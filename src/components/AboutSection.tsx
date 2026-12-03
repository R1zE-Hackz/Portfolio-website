import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

interface StoryBeat {
  id: string;
  eyebrow: string;
  text: string;
  imageSrc: string;
  imageAlt: string;
  range: [number, number, number, number];
}

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'beat-1',
    eyebrow: '01 // Academic Foundation',
    text: PORTFOLIO_DATA.about.paragraphs[0],
    imageSrc: '/images/quadcopter-render.png',
    imageAlt: 'Quadcopter mechanical CAD assembly render',
    range: [0.0, 0.08, 0.25, 0.3],
  },
  {
    id: 'beat-2',
    eyebrow: '02 // Full-Stack Mechatronics',
    text: PORTFOLIO_DATA.about.paragraphs[1],
    imageSrc: '/images/daw-hero.jpeg',
    imageAlt: 'Standalone Embedded DAW hardware build',
    range: [0.34, 0.42, 0.6, 0.65],
  },
  {
    id: 'beat-3',
    eyebrow: '03 // Beyond the Lab',
    text: PORTFOLIO_DATA.about.paragraphs[2],
    imageSrc: '/images/vacuum-robot.jpeg',
    imageAlt: 'Autonomous ultrasonic vacuum robot hardware build',
    range: [0.69, 0.77, 0.94, 1.0],
  },
];

function BeatTextLayer({
  beat,
  smoothProgress,
  isActive,
}: {
  beat: StoryBeat;
  smoothProgress: MotionValue<number>;
  isActive: boolean;
}) {
  const opacity = useTransform(smoothProgress, beat.range, [0, 1, 1, 0]);
  const y = useTransform(smoothProgress, beat.range, [24, 0, 0, -24]);
  const style: MotionStyle = { opacity, y };

  return (
    <motion.div
      style={style}
      className={`absolute inset-x-0 top-0 flex flex-col justify-center ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <span className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
        {beat.eyebrow}
      </span>
      <p className="mt-4 text-xl font-medium leading-relaxed text-[#F5F5F7] sm:text-2xl">
        {beat.text}
      </p>
    </motion.div>
  );
}

function BeatVisualLayer({
  beat,
  smoothProgress,
}: {
  beat: StoryBeat;
  smoothProgress: MotionValue<number>;
}) {
  const opacity = useTransform(smoothProgress, beat.range, [0, 1, 1, 0]);
  const scale = useTransform(smoothProgress, beat.range, [0.95, 1.02, 1.02, 0.96]);
  const style: MotionStyle = { opacity, scale };

  return (
    <motion.div
      style={style}
      className="absolute inset-0 overflow-hidden rounded-3xl border border-white/[0.12] bg-[#111113] shadow-[0_32px_96px_rgba(0,0,0,0.85)]"
    >
      <img
        src={beat.imageSrc}
        alt={beat.imageAlt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </motion.div>
  );
}

export function AboutSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    if (latest < 0.32) setActiveIndex(0);
    else if (latest < 0.67) setActiveIndex(1);
    else setActiveIndex(2);
  });

  if (prefersReduced) {
    return (
      <section
        id="about"
        className="relative isolate bg-black px-6 py-28 text-[#F5F5F7] [contain:layout_paint] md:py-40"
      >
        <div className="mx-auto max-w-7xl space-y-16">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
              About &amp; Story
            </p>
            <h2 className="mt-3 text-apple-h2 font-bold text-[#F5F5F7]">
              {PORTFOLIO_DATA.about.heading}
            </h2>
          </div>
          {STORY_BEATS.map((beat) => (
            <div key={beat.id} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
                  {beat.eyebrow}
                </span>
                <p className="mt-3 text-xl leading-relaxed text-[#A1A1AA]">{beat.text}</p>
              </div>
              <div className="overflow-hidden rounded-3xl border border-white/[0.12] lg:col-span-6">
                <img
                  src={beat.imageSrc}
                  alt={beat.imageAlt}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="about"
      ref={containerRef}
      className="relative isolate h-[300vh] bg-black text-[#F5F5F7] [contain:layout_paint]"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <BackgroundParallaxLayer word="ABOUT" variant="dark" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
              About &amp; Story
            </p>
            <h2 className="mt-2.5 text-apple-h2 font-bold text-[#F5F5F7]">
              {PORTFOLIO_DATA.about.heading}
            </h2>

            <div className="relative mt-8 min-h-[210px] sm:min-h-[180px]">
              {STORY_BEATS.map((beat, idx) => (
                <BeatTextLayer
                  key={beat.id}
                  beat={beat}
                  smoothProgress={smoothProgress}
                  isActive={activeIndex === idx}
                />
              ))}
            </div>

            <div className="mt-6 flex items-center gap-3">
              {STORY_BEATS.map((beat, idx) => (
                <div
                  key={beat.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeIndex === idx ? 'w-10 bg-[#3B82F6]' : 'w-3 bg-white/20'
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-[11px] text-[#71717A]">
                0{activeIndex + 1} / 03
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full">
              {STORY_BEATS.map((beat) => (
                <BeatVisualLayer
                  key={beat.id}
                  beat={beat}
                  smoothProgress={smoothProgress}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
