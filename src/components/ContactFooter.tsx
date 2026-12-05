import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowUp,
  Check,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { BackgroundParallaxLayer } from './BackgroundParallaxLayer';
import { MagneticButton } from './MagneticButton';

const WEB3FORMS_ACCESS_KEY: string = '092cb041-6730-4c9c-a501-49ff65cecb3a';

interface EngagementTrack {
  id: string;
  label: string;
  headline: string;
  detail: string;
  stack: string;
}

const ENGAGEMENT_TRACKS: EngagementTrack[] = [
  {
    id: 'robotics',
    label: 'Robotics & PLC',
    headline: 'Autonomous fleets, ROS control & industrial PLCs.',
    detail:
      'Available for robotics engineering internships and automation roles spanning Webots/Gazebo simulation, Modbus TCP, TIA Portal, and ABU Robocon mechanical CAD.',
    stack: 'ROS · Gazebo · Webots · Modbus TCP · TIA Portal',
  },
  {
    id: 'vision',
    label: 'Vision & AI',
    headline: 'Projective geometry, OpenCV & applied ML.',
    detail:
      'Building diagnostic computer vision pipelines, RANSAC estimators, and interactive Streamlit evaluation tools with rigorous test coverage.',
    stack: 'Python · OpenCV · RANSAC · Random Forest · Streamlit',
  },
  {
    id: 'embedded',
    label: 'Embedded Systems',
    headline: 'Bare-metal firmware, DSP & custom hardware.',
    detail:
      'Engineering responsive ESP32-S3, Arduino, and Raspberry Pi prototypes with I2S audio synthesis, OLED telemetry, and sensor-driven actuation.',
    stack: 'ESP32-S3 · Embedded C++ · I2S DAC · Arduino · CAD',
  },
];

const PARALLAX_SPRING = { stiffness: 85, damping: 26, mass: 0.4 };

interface ContactFooterProps {
  onOpenResume: () => void;
}

