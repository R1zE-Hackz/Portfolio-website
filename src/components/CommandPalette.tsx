import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Command,
  Copy,
  FileDown,
  FolderGit2,
  Github,
  Linkedin,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProject: (projectId: string) => void;
  onOpenResume: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlayTick: (pitch?: 'soft' | 'crisp') => void;
}

interface PaletteItem {
  id: string;
  group: 'Navigate' | 'Projects' | 'Quick Actions';
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onOpenProject,
  onOpenResume,
  soundEnabled,
  onToggleSound,
  onPlayTick,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedToast, setCopiedToast] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const prefersReduced = useReducedMotion();

  const scrollToSection = (href: string) => {
    onClose();
    if (href === '#top') {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      return;
    }
    const target = document.querySelector<HTMLElement>(href);
    target?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      { id: 'nav-hero', group: 'Navigate', label: 'Hero', hint: 'Top', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#top') },
      { id: 'nav-about', group: 'Navigate', label: 'About & Story', hint: '#about', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#about') },
      { id: 'nav-work', group: 'Navigate', label: 'Projects', hint: '#work', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#work') },
      { id: 'nav-skills', group: 'Navigate', label: 'Skills & Stack', hint: '#capabilities', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#capabilities') },
      { id: 'nav-exp', group: 'Navigate', label: 'Experience & Timeline', hint: '#experience', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#experience') },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact', hint: '#contact', icon: <ArrowRight className="h-3.5 w-3.5" />, run: () => scrollToSection('#contact') },
    ];

    const projectItems: PaletteItem[] = PORTFOLIO_DATA.projects.map((p) => ({
      id: `proj-${p.id}`,
      group: 'Projects',
      label: p.title,
      hint: p.category,
      icon: <FolderGit2 className="h-3.5 w-3.5 text-[#3B82F6]" />,
      run: () => {
        onClose();
        onOpenProject(p.id);
      },
    }));

    const githubUrl = PORTFOLIO_DATA.socials.find((s) => s.icon === 'github')?.href ?? 'https://github.com/';
    const linkedinUrl = PORTFOLIO_DATA.socials.find((s) => s.icon === 'linkedin')?.href ?? 'https://linkedin.com/';

    const quickItems: PaletteItem[] = [
      {
        id: 'act-copy-email',
        group: 'Quick Actions',
        label: `Copy Email (${PORTFOLIO_DATA.profile.email})`,
        hint: 'Clipboard',
        icon: <Copy className="h-3.5 w-3.5" />,
        run: () => {
          void navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
          setCopiedToast(true);
          window.setTimeout(() => {
            setCopiedToast(false);
            onClose();
          }, 900);
        },
      },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Download Resume PDF',
        hint: 'Resume',
        icon: <FileDown className="h-3.5 w-3.5 text-[#3B82F6]" />,
        run: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'act-github',
        group: 'Quick Actions',
        label: 'Open GitHub',
        hint: 'External',
        icon: <Github className="h-3.5 w-3.5" />,
        run: () => {
          window.open(githubUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'act-linkedin',
        group: 'Quick Actions',
        label: 'Open LinkedIn',
        hint: 'External',
        icon: <Linkedin className="h-3.5 w-3.5" />,
        run: () => {
          window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'act-sound',
        group: 'Quick Actions',
        label: soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects',
        hint: soundEnabled ? 'On' : 'Muted',
        icon: soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#3B82F6]" /> : <VolumeX className="h-3.5 w-3.5" />,
        run: () => {
          onToggleSound();
        },
      },
    ];

    return [...navItems, ...projectItems, ...quickItems];
  }, [onClose, onOpenProject, onOpenResume, soundEnabled, onToggleSound]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        onPlayTick('crisp');
        filtered[activeIndex].run();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, activeIndex, onClose, onPlayTick]);

  const groups: PaletteItem['group'][] = ['Navigate', 'Projects', 'Quick Actions'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/70 px-4 pt-24 backdrop-blur-md sm:pt-32"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/[0.14] bg-[#111113]/95 text-[#F5F5F7] shadow-[0_32px_96px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
              <Search className="h-4 w-4 text-[#71717A]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, section, or project..."
                className="w-full bg-transparent text-sm text-[#F5F5F7] placeholder:text-[#71717A] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] text-[#A1A1AA] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Grouped Results */}
            <div className="max-h-[56vh] overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-[#71717A]">
                  No matching commands.
                </div>
              ) : (
                groups.map((groupName) => {
                  const groupItems = filtered.filter((item) => item.group === groupName);
                  if (groupItems.length === 0) return null;

                  return (
                    <div key={groupName} className="mb-3 last:mb-0">
                      <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#71717A]">
                        {groupName}
                      </div>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          const globalIdx = filtered.findIndex((f) => f.id === item.id);
                          const isSelected = globalIdx === activeIndex;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setActiveIndex(globalIdx)}
                              onClick={() => {
                                onPlayTick('crisp');
                                item.run();
                              }}
                              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                                isSelected
                                  ? 'bg-[#3B82F6]/20 text-white'
                                  : 'text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#F5F5F7]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5">
                                {item.icon}
                                <span className="font-medium">{item.label}</span>
                              </span>
                              <span className="font-mono text-[10px] text-[#71717A]">
                                {item.hint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Hints & Copy Toast */}
            <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 font-mono text-[10px] text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <Command className="h-3 w-3" />
                <span>↑↓ navigate · ↵ select · esc close</span>
              </span>

              <AnimatePresence>
                {copiedToast && (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="inline-flex items-center gap-1 text-emerald-400"
                  >
                    <Check className="h-3 w-3" />
                    <span>Email copied!</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
