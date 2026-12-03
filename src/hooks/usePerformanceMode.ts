import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

type Listener = (lowPower: boolean) => void;

const listeners = new Set<Listener>();
let globalLowPower =
  typeof navigator !== 'undefined' &&
  typeof navigator.hardwareConcurrency === 'number' &&
  navigator.hardwareConcurrency <= 4;
let monitorStarted = false;

function notifyListeners() {
  for (const listener of listeners) {
    listener(globalLowPower);
  }
}

function startFpsMonitor() {
  if (monitorStarted || globalLowPower || typeof window === 'undefined') return;
  monitorStarted = true;

  let rafId = 0;
  let lastCheck = performance.now();
  let frames = 0;
  let lowFpsDuration = 0;

  const sample = (now: number) => {
    if (globalLowPower) return;

    if (document.visibilityState !== 'visible') {
      lastCheck = now;
      frames = 0;
      lowFpsDuration = 0;
      rafId = requestAnimationFrame(sample);
      return;
    }

    frames += 1;
    const elapsed = now - lastCheck;

    if (elapsed >= 500) {
      const fps = (frames * 1000) / elapsed;
      if (fps < 30) {
        lowFpsDuration += elapsed;
        if (lowFpsDuration >= 2000) {
          globalLowPower = true;
          notifyListeners();
          return;
        }
      } else {
        lowFpsDuration = 0;
      }
      frames = 0;
      lastCheck = now;
    }

    rafId = requestAnimationFrame(sample);
  };

  rafId = requestAnimationFrame(sample);

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      lastCheck = performance.now();
      frames = 0;
    }
  };

  document.addEventListener('visibilitychange', handleVisibility);

  // Stop monitoring automatically after 20s if FPS has been healthy to avoid idle RAF overhead.
  window.setTimeout(() => {
    if (!globalLowPower) {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    }
  }, 20000);
}

/**
 * Detects constrained hardware (`hardwareConcurrency <= 4`), sustained <30fps drops (2s+),
 * and `prefers-reduced-motion` so heavy background parallax and 3D mouse tilts can dial back automatically.
 */
export function usePerformanceMode() {
  const prefersReduced = Boolean(useReducedMotion());
  const [isLowPower, setIsLowPower] = useState(globalLowPower);

  useEffect(() => {
    listeners.add(setIsLowPower);
    if (!prefersReduced) {
      startFpsMonitor();
    }
    return () => {
      listeners.delete(setIsLowPower);
    };
  }, [prefersReduced]);

  return {
    isLowPower,
    prefersReduced,
    shouldReduceMotion: prefersReduced || isLowPower,
  };
}
