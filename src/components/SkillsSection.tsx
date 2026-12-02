import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

const ROW_RANGES: [string, string][] = [
  ['5%', '-15%'],
  ['-15%', '5%'],
  ['8%', '-12%'],
];

export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);

  const row0X = useTransform(smoothProgress, [0, 1], ROW_RANGES[0]);
  const row1X = useTransform(smoothProgress, [0, 1], ROW_RANGES[1]);
  const row2X = useTransform(smoothProgress, [0, 1], ROW_RANGES[2]);

  const rowStyles: MotionStyle[] = prefersReduced
    ? [{}, {}, {}]
    : [{ x: row0X }, { x: row1X }, { x: row2X }];

  // Group the 4 skill groups into 3 horizontal marquee rows
  const skillRows = [
    PORTFOLIO_DATA.skills[0].items,
    PORTFOLIO_DATA.skills[1].items,
    [...PORTFOLIO_DATA.skills[2].items, ...PORTFOLIO_DATA.skills[3].items],
  ];

  const rowLabels = [
    PORTFOLIO_DATA.skills[0].category,
    PORTFOLIO_DATA.skills[1].category,
    `${PORTFOLIO_DATA.skills[2].category} · ${PORTFOLIO_DATA.skills[3].category}`,
  ];

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#F5F5F7] py-28 text-[#1D1D1F] md:py-40"
    >
      <BackgroundParallaxLayer word="SKILLS" variant="light" horizontal />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mb-16 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#0071E3]">
            Technical Capabilities
          </p>
          <h2 className="mt-2.5 text-apple-h2 font-bold text-[#1D1D1F]">
            Engineered across every layer.
          </h2>
          <p className="mt-3 text-base text-[#86868B]">
            From OpenCV projective geometry and ROS kinematics to industrial PLCs and bare-metal embedded DSP.
          </p>
        </div>
      </div>

      {/* 3 Scroll-Driven Horizontal Skill Rows */}
      <div className="relative z-10 space-y-10">
        {skillRows.map((items, rowIdx) => (
          <div key={rowLabels[rowIdx]} className="space-y-3">
            <div className="mx-auto max-w-7xl px-6">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#86868B]">
                {rowLabels[rowIdx]}
              </span>
            </div>

            <motion.div
              style={rowStyles[rowIdx]}
              className="flex flex-wrap gap-3 px-6 lg:flex-nowrap lg:px-12 will-change-transform"
            >
              {items.map((skill) => (
                <motion.div
                  key={skill.name}
                  whileHover={prefersReduced ? undefined : { y: -4, scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="group flex shrink-0 items-center gap-3 rounded-2xl border border-black/[0.06] bg-white px-5 py-3.5 shadow-[0_6px_20px_rgba(0,0,0,0.04)] transition-colors hover:border-[#0071E3]/40 will-change-transform"
                >
                  <span className="h-2 w-2 rounded-full bg-[#0071E3] opacity-70 transition-opacity group-hover:opacity-100" />
                  <span className="text-sm font-semibold text-[#1D1D1F]">{skill.name}</span>
                  <span className="font-mono text-[11px] text-[#86868B]">{skill.note}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  );
}
