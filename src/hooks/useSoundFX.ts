import { useCallback, useRef, useState } from 'react';

/**
 * Lightweight Web Audio API micro-click synthesizer (no external audio files).
 * Muted by default; only plays when explicitly enabled by the user.
 */
export function useSoundFX() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const playTick = useCallback(
    (pitch: 'soft' | 'crisp' = 'soft') => {
      if (!enabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(pitch === 'crisp' ? 920 : 640, now);
        osc.frequency.exponentialRampToValueAtTime(pitch === 'crisp' ? 320 : 210, now + 0.032);

        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.04);
      } catch {
        // Ignore audio context errors in restricted environments
      }
    },
    [enabled],
  );

  const toggleSound = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  return { soundEnabled: enabled, toggleSound, playTick };
}
