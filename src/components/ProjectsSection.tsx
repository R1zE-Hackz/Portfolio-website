import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import { AlertTriangle, ArrowUpRight, CheckCircle2, Github, Layers, Plus, X } from 'lucide-react';
import {
  PORTFOLIO_DATA,
  type AdditionalBuild,
  type ProjectItem,
} from '../data/portfolio';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';
import { HorizontalScrollTrack } from './HorizontalScrollTrack';
import { ParallaxLayer } from './ParallaxLayer';
import { ProjectMockup } from './ProjectMockup';

interface ProjectsSectionProps {
  onModalChange?: (open: boolean) => void;
  externalProjectId?: string | null;
  onClearExternalProject?: () => void;
  onPlayTick?: (pitch?: 'soft' | 'crisp') => void;
}

function ProjectCard({
  project,
  onSelect,
  horizontal = false,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem, triggerEl: HTMLElement | null) => void;
  horizontal?: boolean;
}) {
  const spotlightRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      !spotlightRef.current ||
      (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches)
    ) {
      return;
    }
    const rect = spotlightRef.current.getBoundingClientRect();
    spotlightRef.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    spotlightRef.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={spotlightRef}
      data-cursor="View"
      onMouseMove={handleMouseMove}
      onClick={(e) => onSelect(project, e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project, e.currentTarget);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open technical case study for ${project.title}`}
      className={`spring-card group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-[var(--project-card-border)] bg-[var(--project-card-bg)] p-7 shadow-[0_12px_36px_rgba(0,0,0,0.08)] hover:border-[#3B82F6]/35 sm:p-9 ${
        horizontal ? 'w-[540px] shrink-0' : 'w-full'
      }`}
    >
      <div
        aria-hidden="true"
        className="apple-spotlight-border pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--project-card-desc)]">
            {project.role} · {project.year}
          </p>
          <h3 className="mt-1.5 text-apple-h3 font-bold text-[var(--project-card-title)]">
            {project.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--project-card-desc)]">
            {project.summary}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--project-card-title)] transition-transform duration-300 group-hover:scale-105"
        >
          <Plus className="h-4 w-4" />
        </span>
      </div>

      <div className="relative z-10 mt-7">
        <ProjectMockup
          kind={project.mockup}
          media={project.media}
          disableParallax={horizontal}
        />
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded-full border border-[var(--project-card-border)] bg-[var(--glass-pill-bg)] px-3 py-1 text-[11px] font-medium text-[var(--project-card-title)]"
            >
              {t}
            </span>
          ))}
        </div>

        <span className="text-xs font-medium text-[#0071E3] group-hover:underline">
          Case Study →
        </span>
      </div>
    </div>
  );
}

export function ProjectsSection({
  onModalChange,
  externalProjectId,
  onClearExternalProject,
  onPlayTick,
}: ProjectsSectionProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const prefersReduced = useReducedMotion();

  const handleSelectProject = (project: ProjectItem, triggerEl: HTMLElement | null) => {
    onPlayTick?.('crisp');
    lastTriggerRef.current = triggerEl;
    setActiveGalleryIndex(0);
    setSelectedProject(project);
  };

  const handleSelectBuild = (build: AdditionalBuild, triggerEl: HTMLElement | null) => {
    if (!build.media) return;
    handleSelectProject(
      {
        id: build.id,
        title: build.title,
        year: 'Build',
        role: build.category,
        category: 'Robotics & PLC',
        summary: build.summary,
        description: build.description ?? build.summary,
        highlights: build.highlights ?? [],
        metrics: build.metrics ?? [],
        tech: build.tech,
        media: build.media,
        gallery: build.gallery,
        mockup: 'eyantra-ros',
      },
      triggerEl,
    );
  };

  const handleCloseModal = () => {
    onPlayTick?.('soft');
    setSelectedProject(null);
    onClearExternalProject?.();
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!externalProjectId) return;
    const match = PORTFOLIO_DATA.projects.find((p) => p.id === externalProjectId);
    if (match) {
      setActiveGalleryIndex(0);
      setSelectedProject(match);
    }
  }, [externalProjectId]);

  useEffect(() => {
    onModalChange?.(Boolean(selectedProject));
    if (selectedProject) {
      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    }
    return () => onModalChange?.(false);
  }, [selectedProject, onModalChange]);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlPaddingRight = document.documentElement.style.paddingRight;
    const prevBodyPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.paddingRight = prevHtmlPaddingRight;
      document.body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [selectedProject]);

  const activeModalMedia =
    selectedProject?.gallery?.[activeGalleryIndex] ?? selectedProject?.media;

  return (
    <section
      id="work"
      className="relative isolate bg-[#EAE4D8] py-28 text-[#1D1D1F] [contain:layout_paint] md:py-40"
    >
      <BackgroundParallaxLayer word="WORK" variant="light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-28 h-[460px] w-[820px] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
        }}
      />

      {/* Dedicated Un-Overlapping Section Header */}
      <div className="relative z-10 mx-auto mb-16 max-w-7xl px-6">
        <p className="font-mono text-xs uppercase tracking-widest text-[#0071E3]">
          Featured Systems
        </p>
        <h2 className="mt-2.5 text-apple-h2 font-bold text-[#1D1D1F]">
          Built to run in the real world.
        </h2>
        <p className="mt-3 max-w-xl text-base text-[#86868B]">
          Scroll to glide through computer vision diagnostics, Modbus TCP fleets, embedded DSP hardware, and ROS control systems.
        </p>
      </div>

      {/* Horizontal Scroll Track on Desktop (lg:) / Vertical Stack on Mobile (< lg) */}
      <div className="relative z-10 px-6 lg:px-0">
        <HorizontalScrollTrack
          heightClassName="lg:h-[260vh]"
          endPercent="-52%"
          mobileChildren={PORTFOLIO_DATA.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={handleSelectProject}
            />
          ))}
        >
          {PORTFOLIO_DATA.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              horizontal
              onSelect={handleSelectProject}
            />
          ))}
        </HorizontalScrollTrack>
      </div>

      {/* Additional Hardware & RPA Builds */}
      <div className="relative z-10 mx-auto mt-24 max-w-7xl px-6">
        <p className="mb-8 font-mono text-xs uppercase tracking-widest text-[#86868B]">
          Additional Hardware &amp; RPA Builds
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PORTFOLIO_DATA.additionalBuilds.map((build, idx) => {
            const hasMedia = Boolean(build.media);
            return (
              <ParallaxLayer
                key={build.id}
                range={idx % 2 === 0 ? [30, -30] : [-40, 40]}
              >
                <div
                  data-cursor={hasMedia ? 'View' : undefined}
                  onClick={hasMedia ? (e) => handleSelectBuild(build, e.currentTarget) : undefined}
                  onKeyDown={
                    hasMedia
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelectBuild(build, e.currentTarget);
                          }
                        }
                      : undefined
                  }
                  tabIndex={hasMedia ? 0 : undefined}
                  role={hasMedia ? 'button' : undefined}
                  aria-label={hasMedia ? `More details for ${build.title}` : undefined}
                  className={`group flex h-full flex-col justify-between rounded-3xl border border-black/[0.08] bg-[#F2EEE6] p-6 transition-transform duration-300 hover:-translate-y-1 ${
                    hasMedia ? 'cursor-pointer' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#0071E3]">
                        {build.category}
                      </span>
                      {hasMedia && (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1D1D1F] text-[#EAE6DF]">
                          <Plus className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#1D1D1F]">{build.title}</h3>
                    {build.media && (
                      <div className="mt-4">
                        <ProjectMockup kind="eyantra-ros" media={build.media} />
                      </div>
                    )}
                    <p className="mt-3 text-xs leading-relaxed text-[#86868B]">{build.summary}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {build.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#EAE4D8] px-2.5 py-0.5 text-[10px] font-medium text-[#1D1D1F]/75"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </ParallaxLayer>
            );
          })}
        </div>
      </div>

      {/* Engineering Deep-Dive Modal rendered via Portal to avoid transformed/contained ancestors */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="apple-modal-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={handleCloseModal}
                onWheel={(e) => e.stopPropagation()}
                className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-6"
              >
                <motion.div
                  data-lenis-prevent
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="spring-modal liquid-glass relative mx-auto my-auto max-h-[88vh] w-[92vw] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl p-6 text-[var(--glass-text-primary)] shadow-2xl sm:p-8"
                >
                  {/* Modal Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider text-[#3B82F6]">
                        {selectedProject.year} · {selectedProject.role}
                      </p>
                      <h3
                        id="apple-modal-title"
                        className="mt-1.5 text-apple-h3 font-bold text-[var(--glass-text-primary)]"
                      >
                        {selectedProject.title}
                      </h3>
                    </div>
                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={handleCloseModal}
                      aria-label="Close project details"
                      className="glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--glass-text-primary)] transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Landscape 2-Column Overview: Media Preview (Left) + Summary/Metrics/Stack (Right) */}
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
                    {/* Left Column: Media Preview, Gallery & Links */}
                    <div className="md:col-span-7">
                      <ProjectMockup
                        kind={selectedProject.mockup}
                        media={activeModalMedia}
                        disableParallax
                        interactive
                      />
                      {selectedProject.gallery && selectedProject.gallery.length > 1 && (
                        <div className="mt-3 grid grid-cols-4 gap-2.5">
                          {selectedProject.gallery.map((item, idx) => {
                            const isSelected = idx === activeGalleryIndex;
                            return (
                              <button
                                key={item.src}
                                type="button"
                                onClick={() => setActiveGalleryIndex(idx)}
                                aria-label={`View ${item.alt}`}
                                className={`overflow-hidden rounded-xl border transition-all ${
                                  isSelected
                                    ? 'border-[#0071E3] ring-2 ring-[#0071E3]/30'
                                    : 'border-black/10 opacity-70 hover:opacity-100'
                                }`}
                              >
                                {item.type === 'video' ? (
                                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#1D1D1F] font-mono text-[10px] uppercase text-[#EAE6DF]">
                                    Play Video
                                  </div>
                                ) : (
                                  <img
                                    src={item.src}
                                    alt={item.alt}
                                    className="aspect-[16/10] w-full object-cover"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {(selectedProject.githubUrl || selectedProject.liveUrl) && (
                        <div className="mt-4 flex flex-wrap items-center gap-2.5">
                          {selectedProject.liveUrl && (
                            <a
                              href={selectedProject.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="Open"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-medium text-[#EAE6DF] hover:bg-[#0077ED]"
                            >
                              <span>Live Demo</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {selectedProject.githubUrl && (
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="Open"
                              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-[var(--glass-text-primary)]"
                            >
                              <Github className="h-3.5 w-3.5" />
                              <span>View on GitHub</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Column: Summary, Key Metrics & Stack */}
                    <div className="space-y-5 md:col-span-5">
                      <p className="text-sm leading-relaxed text-[var(--glass-text-secondary)] sm:text-[15px]">
                        {selectedProject.description}
                      </p>

                      {selectedProject.metrics.length > 0 && (
                        <div className="grid grid-cols-3 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                          {selectedProject.metrics.map((metric) => (
                            <div
                              key={metric.label}
                              className="rounded-xl border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] p-3"
                            >
                              <div className="font-mono text-[10px] uppercase text-[var(--glass-text-secondary)]">
                                {metric.label}
                              </div>
                              <div className="mt-1 text-base font-bold text-[var(--glass-text-primary)]">
                                {metric.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1.5 border-t border-[var(--glass-pill-border)] pt-4">
                        {selectedProject.tech.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] px-3 py-1 text-[11px] font-medium text-[var(--glass-text-primary)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Secondary Details: Architecture, Challenge/Solution & Highlights */}
                  {(selectedProject.architecture?.length ||
                    (selectedProject.challenge && selectedProject.solution) ||
                    selectedProject.highlights.length > 0) && (
                    <div className="mt-6 space-y-5 border-t border-[var(--glass-pill-border)] pt-6">
                      {selectedProject.architecture && selectedProject.architecture.length > 0 && (
                        <div className="rounded-2xl border border-[var(--glass-pill-border)] bg-[var(--glass-pill-bg)] p-5">
                          <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--glass-text-primary)]">
                            <Layers className="h-4 w-4 text-[#3B82F6]" />
                            <span>System Architecture</span>
                          </div>
                          <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {selectedProject.architecture.map((step, i) => (
                              <li
                                key={step}
                                className="flex items-start gap-2.5 text-sm text-[var(--glass-text-secondary)]"
                              >
                                <span className="font-mono text-xs font-semibold text-[#3B82F6]">
                                  0{i + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      {selectedProject.challenge && selectedProject.solution && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4">
                            <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>What Broke</span>
                            </div>
                            <p className="text-xs leading-relaxed text-[var(--glass-text-secondary)]">
                              {selectedProject.challenge}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4">
                            <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>How I Fixed It</span>
                            </div>
                            <p className="text-xs leading-relaxed text-[var(--glass-text-secondary)]">
                              {selectedProject.solution}
                            </p>
                          </div>
                        </div>
                      )}

                      {selectedProject.highlights.length > 0 && (
                        <ul className="space-y-2">
                          {selectedProject.highlights.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--glass-text-secondary)]"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
