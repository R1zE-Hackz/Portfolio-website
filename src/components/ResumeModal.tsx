import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumeModal({ isOpen, onClose }: ResumeModalProps) {
  const prefersReduced = useReducedMotion();
  const { profile, experience, projects, skills, certifications, community } = PORTFOLIO_DATA;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Resume preview"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6 print:static print:bg-white print:p-0"
        >
          <motion.div
            data-lenis-prevent
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="resume-print-sheet relative max-h-[90vh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl bg-[#F3EFE6] p-6 text-[#1D1D1F] shadow-2xl sm:p-10 print:max-h-none print:overflow-visible print:rounded-none print:p-0 print:shadow-none"
          >
            {/* Top Toolbar (hidden when printing) */}
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-black/10 pb-4 print:hidden">
              <span className="font-mono text-xs uppercase tracking-widest text-[#86868B]">
                Resume Preview
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3] px-4 py-2 text-xs font-medium text-[#EAE6DF] transition-colors hover:bg-[#0077ED]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Save / Print PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAE6DF] text-[#1D1D1F] hover:bg-[#E5E5EA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Resume Header */}
            <div className="border-b border-black/15 pb-4 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#111111] uppercase">
                {profile.name}
              </h2>
              <p className="mt-1 text-xs text-[#4A4A48]">
                {profile.phone} | {profile.email} | {profile.location}
              </p>
            </div>

            {/* Experience & Education */}
            <div className="mt-5">
              <h3 className="border-b border-black/10 pb-1 text-xs font-bold uppercase tracking-widest text-[#111111]">
                Experience &amp; Education
              </h3>
              <div className="mt-3 space-y-3">
                {experience.map((item) => (
                  <div key={item.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-[#111111]">
                        {item.company} — <span className="font-semibold">{item.role}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-[#555555]">
                        {item.period}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#333333]">{item.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Skills */}
            <div className="mt-5">
              <h3 className="border-b border-black/10 pb-1 text-xs font-bold uppercase tracking-widest text-[#111111]">
                Technical Skills
              </h3>
              <div className="mt-2.5 space-y-1.5 text-xs text-[#333333]">
                {skills.map((group) => (
                  <div key={group.category}>
                    <span className="font-semibold text-[#111111]">{group.category}: </span>
                    <span>{group.items.map((i) => i.name).join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Projects */}
            <div className="mt-5">
              <h3 className="border-b border-black/10 pb-1 text-xs font-bold uppercase tracking-widest text-[#111111]">
                Key Projects
              </h3>
              <div className="mt-3 space-y-3">
                {projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-[#111111]">{proj.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-[#555555]">
                        {proj.tech.join(', ')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#333333]">
                      {proj.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications & Community */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h3 className="border-b border-black/10 pb-1 text-xs font-bold uppercase tracking-widest text-[#111111]">
                  Certifications
                </h3>
                {certifications.map((cert) => (
                  <div key={cert.id} className="mt-2 text-xs text-[#333333]">
                    <div className="font-semibold text-[#111111]">{cert.issuer}</div>
                    <div>{cert.title}</div>
                    <div className="font-mono text-[11px] text-[#555555]">{cert.credential}</div>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="border-b border-black/10 pb-1 text-xs font-bold uppercase tracking-widest text-[#111111]">
                  Community Engagement
                </h3>
                <div className="mt-2 space-y-1.5 text-xs text-[#333333]">
                  {community.map((entry) => (
                    <div key={entry.id}>
                      <span className="font-semibold text-[#111111]">{entry.org}</span> ({entry.role}) — {entry.summary}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