export function ContactFooter({ onOpenResume }: ContactFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const [selectedTrack, setSelectedTrack] = useState(ENGAGEMENT_TRACKS[0].id);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formFeedback, setFormFeedback] = useState('');

  const prefersReduced = useReducedMotion();
  const { profile, socials } = PORTFOLIO_DATA;

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start 95%', 'start 45%'],
  });
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const headlineScale = useTransform(smoothProgress, [0, 1], [0.9, 1]);
  const headlineOpacity = useTransform(smoothProgress, [0, 1], [0.3, 1]);

  const headlineStyle: MotionStyle = prefersReduced
    ? {}
    : { scale: headlineScale, opacity: headlineOpacity };

  const activeTrack =
    ENGAGEMENT_TRACKS.find((t) => t.id === selectedTrack) ?? ENGAGEMENT_TRACKS[0];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (WEB3FORMS_ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY') {
      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      setFormState('success');
      setFormFeedback('Opening your mail client with your pre-filled message...');
      setName('');
      setEmail('');
      setMessage('');
      return;
    }

    setFormState('loading');
    setFormFeedback('');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name,
          email,
          message,
          subject: `Portfolio inquiry from ${name}`,
        }),
      });

      const data = (await response.json()) as { success?: boolean; message?: string };
      if (response.ok && data.success) {
        setFormState('success');
        setFormFeedback('Message sent! I will get back to you soon.');
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setFormState('error');
        setFormFeedback(data.message ?? 'Could not send message. Please try emailing directly.');
      }
    } catch {
      setFormState('error');
      setFormFeedback('Network error. Please copy the email above or use your mail client.');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="relative isolate z-10 bg-black px-6 py-32 text-[#EAE6DF] [contain:layout_paint]"
    >
      <BackgroundParallaxLayer word="CONTACT" variant="dark" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="flex flex-col items-center text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[#3B82F6]">
            Let&apos;s Connect
          </p>

          <motion.h2
            style={headlineStyle}
            className="mt-4 max-w-4xl text-apple-hero font-bold text-[#EAE6DF]"
          >
            Let&apos;s build something together.
          </motion.h2>

          {/* Segmented Pill Selector */}
          <div className="mt-12 inline-flex flex-wrap justify-center gap-1 rounded-full border border-white/[0.1] bg-[#111113]/95 p-1.5">
            {ENGAGEMENT_TRACKS.map((track) => {
              const isSelected = track.id === selectedTrack;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedTrack(track.id)}
                  className={`relative rounded-full px-5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                    isSelected ? 'text-[#050505]' : 'text-[#A1A1AA] hover:text-[#F3EFE6]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="footer-selector-pill"
                      transition={
                        prefersReduced
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 360, damping: 28 }
                      }
                      className="absolute inset-0 rounded-full bg-[#EAE6DF]"
                    />
                  )}
                  <span className="relative z-10">{track.label}</span>
                </button>
              );
            })}
          </div>

          {/* Animated Track Details */}
          <div className="mt-8 min-h-[120px] max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack.id}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <h3 className="text-xl font-semibold text-[#EAE6DF] sm:text-2xl">
                  {activeTrack.headline}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                  {activeTrack.detail}
                </p>
                <p className="mt-3 font-mono text-xs text-[#3B82F6]">{activeTrack.stack}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Magnetic Contact Pills + Resume */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <div data-cursor="Copy">
              <MagneticButton
                onClick={handleCopyEmail}
                ariaLabel={`Copy email address ${profile.email}`}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#3B82F6] px-6 py-3.5 text-sm font-medium text-[#EAE6DF] transition-colors hover:bg-[#2563EB]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.span
                      key="copied"
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4 text-emerald-300" />
                      <span>Copied!</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="email"
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.85 }}
                      className="inline-flex items-center gap-2.5"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{profile.email}</span>
                      <Copy className="h-3.5 w-3.5 opacity-80" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </MagneticButton>
            </div>

            <div data-cursor="Open">
              <MagneticButton
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-[#EAE6DF] transition-colors hover:bg-white/[0.1]"
              >
                <FileDown className="h-4 w-4 text-[#3B82F6]" />
                <span>View / Download Resume</span>
              </MagneticButton>
            </div>
          </div>

          {/* Minimal Web3Forms Contact Form */}
          <form
            onSubmit={handleFormSubmit}
            className="mt-12 w-full max-w-xl rounded-3xl border border-white/[0.1] bg-[#111113]/95 p-6 text-left sm:p-8"
          >
            <div className="mb-4 font-mono text-xs uppercase tracking-widest text-[#A1A1AA]">
              Send a Direct Message
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-xs text-[#A1A1AA]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050505] px-4 py-2.5 text-sm text-[#EAE6DF] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-xs text-[#A1A1AA]">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#050505] px-4 py-2.5 text-sm text-[#EAE6DF] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="contact-message" className="mb-1.5 block text-xs text-[#A1A1AA]">
                Message
              </label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your robotics, vision, or embedded systems project..."
                className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#050505] px-4 py-2.5 text-sm text-[#EAE6DF] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={formState === 'loading'}
                className="inline-flex items-center gap-2 rounded-full bg-[#EAE6DF] px-5 py-2.5 text-xs font-semibold text-[#050505] transition-colors hover:bg-[#F3EFE6] disabled:opacity-60"
              >
                {formState === 'loading' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : formState === 'success' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Sent</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Send Message</span>
                  </>
                )}
              </button>

              {formFeedback && (
                <p
                  className={`flex items-center gap-1.5 text-xs ${
                    formState === 'success' ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {formState === 'error' && <AlertCircle className="h-3.5 w-3.5 shrink-0" />}
                  <span>{formFeedback}</span>
                </p>
              )}
            </div>
          </form>

          {/* Magnetic Social Links */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {socials.map((social) => (
              <div key={social.label} data-cursor="Open">
                <MagneticButton
                  as="a"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/[0.15] bg-white/[0.02] px-4 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-white/35 hover:text-[#F3EFE6]"
                >
                  {social.icon === 'github' ? (
                    <Github className="h-3.5 w-3.5" />
                  ) : (
                    <Linkedin className="h-3.5 w-3.5" />
                  )}
                  <span>{social.label}</span>
                </MagneticButton>
              </div>
            ))}
          </div>
        </div>

        {/* Minimal Footer Bottom */}
        <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 font-mono text-xs text-[#71717A] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.location} · {profile.phone} · Made with Generative AI
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-[#A1A1AA] transition-colors hover:text-[#F3EFE6]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
