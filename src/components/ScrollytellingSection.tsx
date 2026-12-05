import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'framer-motion';

interface StoryBeat {
  id: string;
  eyebrow: string;
  statement: string;
  subline: string;
  imageSrc: string;
  imageAlt: string;
}

const PARALLAX_SPRING = { stiffness: 90, damping: 25, mass: 0.5 };

const STORY_BEATS: StoryBeat[] = [
  {
    id: 'beat-cad',
    eyebrow: '01 · Mechanical & Vision Precision',
    statement: 'Engineered from CAD geometry to 0.916 AUC vision.',
    subline:
      'ABU Robocon grippers, quadcopter airframes, and OpenCV RANSAC projective-geometry diagnostics.',
    imageSrc: '/images/quadcopter-render.png',
    imageAlt: 'Quadcopter CAD assembly render',
  },
  {
    id: 'beat-daw',
    eyebrow: '02 · Bare-Metal Embedded DSP',
    statement: '24-bit I2S audio synthesis on standalone ESP32-S3.',
    subline:
      'SH1106 OLED live VU meter, vinyl-scrubbing jog wheel, and six real-time Embedded C++ DSP effects.',
    imageSrc: '/images/daw-hero.jpeg',
    imageAlt: 'Standalone Embedded DAW hardware prototype',
  },
  {
    id: 'beat-robot',
    eyebrow: '03 · Autonomous Mechatronics',
    statement: 'Sensor-driven autonomy built for physical environments.',
    subline:
      'Ultrasonic differential-drive robotics, HAOS telemetry, and 6-AMR Modbus TCP fleet control.',
    imageSrc: '/images/vacuum-robot.jpeg',
    imageAlt: 'Autonomous ultrasonic vacuum robot build',
  },
];

function BeatStatement({
  beat,
  index,
  smoothProgress,
}: {
  beat: StoryBeat;
  index: number;
  smoothProgress: MotionValue<number>;
}) {
  const opacity = useTransform(
    smoothProgress,
    index === 0
      ? [0, 0.25, 0.34]
      : index === 1
        ? [0.3, 0.4, 0.58, 0.67]
        : [0.63, 0.73, 1],
    index === 0 ? [1, 1, 0] : index === 1 ? [0, 1, 1, 0] : [0, 1, 1],
  );

  const y = useTransform(
    smoothProgress,
    index === 0
      ? [0, 0.25, 0.34]
      : index === 1
        ? [0.3, 0.4, 0.58, 0.67]
        : [0.63, 0.73, 1],
    index === 0 ? [0, -10, -48] : index === 1 ? [48, 0, -10, -48] : [48, 0, -12],
  );

  const subY = useTransform(
    smoothProgress,
    index === 0 ? [0, 0.34] : index === 1 ? [0.3, 0.67] : [0.63, 1],
    index === 0 ? [0, -28] : index === 1 ? [28, -28] : [28, 0],
  );

  const headlineStyle: MotionStyle = { opacity, y };
  const subStyle: MotionStyle = { y: subY };

  return (
    <motion.div
      style={headlineStyle}
      className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center text-center will-change-transform"
    >
      <span className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
        {beat.eyebrow}
      </span>
      <h2 className="mt-3 max-w-3xl text-apple-h2 font-bold text-[#EAE6DF]">
        {beat.statement}
      </h2>
      <motion.p style={subStyle} className="mt-3 max-w-xl text-sm text-[#86868B] sm:text-base">
        {beat.subline}
      </motion.p>
    </motion.div>
  );
}

function BeatImage({
  beat,
  index,
  smoothProgress,
}: {
  beat: StoryBeat;
  index: number;
  smoothProgress: MotionValue<number>;
}) {
  const opacity = useTransform(
    smoothProgress,
    index === 0
      ? [0, 0.26, 0.34]
      : index === 1
        ? [0.3, 0.38, 0.59, 0.67]
        : [0.63, 0.72, 1],
    index === 0 ? [1, 1, 0] : index === 1 ? [0, 1, 1, 0] : [0, 1, 1],
  );

  const innerScale = useTransform(
    smoothProgress,
    index === 0 ? [0, 0.34] : index === 1 ? [0.3, 0.67] : [0.63, 1],
    [1.08, 1],
  );

  const wrapperStyle: MotionStyle = { opacity };
  const imgStyle: MotionStyle = { scale: innerScale };

  return (
    <motion.div
      style={wrapperStyle}
      className="absolute inset-0 overflow-hidden rounded-3xl border border-white/15 bg-[#111113] shadow-[0_32px_96px_rgba(0,0,0,0.85)] will-change-transform"
    >
      <motion.img
        style={imgStyle}
        src={beat.imageSrc}
        alt={beat.imageAlt}
        className="h-full w-full object-cover will-change-transform"
      />
    </motion.div>
  );
}

export function ScrollytellingSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  const frameScale = useTransform(smoothProgress, [0, 0.5, 1], [0.92, 1.04, 0.94]);
  const frameY = useTransform(smoothProgress, [0, 0.5, 1], [40, 0, -40]);
  const frameRotate = useTransform(smoothProgress, [0, 0.5, 1], [-2, 0, 2]);

  const frameStyle: MotionStyle = {
    scale: frameScale,
    y: frameY,
    rotate: frameRotate,
  };

  if (prefersReduced) {
    return (
      <section id="story" className="relative bg-black px-4 py-24 text-[#EAE6DF] [contain:layout_paint] sm:px-6">
        <div className="mx-auto max-w-canvas space-y-16">
          {STORY_BEATS.map((beat) => (
            <div key={beat.id} className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
                  {beat.eyebrow}
                </span>
                <h2 className="mt-3 text-apple-h3 font-bold text-[#EAE6DF]">{beat.statement}</h2>
                <p className="mt-3 text-sm text-[#86868B]">{beat.subline}</p>
              </div>
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#111113]">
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
      id="story"
      ref={containerRef}
      className="relative h-[320vh] overflow-x-clip bg-black text-[#EAE6DF] [contain:layout_paint]"
    >
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center px-4 py-20 sm:px-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
          <div className="relative h-44 w-full sm:h-40">
            {STORY_BEATS.map((beat, idx) => (
              <BeatStatement
                key={beat.id}
                beat={beat}
                index={idx}
                smoothProgress={smoothProgress}
              />
            ))}
          </div>

          <motion.div
            style={frameStyle}
            className="relative mt-6 aspect-[16/9] w-full max-w-3xl will-change-transform"
          >
            {STORY_BEATS.map((beat, idx) => (
              <BeatImage
                key={beat.id}
                beat={beat}
                index={idx}
                smoothProgress={smoothProgress}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
