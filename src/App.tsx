import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  type MotionStyle,
} from 'framer-motion';
import { AboutSection } from './components/AboutSection';
import { AmbientGlow } from './components/AmbientGlow';
import { CommandPalette } from './components/CommandPalette';
import { ContactFooter } from './components/ContactFooter';
import { CustomCursor } from './components/CustomCursor';
import { ExperienceSection } from './components/ExperienceSection';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { SkillsSection } from './components/SkillsSection';
import { useSoundFX } from './hooks/useSoundFX';

export function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [externalProjectId, setExternalProjectId] = useState<string | null>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);
  const rawPullRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const reboundTimerRef = useRef<number | null>(null);
  const clearTransformTimerRef = useRef<number | null>(null);
  const { soundEnabled, toggleSound, playTick } = useSoundFX();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    mass: 0.4,
  });

  const progressStyle: MotionStyle = {
    scaleX,
    transformOrigin: 'left center',
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        playTick('crisp');
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [playTick]);

  const lockBodyScroll = isModalOpen || isPaletteOpen || isResumeOpen;

  useEffect(() => {
    if (lockBodyScroll) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [lockBodyScroll]);

  useEffect(() => {
    const clearTimers = () => {
      if (reboundTimerRef.current !== null) {
        window.clearTimeout(reboundTimerRef.current);
        reboundTimerRef.current = null;
      }
      if (clearTransformTimerRef.current !== null) {
        window.clearTimeout(clearTransformTimerRef.current);
        clearTransformTimerRef.current = null;
      }
    };

    const resetRebound = (immediate = false) => {
      rawPullRef.current = 0;
      const el = scrollContentRef.current;
      if (!el) return;
      if (immediate) {
        el.style.transition = '';
        el.style.transform = '';
        return;
      }
      el.style.transition = 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translateY(0px)';
      if (clearTransformTimerRef.current !== null) {
        window.clearTimeout(clearTransformTimerRef.current);
      }
      clearTransformTimerRef.current = window.setTimeout(() => {
        if (rawPullRef.current === 0 && scrollContentRef.current) {
          scrollContentRef.current.style.transition = '';
          scrollContentRef.current.style.transform = '';
        }
      }, 310);
    };

    if (lockBodyScroll || document.body.style.overflow === 'hidden') {
      clearTimers();
      resetRebound(true);
      return;
    }

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const scheduleRelease = () => {
      if (reboundTimerRef.current !== null) {
        window.clearTimeout(reboundTimerRef.current);
      }
      reboundTimerRef.current = window.setTimeout(() => resetRebound(false), 120);
    };

    const applyBoundaryPull = (direction: 1 | -1, deltaAmount: number) => {
      if (document.body.style.overflow === 'hidden') {
        resetRebound(true);
        return;
      }
      if (clearTransformTimerRef.current !== null) {
        window.clearTimeout(clearTransformTimerRef.current);
        clearTransformTimerRef.current = null;
      }
      const step = Math.max(10, Math.abs(deltaAmount) * 0.55);
      rawPullRef.current = Math.min(110, rawPullRef.current + step);
      const offset = Math.min(44, rawPullRef.current * 0.42);
      const el = scrollContentRef.current;
      if (el) {
        el.style.transition = 'transform 70ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = `translateY(${direction * offset}px)`;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const atTop = scrollTop <= 2 && e.deltaY < 0;
      const atBottom = scrollTop >= maxScroll - 4 && e.deltaY > 0;

      if (!atTop && !atBottom) {
        if (rawPullRef.current !== 0) resetRebound(false);
        return;
      }

      applyBoundaryPull(atTop ? 1 : -1, e.deltaY);
      scheduleRelease();
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      const deltaY = touchStartYRef.current - currentY;
      touchStartYRef.current = currentY;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const atTop = scrollTop <= 2 && deltaY < 0;
      const atBottom = scrollTop >= maxScroll - 4 && deltaY > 0;

      if (!atTop && !atBottom) {
        if (rawPullRef.current !== 0) resetRebound(false);
        return;
      }

      applyBoundaryPull(atTop ? 1 : -1, deltaY * 1.4);
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      if (rawPullRef.current !== 0) resetRebound(false);
    };

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollTop > 4 && scrollTop < maxScroll - 4 && rawPullRef.current !== 0) {
        resetRebound(true);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('pointerup', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('pointerup', handleTouchEnd);
      window.removeEventListener('scroll', handleScroll);
      clearTimers();
      resetRebound(true);
    };
  }, [lockBodyScroll]);

  const handleOpenProjectFromPalette = useCallback((projectId: string) => {
    setExternalProjectId(projectId);
  }, []);

  const handleClearExternalProject = useCallback(() => {
    setExternalProjectId(null);
  }, []);

  const handleOpenResume = useCallback(async () => {
    playTick('crisp');
    try {
      const res = await fetch('/resume.pdf', { method: 'HEAD' });
      const contentType = res.headers.get('content-type') ?? '';
      if (res.ok && contentType.includes('application/pdf')) {
        window.open('/resume.pdf', '_blank', 'noopener,noreferrer');
        return;
      }
    } catch {
      // Fallback to interactive resume viewer modal
    }
    setIsResumeOpen(true);
  }, [playTick]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#050505] text-[#EAE6DF]">
        {/* Entry Preloader (once per session, ~0.75s) */}
        <Preloader />

        {/* Top Scroll Progress Indicator */}
        <motion.div
          aria-hidden="true"
          style={progressStyle}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-[#3B82F6] will-change-transform"
        />

        {/* Cursor Effects (hidden when expanded project/resume modal is open) */}
        {!isModalOpen && !isResumeOpen && <AmbientGlow />}
        {!isModalOpen && !isResumeOpen && <CustomCursor />}

        <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />

        <CommandPalette
          isOpen={isPaletteOpen}
          onClose={() => setIsPaletteOpen(false)}
          onOpenProject={handleOpenProjectFromPalette}
          onOpenResume={handleOpenResume}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onPlayTick={playTick}
        />

        <Navbar
          onOpenPalette={() => setIsPaletteOpen(true)}
          onOpenResume={handleOpenResume}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onPlayTick={playTick}
        />

        <div ref={scrollContentRef} className="will-change-transform">
          <main className="relative pt-16">
            <Hero onOpenResume={handleOpenResume} />
            <AboutSection />
            <ProjectsSection
              onModalChange={setIsModalOpen}
              externalProjectId={externalProjectId}
              onClearExternalProject={handleClearExternalProject}
              onPlayTick={playTick}
            />
            <SkillsSection />
            <ExperienceSection onModalChange={setIsModalOpen} />
          </main>
          <ContactFooter onOpenResume={handleOpenResume} />
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
