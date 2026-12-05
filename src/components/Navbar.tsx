import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { Command, FileText, Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  onOpenPalette: () => void;
  onOpenResume: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlayTick: (pitch?: 'soft' | 'crisp') => void;
}

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#work' },
  { label: 'Skills', href: '#capabilities' },
  { label: 'Experience', href: '#experience' },
];

export function Navbar({
  onOpenPalette,
  onOpenResume,
  soundEnabled,
  onToggleSound,
  onPlayTick,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });
  const { scrollY } = useScroll();
  const prefersReduced = useReducedMotion();

  const toggleTheme = () => {
    onPlayTick('soft');
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('portfolio-v2-theme', nextTheme);
    } catch {
      // Ignore storage errors
    }
  };

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 100);
    if (latest < 200) {
      setActiveHref('');
    }
  });

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.querySelector<HTMLElement>(item.href),
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: '-36% 0px -48% 0px', threshold: 0.01 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToHref = (e: React.MouseEvent<HTMLElement>, href: string) => {
    e.preventDefault();
    onPlayTick('soft');
    setMobileOpen(false);
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }
    const target = document.querySelector<HTMLElement>(href);
    target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <header
      className={`liquid-glass fixed inset-x-0 top-0 z-50 w-full border-x-0 border-t-0 transition-all duration-300 ${
        scrolled ? 'py-2' : 'py-3'
      }`}
    >
      <motion.nav
        aria-label="Primary navigation"
        initial={prefersReduced ? false : { y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        <a
          href="#top"
          onClick={(e) => scrollToHref(e, '#top')}
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#EAE6DF] transition-opacity hover:opacity-80"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.04] font-mono text-[10px] text-[#3B82F6]">
            {PORTFOLIO_DATA.profile.monogram}
          </span>
          <span>{PORTFOLIO_DATA.profile.name}</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => scrollToHref(e, item.href)}
                  className={`relative inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    isActive ? 'text-[#EAE6DF]' : 'text-[#A1A1AA] hover:text-[#F3EFE6]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="v2-nav-active-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 28 }
                      }
                      className="absolute inset-0 rounded-full border border-white/[0.14] bg-white/[0.08]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              onPlayTick('crisp');
              onOpenPalette();
            }}
            aria-label="Open command palette"
            className="hidden items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-[#F3EFE6] sm:inline-flex"
          >
            <Command className="h-3 w-3" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-[#F3EFE6]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#3B82F6]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound FX: On' : 'Sound FX: Muted'}
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:border-white/25 hover:text-[#F3EFE6]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#3B82F6]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenResume}
            data-cursor="Open"
            className="glass-pill hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#EAE6DF] transition-colors hover:border-white/25 sm:inline-flex"
          >
            <FileText className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Resume</span>
          </button>

          <MagneticButton
            as="a"
            href="#contact"
            onClick={(e) => scrollToHref(e, '#contact')}
            className="rounded-full bg-[#3B82F6] px-4 py-1.5 text-xs font-medium text-[#EAE6DF] transition-colors hover:bg-[#2563EB]"
          >
            Get in Touch
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-[#EAE6DF] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2 max-w-[920px] rounded-2xl border border-white/[0.1] bg-[#111113]/95 p-3 backdrop-blur-md lg:hidden"
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => scrollToHref(e, item.href)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#F3EFE6]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenResume();
                  }}
                  className="block w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-[#3B82F6] hover:bg-white/[0.05]"
                >
                  Resume PDF
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
