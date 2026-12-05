import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import { Parallax } from './Parallax';

interface CapabilityItem {
  label: string;
  detail: string;
  tags: string[];
}

const CAPABILITIES: CapabilityItem[] = [
  {
    label: 'Python & OpenCV',
    detail: 'Projective geometry, RANSAC, & deep learning diagnostics',
    tags: ['OpenCV', 'RANSAC', 'Streamlit'],
  },
  {
    label: 'ROS, Gazebo & MuJoCo',
    detail: 'Omniwheel inverse kinematics & waypoint controllers',
    tags: ['ROS', 'Gazebo', 'MuJoCo'],
  },
  {
    label: 'Webots & Modbus TCP',
    detail: '6-AMR hospital fleet navigation & ToF obstacle avoidance',
    tags: ['Webots', 'Modbus TCP', 'Pure Pursuit'],
  },
  {
    label: 'TIA Portal & GX Works3',
    detail: 'Industrial PLC ladder logic & HMI telemetry',
    tags: ['TIA Portal', 'GX Works3', 'Ladder Logic'],
  },
  {
    label: 'ESP32-S3 & 24-bit I2S DSP',
    detail: 'Bare-metal audio synthesis, OLED UI, & rotary encoders',
    tags: ['ESP32-S3', 'I2S DAC', 'DSP'],
  },
  {
    label: '3D CAD & Rapid Prototyping',
    detail: 'ABU Robocon grippers, Z-axis mechanisms, FDM/SLA printing',
    tags: ['3D CAD', 'FDM/SLA', 'Mechanisms'],
  },
  {
    label: 'Power Platform & UiPath',
    detail: 'Enterprise manufacturing apps & RPA fleet automation',
    tags: ['Power Apps', 'Power Automate', 'UiPath'],
  },
];

const PARALLAX_SPRING = { stiffness: 90, damping: 25, mass: 0.5 };

export function FeatureTicker() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(2);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const driftRight = useTransform(smoothProgress, [0, 1], [-70, 70]);
  const driftLeft = useTransform(smoothProgress, [0, 1], [70, -70]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const normalized = Math.max(0, Math.min(1, (latest - 0.18) / 0.64));
    const idx = Math.min(
      CAPABILITIES.length - 1,
      Math.max(0, Math.floor(normalized * CAPABILITIES.length)),
    );
    setActiveIndex(idx);
  });

  useEffect(() => {
    if (prefersReduced) {
      setActiveIndex(0);
    }
  }, [prefersReduced]);

  const rightStyle: MotionStyle = prefersReduced ? {} : { x: driftRight };
  const leftStyle: MotionStyle = prefersReduced ? {} : { x: driftLeft };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#EAE6DF] px-4 py-28 text-[#1D1D1F] [contain:layout_paint] sm:px-6 sm:py-36"
    >
      {/* Background Parallax Accent */}
      <Parallax
        offset={-120}
        className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2"
      >
        <div
          className="h-[360px] w-[720px] rounded-full"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(59,130,246,0.09) 0%, transparent 70%)',
          }}
        />
      </Parallax>

      <div className="relative z-10 mx-auto max-w-canvas text-center">
        <Parallax offset={-80}>
          <p className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
            Full-Stack Robotics &amp; Systems Capabilities
          </p>
        </Parallax>

        <Parallax offset={60} className="mt-3">
          <h2 className="text-apple-h2 font-bold text-[#1D1D1F]">
            Engineered across every layer.
          </h2>
        </Parallax>

        {/* Centered Vertical Ticker with Opposite Horizontal Scroll Drift */}
        <Parallax offset={40} className="mt-10">
          <div className="ticker-mask mx-auto max-w-4xl py-10">
            <ul className="space-y-4 sm:space-y-5">
              {CAPABILITIES.map((item, idx) => {
                const isActive = idx === activeIndex;
                const rowStyle = idx % 2 === 0 ? rightStyle : leftStyle;

                return (
                  <li key={item.label}>
                    <motion.div style={rowStyle}>
                      <button
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className="group w-full text-center"
                      >
                        <motion.div
                          animate={
                            prefersReduced
                              ? undefined
                              : {
                                  scale: isActive ? 1.04 : 0.96,
                                  opacity: isActive ? 1 : 0.34,
                                  y: isActive ? -2 : 0,
                                }
                          }
                          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                        >
                          <div
                            className={`text-2xl font-bold tracking-tight sm:text-4xl ${
                              isActive
                                ? 'text-[#1D1D1F]'
                                : 'text-[#86868B] group-hover:text-[#1D1D1F]/70'
                            }`}
                          >
                            {item.label}
                          </div>
                          {isActive && (
                            <motion.div
                              initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.22 }}
                              className="mt-2 flex flex-col items-center gap-2"
                            >
                              <p className="text-sm font-medium text-[#0071E3] sm:text-base">
                                {item.detail}
                              </p>
                              <div className="flex flex-wrap justify-center gap-1.5">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-full bg-[#F3EFE6] px-3 py-0.5 font-mono text-[10px] font-medium text-[#1D1D1F]/80 shadow-sm"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </motion.div>
                      </button>
                    </motion.div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Parallax>
      </div>
    </section>
  );
}
