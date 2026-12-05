import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type ConsoleMode = 'vision' | 'simulation' | 'industrial' | 'embedded';

interface ModeTab {
  id: ConsoleMode;
  title: string;
  subtitle: string;
  canvasLabel: string;
}

const MODE_TABS: ModeTab[] = [
  {
    id: 'vision',
    title: 'Vision & AI',
    subtitle: 'Python · OpenCV',
    canvasLabel: 'PERCEPTION // FEATURE TRACKER',
  },
  {
    id: 'simulation',
    title: 'Simulation',
    subtitle: 'ROS · Gazebo · Webots',
    canvasLabel: 'NAV2 // A* PATH PLANNER',
  },
  {
    id: 'industrial',
    title: 'Industrial',
    subtitle: 'PLC · Modbus TCP',
    canvasLabel: 'KINEMATICS // FABRIK IK SOLVER',
  },
  {
    id: 'embedded',
    title: 'Embedded',
    subtitle: 'ESP32-S3 · CAD',
    canvasLabel: 'ESP32-S3 // REAL-TIME SIGNAL & PWM',
  },
];

interface Point {
  x: number;
  y: number;
}

interface Keypoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const GRID_COLS = 20;
const GRID_ROWS = 9;
const OBSTACLES = new Set([
  '4,2', '4,3', '4,4', '5,4',
  '9,1', '9,2', '9,5', '9,6', '9,7',
  '14,2', '14,3', '14,4', '15,2',
  '12,6', '13,6',
]);

function solveFabrik(base: Point, target: Point, lengths: number[]): Point[] {
  const totalLen = lengths.reduce((a, b) => a + b, 0);
  const dx = target.x - base.x;
  const dy = target.y - base.y;
  const dist = Math.hypot(dx, dy);

  const joints: Point[] = [{ x: base.x, y: base.y }];
  for (let i = 0; i < lengths.length; i++) {
    const prev = joints[i];
    joints.push({ x: prev.x + lengths[i] * 0.7, y: prev.y - lengths[i] * 0.35 });
  }

  if (dist >= totalLen - 2) {
    const ux = dist > 0 ? dx / dist : 1;
    const uy = dist > 0 ? dy / dist : 0;
    for (let i = 0; i < lengths.length; i++) {
      joints[i + 1] = {
        x: joints[i].x + ux * lengths[i],
        y: joints[i].y + uy * lengths[i],
      };
    }
    return joints;
  }

  for (let iter = 0; iter < 8; iter++) {
    joints[joints.length - 1] = { x: target.x, y: target.y };
    for (let i = lengths.length - 1; i >= 0; i--) {
      const next = joints[i + 1];
      const cur = joints[i];
      const vx = cur.x - next.x;
      const vy = cur.y - next.y;
      const d = Math.hypot(vx, vy) || 1;
      joints[i] = {
        x: next.x + (vx / d) * lengths[i],
        y: next.y + (vy / d) * lengths[i],
      };
    }

    joints[0] = { x: base.x, y: base.y };
    for (let i = 0; i < lengths.length; i++) {
      const cur = joints[i];
      const next = joints[i + 1];
      const vx = next.x - cur.x;
      const vy = next.y - cur.y;
      const d = Math.hypot(vx, vy) || 1;
      joints[i + 1] = {
        x: cur.x + (vx / d) * lengths[i],
        y: cur.y + (vy / d) * lengths[i],
      };
    }
  }

  return joints;
}

