import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from 'framer-motion';

import { usePerformanceMode } from '../hooks/usePerformanceMode';

interface DragOrb {
  id: number;
  x: number;
  y: number;
  paletteIndex: number;
}

const DRAG_GRADIENTS = [
  'radial-gradient(circle closest-side, var(--drag-color-1) 0%, transparent 100%)',
  'radial-gradient(circle closest-side, var(--drag-color-2) 0%, transparent 100%)',
  'radial-gradient(circle closest-side, var(--drag-color-3) 0%, transparent 100%)',
];

const CURSOR_AURA_SIZE = 280;
const CURSOR_AURA_OFFSET = CURSOR_AURA_SIZE / 2;

/**
 * Cursor-following radial gradient backdrop with multi-color chromatic blooms on mouse drag.
 * Uses GPU-composited transforms and respects prefers-reduced-motion.
 */
export function AmbientGlow() {
  const { prefersReduced, shouldReduceMotion } = usePerformanceMode();
  const [isDragging, setIsDragging] = useState(false);
  const [isIdle, setIsIdle] = useState(true);
  const [dragOrbs, setDragOrbs] = useState<DragOrb[]>([]);

  const isDraggingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const lastSpawnRef = useRef(0);
  const orbIdRef = useRef(0);

  const rawX = useMotionValue(-CURSOR_AURA_OFFSET);
  const rawY = useMotionValue(-CURSOR_AURA_OFFSET);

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
    if (shouldReduceMotion) return;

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
      rawX.set(e.clientX - CURSOR_AURA_OFFSET);
      rawY.set(e.clientY - CURSOR_AURA_OFFSET);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      scheduleIdle();
      rawX.set(e.clientX - CURSOR_AURA_OFFSET);
      rawY.set(e.clientY - CURSOR_AURA_OFFSET);

      if (isDraggingRef.current) {
        const now = performance.now();
        if (now - lastSpawnRef.current >= 45) {
          lastSpawnRef.current = now;
          const id = ++orbIdRef.current;
          const nextOrb: DragOrb = {
            id,
            x: e.clientX - 100,
            y: e.clientY - 100,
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
  }, [shouldReduceMotion, rawX, rawY]);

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
        className="absolute -top-48 left-1/2 h-[540px] w-[920px] rounded-full opacity-60"
      />

      {/* Primary cursor-reactive radial aura (breathes gently when cursor is idle) */}
      {!shouldReduceMotion && (
        <>
          <motion.div
            animate={
              isDragging
                ? { scale: 1.08, opacity: 0.65 }
                : isIdle
                  ? { scale: [1, 1.06, 1], opacity: [0.35, 0.55, 0.35] }
                  : { scale: 1, opacity: 0.45 }
            }
            transition={
              isIdle && !isDragging
                ? { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute left-0 top-0 h-[280px] w-[280px] rounded-full"
            style={{
              x,
              y,
              background:
                'radial-gradient(circle closest-side at center, var(--accent-soft) 0%, transparent 100%)',
            }}
          />

          {/* Secondary slower chromatic aura (breathes when idle, intensifies on drag) */}
          <motion.div
            animate={
              isDragging
                ? { scale: 1.12, opacity: 0.6 }
                : isIdle
                  ? { scale: [0.96, 1.06, 0.96], opacity: [0.25, 0.48, 0.25] }
                  : { scale: 0.96, opacity: 0.3 }
            }
            transition={
              isIdle && !isDragging
                ? { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute left-0 top-0 h-[280px] w-[280px] rounded-full"
            style={{
              x: trailX,
              y: trailY,
              background:
                'radial-gradient(circle closest-side at 45% 45%, var(--drag-color-2) 0%, var(--drag-color-3) 45%, transparent 100%)',
            }}
          />

          {/* Fading multi-color orbs spawned along mouse drag path */}
          <AnimatePresence>
            {dragOrbs.map((orb) => (
              <motion.div
                key={orb.id}
                initial={{ opacity: 0.65, scale: 0.65 }}
                animate={{ opacity: 0, scale: 1.2 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="absolute left-0 top-0 h-[200px] w-[200px] rounded-full"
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
