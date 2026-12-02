import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

interface DragOrb {
  id: number;
  x: number;
  y: number;
  paletteIndex: number;
}

const DRAG_GRADIENTS = [
  'radial-gradient(circle, var(--drag-color-1) 0%, transparent 68%)',
  'radial-gradient(circle, var(--drag-color-2) 0%, transparent 68%)',
  'radial-gradient(circle, var(--drag-color-3) 0%, transparent 68%)',
];

/**
 * Cursor-following radial gradient backdrop with multi-color chromatic blooms on mouse drag.
 * Uses GPU-composited transforms and respects prefers-reduced-motion.
 */
export function AmbientGlow() {
  const prefersReduced = useReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const [isIdle, setIsIdle] = useState(true);
  const [dragOrbs, setDragOrbs] = useState<DragOrb[]>([]);

  const isDraggingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const lastSpawnRef = useRef(0);
  const orbIdRef = useRef(0);

  const rawX = useMotionValue(-320);
  const rawY = useMotionValue(-320);

  const x = useSpring(rawX, { stiffness: 130, damping: 26, mass: 0.8 });
  const y = useSpring(rawY, { stiffness: 130, damping: 26, mass: 0.8 });

  const trailX = useSpring(rawX, { stiffness: 65, damping: 24, mass: 1.2 });
  const trailY = useSpring(rawY, { stiffness: 65, damping: 24, mass: 1.2 });

  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const cornerDriftX = useTransform(smoothScroll, [0, 0.5, 1], ['-50%', '-35%', '-65%']);
  const cornerDriftY = useTransform(smoothScroll, [0, 1], [0, 160]);
  const cornerStyle: MotionStyle = prefersReduced ? {} : { x: cornerDriftX, y: cornerDriftY };

  useEffect(() => {
    if (prefersReduced) return;

    const scheduleIdle = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      setIsIdle(false);
      idleTimerRef.current = window.setTimeout(() => {
        if (!isDraggingRef.current) {
          setIsIdle(true);
        }
      }, 1100);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      isDraggingRef.current = true;
      setIsDragging(true);
      scheduleIdle();
      rawX.set(e.clientX - 320);
      rawY.set(e.clientY - 320);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      scheduleIdle();
      rawX.set(e.clientX - 320);
      rawY.set(e.clientY - 320);

      if (isDraggingRef.current) {
        const now = performance.now();
        if (now - lastSpawnRef.current >= 45) {
          lastSpawnRef.current = now;
          const id = ++orbIdRef.current;
          const nextOrb: DragOrb = {
            id,
            x: e.clientX - 180,
            y: e.clientY - 180,
            paletteIndex: id % DRAG_GRADIENTS.length,
          };

          setDragOrbs((prev) => [...prev.slice(-9), nextOrb]);
          window.setTimeout(() => {
            setDragOrbs((prev) => prev.filter((item) => item.id !== id));
          }, 900);
        }
      }
    };

    const stopDragging = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);
      scheduleIdle();
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', stopDragging, { passive: true });
    window.addEventListener('pointercancel', stopDragging, { passive: true });
    window.addEventListener('blur', stopDragging);

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopDragging);
      window.removeEventListener('pointercancel', stopDragging);
      window.removeEventListener('blur', stopDragging);
    };
  }, [prefersReduced, rawX, rawY]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Scroll-drifting editorial ambient corner bloom */}
      <motion.div
        style={{
          ...cornerStyle,
          background:
            'radial-gradient(ellipse at center, var(--drag-color-1) 0%, var(--drag-color-2) 45%, transparent 72%)',
        }}
        className="absolute -top-48 left-1/2 h-[540px] w-[920px] rounded-full opacity-60 blur-3xl will-change-transform"
      />

      {/* Primary cursor-reactive radial aura (breathes gently when cursor is idle) */}
      {!prefersReduced && (
        <>
          <motion.div
            animate={
              isDragging
                ? { scale: 1.18, opacity: 0.95 }
                : isIdle
                  ? { scale: [1, 1.15, 1], opacity: [0.55, 0.88, 0.55] }
                  : { scale: 1, opacity: 0.72 }
            }
            transition={
              isIdle && !isDragging
                ? { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute left-0 top-0 h-[640px] w-[640px] rounded-full will-change-transform"
            style={{
              x,
              y,
              background:
                'radial-gradient(circle at center, var(--accent-soft) 0%, transparent 65%)',
            }}
          />

          {/* Secondary slower chromatic aura (breathes when idle, intensifies on drag) */}
          <motion.div
            animate={
              isDragging
                ? { scale: 1.28, opacity: 0.9 }
                : isIdle
                  ? { scale: [0.94, 1.18, 0.94], opacity: [0.4, 0.82, 0.4] }
                  : { scale: 0.92, opacity: 0.45 }
            }
            transition={
              isIdle && !isDragging
                ? { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute left-0 top-0 h-[640px] w-[640px] rounded-full blur-2xl will-change-transform"
            style={{
              x: trailX,
              y: trailY,
              background:
                'radial-gradient(circle at 42% 45%, var(--drag-color-2) 0%, var(--drag-color-3) 38%, transparent 68%)',
            }}
          />

          {/* Fading multi-color orbs spawned along mouse drag path */}
          <AnimatePresence>
            {dragOrbs.map((orb) => (
              <motion.div
                key={orb.id}
                initial={{ opacity: 0.85, scale: 0.65 }}
                animate={{ opacity: 0, scale: 1.45 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="absolute left-0 top-0 h-[360px] w-[360px] rounded-full blur-2xl will-change-transform"
                style={{
                  x: orb.x,
                  y: orb.y,
                  background: DRAG_GRADIENTS[orb.paletteIndex],
                }}
              />
            ))}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