function runAStar(
  start: { c: number; r: number },
  goal: { c: number; r: number },
): { path: { c: number; r: number }[]; evaluated: number } {
  const key = (c: number, r: number) => `${c},${r}`;
  if (OBSTACLES.has(key(goal.c, goal.r))) {
    return { path: [], evaluated: 0 };
  }

  const open: { c: number; r: number; g: number; f: number }[] = [
    {
      c: start.c,
      r: start.r,
      g: 0,
      f: Math.abs(goal.c - start.c) + Math.abs(goal.r - start.r),
    },
  ];
  const cameFrom = new Map<string, { c: number; r: number }>();
  const gScore = new Map<string, number>([[key(start.c, start.r), 0]]);
  const closed = new Set<string>();
  let evaluated = 0;

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const cKey = key(current.c, current.r);
    if (closed.has(cKey)) continue;
    closed.add(cKey);
    evaluated++;

    if (current.c === goal.c && current.r === goal.r) {
      const path: { c: number; r: number }[] = [];
      let cur: { c: number; r: number } | undefined = goal;
      while (cur) {
        path.unshift(cur);
        cur = cameFrom.get(key(cur.c, cur.r));
      }
      return { path, evaluated };
    }

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dc, dr] of dirs) {
      const nc = current.c + dc;
      const nr = current.r + dr;
      if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
      const nKey = key(nc, nr);
      if (OBSTACLES.has(nKey) || closed.has(nKey)) continue;

      const tentativeG = current.g + 1;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, { c: current.c, r: current.r });
        gScore.set(nKey, tentativeG);
        open.push({
          c: nc,
          r: nr,
          g: tentativeG,
          f: tentativeG + Math.abs(goal.c - nc) + Math.abs(goal.r - nr),
        });
      }
    }
  }

  return { path: [], evaluated };
}

