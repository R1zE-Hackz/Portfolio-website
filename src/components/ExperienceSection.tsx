import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type MotionStyle,
} from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { PORTFOLIO_DATA, type CertificationItem } from '../data/portfolio';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';
import { ParallaxLayer } from './ParallaxLayer';

interface ExperienceSectionProps {
  onModalChange?: (open: boolean) => void;
}

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

export function ExperienceSection({ onModalChange }: ExperienceSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 75%'],
  });
  const scaleY = useSpring(scrollYProgress, PARALLAX_SPRING);
  const progressLineStyle: MotionStyle = {
    scaleY: prefersReduced ? 1 : scaleY,
    transformOrigin: 'top center',
  };

  useEffect(() => {
    onModalChange?.(Boolean(selectedCert));
    return () => onModalChange?.(false);
  }, [selectedCert, onModalChange]);

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  return (
    <section
      id="experience"
      className="relative isolate bg-[#050505] px-6 py-28 text-[#F5F5F7] md:py-40"
    >
      <BackgroundParallaxLayer word="EXPERIENCE" variant="dark" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-16 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
            Experience &amp; Education
          </p>
          <h2 className="mt-2.5 text-apple-h2 font-bold text-[#F5F5F7]">
            From lab prototypes to industrial floors.
          </h2>
        </div>

        {/* Generously Spaced Scroll-Drawn Timeline (space-y-20 prevents any card collision) */}
        <div ref={timelineRef} className="relative pl-7 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 top-2 w-px bg-white/[0.1] sm:left-3"
          />
          <motion.div
            aria-hidden="true"
            style={progressLineStyle}
            className="absolute bottom-2 left-2.5 top-2 w-px bg-[#3B82F6] will-change-transform sm:left-3"
          />

          <div className="space-y-20">
            {PORTFOLIO_DATA.experience.map((item) => (
              <motion.article
                key={item.id}
                initial={
                  prefersReduced
                    ? false
                    : { opacity: 0.35, y: 40, scale: 0.94 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ type: 'spring', stiffness: 160, damping: 26 }}
                className="group relative rounded-3xl border border-white/[0.08] bg-[#111113] p-7 will-change-transform transition-colors hover:border-white/[0.18] sm:p-9"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[25px] top-9 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#3B82F6] bg-[#050505] sm:-left-[34px]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                </span>

                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <div>
                    <h3 className="text-xl font-bold text-[#F5F5F7]">{item.role}</h3>
                    <p className="mt-1 text-sm font-medium text-[#3B82F6]">
                      {item.company}{' '}
                      <span className="font-normal text-[#71717A]">· {item.location}</span>
                    </p>
                  </div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                    {item.period}
                  </span>
                </div>

                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#A1A1AA]">
                  {item.summary}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#A1A1AA]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Equal-Height Certifications & Community Engagement */}
        <div className="mt-28">
          <p className="mb-8 font-mono text-xs uppercase tracking-widest text-[#71717A]">
            Certifications &amp; Community Engagement
          </p>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {PORTFOLIO_DATA.certifications.map((cert) => (
              <ParallaxLayer key={cert.id} range={[30, -30]} className="h-full">
                <div
                  onClick={cert.image ? () => setSelectedCert(cert) : undefined}
                  onKeyDown={
                    cert.image
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedCert(cert);
                          }
                        }
                      : undefined
                  }
                  tabIndex={cert.image ? 0 : undefined}
                  role={cert.image ? 'button' : undefined}
                  aria-label={cert.image ? `Inspect certificate: ${cert.title}` : undefined}
                  className={`group flex h-full flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#111113] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.18] ${
                    cert.image ? 'cursor-pointer' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="truncate text-[#3B82F6]">{cert.issuer}</span>
                      <span className="shrink-0 text-[#71717A]">{cert.period}</span>
                    </div>
                    <h3 className="mt-2 line-clamp-2 text-base font-bold text-[#F5F5F7]">
                      {cert.title}
                    </h3>
                    <p className="mt-1.5 font-mono text-xs text-emerald-400">{cert.credential}</p>
                  </div>

                  {cert.image && (
                    <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0A0A]">
                      <img
                        src={cert.image}
                        alt={cert.imageAlt ?? cert.title}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-apple group-hover:scale-[1.02]"
                      />
                      <span className="absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0A0A0A]/85 text-[#F5F5F7] backdrop-blur-md">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  )}
                </div>
              </ParallaxLayer>
            ))}

            {PORTFOLIO_DATA.community.map((entry, idx) => {
              const openEntryCert = () => {
                if (!entry.image) return;
                setSelectedCert({
                  id: entry.id,
                  title: entry.org,
                  issuer: entry.role,
                  period: entry.period,
                  credential: entry.summary,
                  image: entry.image,
                  imageAlt: entry.imageAlt,
                });
              };

              return (
                <ParallaxLayer
                  key={entry.id}
                  range={idx === 0 ? [-35, 35] : [30, -30]}
                  className="h-full"
                >
                  <div
                    onClick={entry.image ? openEntryCert : undefined}
                    onKeyDown={
                      entry.image
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openEntryCert();
                            }
                          }
                        : undefined
                    }
                    tabIndex={entry.image ? 0 : undefined}
                    role={entry.image ? 'button' : undefined}
                    aria-label={entry.image ? `Inspect certificate for ${entry.org}` : undefined}
                    className={`group flex h-full flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#111113] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.18] ${
                      entry.image ? 'cursor-pointer' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#71717A]">
                        <span>{entry.location}</span>
                        <span>{entry.period}</span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-[#F5F5F7]">{entry.org}</h3>
                      <p className="mt-0.5 text-xs font-medium text-[#3B82F6]">{entry.role}</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{entry.summary}</p>
                    </div>

                    {entry.image ? (
                      <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0A0A]">
                        <img
                          src={entry.image}
                          alt={entry.imageAlt ?? entry.org}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-apple group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0A0A0A]/85 text-[#F5F5F7] backdrop-blur-md">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    ) : (
                      <div className="mt-4 flex aspect-[16/10] flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0A0A0A] p-4 font-mono">
                        <div className="flex items-center justify-between text-[11px] text-[#71717A]">
                          <span>Campus Collective</span>
                          <span className="text-emerald-400">Active</span>
                        </div>
                        <div className="text-xs font-medium text-[#F5F5F7]">
                          Symbiosis Institute of Technology · Pune
                        </div>
                        <div className="text-[11px] text-[#71717A]">
                          Student Athletics &amp; Community
                        </div>
                      </div>
                    )}
                  </div>
                </ParallaxLayer>
              );
            })}
          </div>
        </div>
      </div>

      {/* Certificate Lightbox */}
      <AnimatePresence>
        {selectedCert?.image && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedCert.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
          >
            <motion.div
              data-lenis-prevent
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl border border-white/[0.14] bg-[#111113] p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[#3B82F6]">
                    {selectedCert.issuer} · {selectedCert.period}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#F5F5F7]">{selectedCert.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  aria-label="Close certificate preview"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.05] text-[#F5F5F7] hover:bg-white/[0.12]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <img
                src={selectedCert.image}
                alt={selectedCert.imageAlt ?? selectedCert.title}
                className="w-full rounded-2xl border border-white/[0.08] object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
