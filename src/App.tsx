import { useCallback, useEffect, useState } from 'react';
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

        <main className="relative">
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
    </MotionConfig>
  );
}

export default App;