export function SystemsMatrixConsole() {
  const [activeMode, setActiveMode] = useState<ConsoleMode>('industrial');
  const [hasInteracted, setHasInteracted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const telemetryRef = useRef<HTMLSpanElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);
  const modeRef = useRef<ConsoleMode>(activeMode);
  const prefersReduced = useReducedMotion();

  const pointerRef = useRef<{ hovering: boolean; x: number; y: number }>({
    hovering: false,
    x: 0.5,
    y: 0.5,
  });
  const targetNormRef = useRef<Point>({ x: 0.65, y: 0.45 });
  const isInViewRef = useRef(true);
  const keypointsRef = useRef<Keypoint[]>([]);
  const botPosRef = useRef<Point>({ x: 1, y: 4 });

  useEffect(() => {
    modeRef.current = activeMode;
  }, [activeMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = containerRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    if (keypointsRef.current.length === 0) {
      keypointsRef.current = Array.from({ length: 24 }, (_, idx) => ({
        x: ((idx * 37) % 100) / 100,
        y: ((idx * 53 + 17) % 100) / 100,
        vx: (idx % 2 === 0 ? 1 : -1) * (0.04 + (idx % 5) * 0.015),
        vy: (idx % 3 === 0 ? 1 : -1) * (0.03 + (idx % 4) * 0.012),
      }));
    }

    let width = wrapper.clientWidth;
    let height = wrapper.clientHeight;
    const gridCanvas = document.createElement('canvas');
    const gridCtx = gridCanvas.getContext('2d', { alpha: false });

    const rebuildGridCache = (dpr: number) => {
      gridCanvas.width = Math.max(1, Math.floor(width * dpr));
      gridCanvas.height = Math.max(1, Math.floor(height * dpr));
      if (!gridCtx) return;
      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gridCtx.fillStyle = '#080B10';
      gridCtx.fillRect(0, 0, width, height);

      gridCtx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      gridCtx.lineWidth = 1;
      const step = 32;
      gridCtx.beginPath();
      for (let x = step; x < width; x += step) {
        gridCtx.moveTo(x, 0);
        gridCtx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        gridCtx.moveTo(0, y);
        gridCtx.lineTo(width, y);
      }
      gridCtx.stroke();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = wrapper.clientWidth;
      height = wrapper.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildGridCache(dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();
    let lastHudUpdate = 0;
    let phase = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      phase += dt;

      // Update autonomous Lissajous or smooth pointer lerp
      const goalX = pointerRef.current.hovering
        ? pointerRef.current.x
        : 0.54 + Math.sin(phase * 0.9) * 0.24;
      const goalY = pointerRef.current.hovering
        ? pointerRef.current.y
        : 0.48 + Math.sin(phase * 1.8) * 0.22;

      const lerpFactor = prefersReduced ? 1 : 0.14;
      targetNormRef.current.x += (goalX - targetNormRef.current.x) * lerpFactor;
      targetNormRef.current.y += (goalY - targetNormRef.current.y) * lerpFactor;

      const tx = targetNormRef.current.x * width;
      const ty = targetNormRef.current.y * height;

      if (gridCtx) {
        ctx.drawImage(gridCanvas, 0, 0, width, height);
      } else {
        ctx.fillStyle = '#080B10';
        ctx.fillRect(0, 0, width, height);
      }

      const currentMode = modeRef.current;
      const shouldUpdateHud = now - lastHudUpdate >= 120;

      if (currentMode === 'industrial') {
        const base: Point = { x: width * 0.2, y: height * 0.82 };
        const segBase = Math.min(width, height) * 0.26;
        const lengths = [segBase * 1.05, segBase * 0.9, segBase * 0.72, segBase * 0.56];
        const joints = solveFabrik(base, { x: tx, y: ty }, lengths);

        // Subtle dashed trajectory arc
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.quadraticCurveTo(width * 0.48, height * 0.92, tx, ty);
        ctx.stroke();
        ctx.restore();

        // Target reticle
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tx, ty, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Robotic links (layered soft glow stroke + crisp core, zero shadowBlur)
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(joints[0].x, joints[0].y);
        for (let i = 1; i < joints.length; i++) {
          ctx.lineTo(joints[i].x, joints[i].y);
        }
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Joints
        for (let idx = 0; idx < joints.length; idx++) {
          const pt = joints[idx];
          ctx.fillStyle =
            idx === 0 ? '#EAE6DF' : idx === joints.length - 1 ? '#60A5FA' : '#3B82F6';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, idx === 0 ? 5.5 : 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        if (shouldUpdateHud && telemetryRef.current) {
          const angles = lengths.map((_, idx) => {
            const a = joints[idx];
            const b = joints[idx + 1];
            return Math.round((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI);
          });
          const end = joints[joints.length - 1];
          telemetryRef.current.textContent = `θ1:${angles[0]}° θ2:${angles[1]}° θ3:${angles[2]}° θ4:${angles[3]}° · (${Math.round(end.x)},${Math.round(end.y)})`;
        }
      } else if (currentMode === 'simulation') {
        const padX = 28;
        const padY = 36;
        const cellW = (width - padX * 2) / GRID_COLS;
        const cellH = (height - padY * 2) / GRID_ROWS;

        const startCell = { c: 1, r: 4 };
        const goalCell = {
          c: Math.max(0, Math.min(GRID_COLS - 1, Math.floor((tx - padX) / cellW))),
          r: Math.max(0, Math.min(GRID_ROWS - 1, Math.floor((ty - padY) / cellH))),
        };

        // Batched grid cell borders + obstacle fills
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let c = 0; c < GRID_COLS; c++) {
          for (let r = 0; r < GRID_ROWS; r++) {
            if (!OBSTACLES.has(`${c},${r}`)) {
              ctx.rect(padX + c * cellW, padY + r * cellH, cellW, cellH);
            }
          }
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        for (const obs of OBSTACLES) {
          const [cStr, rStr] = obs.split(',');
          const c = Number(cStr);
          const r = Number(rStr);
          ctx.rect(padX + c * cellW + 2, padY + r * cellH + 2, cellW - 4, cellH - 4);
        }
        ctx.fill();

        const { path, evaluated } = runAStar(startCell, goalCell);

        if (path.length > 1) {
          ctx.beginPath();
          path.forEach((node, idx) => {
            const cx = padX + (node.c + 0.5) * cellW;
            const cy = padY + (node.r + 0.5) * cellH;
            if (idx === 0) ctx.moveTo(cx, cy);
            else ctx.lineTo(cx, cy);
          });
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.strokeStyle = '#3B82F6';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Glide AMR bot smoothly along path
          const segFloat = (phase * 2.2) % Math.max(1, path.length - 1);
          const idxA = Math.floor(segFloat);
          const idxB = Math.min(path.length - 1, idxA + 1);
          const frac = segFloat - idxA;
          botPosRef.current.x = path[idxA].c + (path[idxB].c - path[idxA].c) * frac;
          botPosRef.current.y = path[idxA].r + (path[idxB].r - path[idxA].r) * frac;
        }

        const botX = padX + (botPosRef.current.x + 0.5) * cellW;
        const botY = padY + (botPosRef.current.y + 0.5) * cellH;
        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        ctx.arc(botX, botY, 6, 0, Math.PI * 2);
        ctx.fill();

        const gx = padX + (goalCell.c + 0.5) * cellW;
        const gy = padY + (goalCell.r + 0.5) * cellH;
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(gx, gy, 7, 0, Math.PI * 2);
        ctx.stroke();

        if (shouldUpdateHud && telemetryRef.current) {
          telemetryRef.current.textContent = `NODES:${evaluated} · PATH:${path.length} · STATUS:${path.length > 0 ? 'LOCKED' : 'BLOCKED'}`;
        }
      } else if (currentMode === 'vision') {
        const pts = keypointsRef.current;
        for (let i = 0; i < pts.length; i++) {
          const kp = pts[i];
          if (!prefersReduced) {
            kp.x += kp.vx * dt;
            kp.y += kp.vy * dt;
            if (kp.x < 0.06 || kp.x > 0.94) kp.vx *= -1;
            if (kp.y < 0.14 || kp.y > 0.88) kp.vy *= -1;
          }
        }

        // Batched nearest-neighbor triangulation vectors near cursor
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        const activePts: Point[] = [];
        const idlePts: Point[] = [];
        for (let i = 0; i < pts.length; i++) {
          const px = pts[i].x * width;
          const py = pts[i].y * height;
          if (Math.hypot(px - tx, py - ty) < 115) {
            ctx.moveTo(tx, ty);
            ctx.lineTo(px, py);
            activePts.push({ x: px, y: py });
          } else {
            idlePts.push({ x: px, y: py });
          }
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        for (let i = 0; i < idlePts.length; i++) {
          ctx.moveTo(idlePts[i].x + 2, idlePts[i].y);
          ctx.arc(idlePts[i].x, idlePts[i].y, 2, 0, Math.PI * 2);
        }
        ctx.fill();

        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        for (let i = 0; i < activePts.length; i++) {
          ctx.moveTo(activePts[i].x + 3, activePts[i].y);
          ctx.arc(activePts[i].x, activePts[i].y, 3, 0, Math.PI * 2);
        }
        ctx.fill();

        // Tracked bounding box with corner brackets
        const bw = 74;
        const bh = 54;
        const bx = tx - bw / 2;
        const by = ty - bh / 2;
        const cLen = 12;

        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, by + cLen);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + cLen, by);
        ctx.moveTo(bx + bw - cLen, by);
        ctx.lineTo(bx + bw, by);
        ctx.lineTo(bx + bw, by + cLen);
        ctx.moveTo(bx, by + bh - cLen);
        ctx.lineTo(bx, by + bh);
        ctx.lineTo(bx + cLen, by + bh);
        ctx.moveTo(bx + bw - cLen, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.lineTo(bx + bw, by + bh - cLen);
        ctx.stroke();

        if (shouldUpdateHud && telemetryRef.current) {
          telemetryRef.current.textContent = `CONF:98.4% · [${Math.round(bx)}, ${Math.round(by)}, ${bw}, ${bh}]`;
        }
      } else {
        // Embedded Dual-Channel Oscilloscope & PWM
        const freq = 1.5 + targetNormRef.current.x * 5.5;
        const amp = (1 - targetNormRef.current.y) * (height * 0.24) + 12;
        const duty = Math.max(0.15, Math.min(0.85, 1 - targetNormRef.current.y));

        // Sine / Sensor trace (layered stroke glow + crisp core)
        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const normX = x / width;
          const y = height * 0.36 + Math.sin(normX * freq * Math.PI * 2 - phase * 4) * amp * 0.7;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Square-wave PWM trace
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const periodPx = Math.max(28, width / freq);
        const shift = (phase * 90) % periodPx;
        for (let x = 0; x <= width; x += 2) {
          const local = ((x + shift) % periodPx) / periodPx;
          const high = local < duty;
          const y = high ? height * 0.64 : height * 0.8;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        if (shouldUpdateHud && telemetryRef.current) {
          telemetryRef.current.textContent = `FREQ:${(freq * 120).toFixed(0)}Hz · DUTY:${Math.round(duty * 100)}% · LAT:1.2ms`;
        }
      }

      if (shouldUpdateHud) {
        lastHudUpdate = now;
        if (dt > 0 && fpsRef.current) {
          fpsRef.current.textContent = `${Math.min(60, Math.round(1 / dt)).toFixed(1)} FPS`;
        }
      }
    };

    const stopLoop = () => {
      if (!isRunning) return;
      isRunning = false;
      cancelAnimationFrame(rafId);
    };

    const loop = (now: number) => {
      if (!isRunning) return;
      drawFrame(now);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(loop);
      } else {
        isRunning = false;
      }
    };

    const startLoop = () => {
      if (isRunning) return;
      if (!isInViewRef.current || document.visibilityState !== 'visible') return;
      isRunning = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isInViewRef.current = visible;
        if (visible && document.visibilityState === 'visible') {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(wrapper);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isInViewRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [prefersReduced]);

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current.hovering = true;
    pointerRef.current.x = Math.max(0.06, Math.min(0.94, (clientX - rect.left) / rect.width));
    pointerRef.current.y = Math.max(0.12, Math.min(0.88, (clientY - rect.top) / rect.height));
    if (!hasInteracted) setHasInteracted(true);
  };

  const activeTabInfo = MODE_TABS.find((t) => t.id === activeMode) ?? MODE_TABS[2];

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#080B10] p-4 sm:p-6">
      {/* Top HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3 font-mono text-[11px]">
        <span className="inline-flex items-center gap-2 text-[#EAE6DF]">
          <span className="relative flex h-2 w-2">
            {!prefersReduced && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3B82F6] opacity-75" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3B82F6]" />
          </span>
          <span>SYSTEMS_MATRIX // CONTROL &amp; PERCEPTION</span>
        </span>

        <span className="inline-flex items-center gap-2 text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>PUNE, IN • AVAILABLE FOR ROLES</span>
        </span>
      </div>

      {/* Interactive High-DPI Canvas Viewport */}
      <div
        ref={containerRef}
        onMouseMove={(e) => updatePointer(e.clientX, e.clientY)}
        onMouseLeave={() => {
          pointerRef.current.hovering = false;
        }}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          if (touch) updatePointer(touch.clientX, touch.clientY);
        }}
        onTouchEnd={() => {
          pointerRef.current.hovering = false;
        }}
        className="relative my-4 h-52 w-full cursor-crosshair overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0F17] sm:h-60"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Top-left Active Simulation Label */}
        <div className="pointer-events-none absolute left-3 top-2.5 font-mono text-[10px] tracking-wider text-[#A1A1AA]">
          {activeTabInfo.canvasLabel}
        </div>

        {/* Top-right Subtle Interaction Hint */}
        {!hasInteracted && (
          <div className="pointer-events-none absolute right-3 top-2.5 font-mono text-[10px] tracking-wider text-white/40">
            MOVE CURSOR TO INTERACT
          </div>
        )}

        {/* Bottom-right Live Telemetry Readout */}
        <div className="pointer-events-none absolute bottom-2.5 right-3 flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#A1A1AA]">
          <span ref={telemetryRef} className="text-[#60A5FA]">
            θ1:0° θ2:0° θ3:0° θ4:0°
          </span>
          <span ref={fpsRef} className="text-[#71717A]">
            60.0 FPS
          </span>
        </div>
      </div>

      {/* 4 Interactive Mode Switcher Cards */}
      <div className="grid grid-cols-2 gap-3 text-left font-mono text-xs sm:grid-cols-4">
        {MODE_TABS.map((tab) => {
          const isActive = activeMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMode(tab.id)}
              className={`relative overflow-hidden rounded-xl border p-3 text-left transition-all ${
                isActive
                  ? 'border-[#3B82F6]/70 bg-[#3B82F6]/[0.1] shadow-[0_0_24px_rgba(59,130,246,0.18)]'
                  : 'border-white/[0.07] bg-white/[0.025] hover:border-white/[0.18]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="systems-matrix-active-tab"
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 360, damping: 28 }
                  }
                  className="absolute inset-x-3 top-0 h-[2px] rounded-full bg-[#3B82F6]"
                />
              )}
              <div className="text-[10px] uppercase text-[#71717A]">{tab.title}</div>
              <div className={`mt-1 font-medium ${isActive ? 'text-[#EAE6DF]' : 'text-[#EAE6DF]'}`}>
                {tab.subtitle}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
