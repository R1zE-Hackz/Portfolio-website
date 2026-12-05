import type { MockupKind, ProjectMedia } from '../data/portfolio';
import { ParallaxImage } from './ParallaxImage';

interface ProjectMockupProps {
  kind: MockupKind;
  media?: ProjectMedia;
  disableParallax?: boolean;
  interactive?: boolean;
}

const IMAGE_FALLBACKS: Partial<Record<MockupKind, { src: string; alt: string }>> = {
  'esp32-dj': {
    src: '/images/daw-hero.jpeg',
    alt: 'Standalone Embedded DAW hardware prototype',
  },
};

export function ProjectMockup({
  kind,
  media,
  disableParallax = false,
  interactive = false,
}: ProjectMockupProps) {
  if (interactive && media?.type === 'video') {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-black">
        <video
          key={media.src}
          src={media.src}
          aria-label={media.alt}
          controls
          autoPlay
          loop
          playsInline
          preload="none"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const imageAsset =
    media?.type === 'image' ? { src: media.src, alt: media.alt } : IMAGE_FALLBACKS[kind];

  if (imageAsset) {
    if (disableParallax) {
      return (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-[#111113]">
          <img
            src={imageAsset.src}
            alt={imageAsset.alt}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      );
    }

    return (
      <ParallaxImage
        src={imageAsset.src}
        alt={imageAsset.alt}
        className="border border-black/[0.06] bg-[#111113]"
      />
    );
  }

  if (kind === 'projgeo-vision') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F3EFE6] p-4 font-mono text-[10px] text-[#86868B] shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-black/[0.06] pb-2">
          <span className="font-medium text-[#1D1D1F]">projgeo // ransac_vp.py</span>
          <span className="rounded-full bg-[#0071E3]/10 px-2 py-0.5 text-[#0071E3]">
            0.916 AUC
          </span>
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-7 rounded-xl bg-[#EAE6DF] p-2.5">
            <svg viewBox="0 0 200 92" className="h-24 w-full" aria-hidden="true">
              <line x1="10" y1="78" x2="108" y2="34" stroke="#0071E3" strokeWidth="1.6" />
              <line x1="18" y1="86" x2="108" y2="34" stroke="#0071E3" strokeWidth="1.2" strokeOpacity="0.55" />
              <line x1="190" y1="74" x2="108" y2="34" stroke="#1D1D1F" strokeWidth="1.2" strokeOpacity="0.45" />
              <line x1="168" y1="86" x2="108" y2="34" stroke="#1D1D1F" strokeWidth="1.2" strokeOpacity="0.3" />
              <line x1="0" y1="34" x2="200" y2="34" stroke="#86868B" strokeOpacity="0.4" strokeDasharray="3 3" />
              <circle cx="108" cy="34" r="4" fill="#0071E3" />
              <text x="116" y="30" fill="#1D1D1F" fontSize="8">VP1</text>
            </svg>
          </div>
          <div className="col-span-5 flex flex-col justify-between rounded-xl bg-[#EAE6DF] p-2.5">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>atlanta_err</span>
                <span className="text-[#1D1D1F]">0.018 rad</span>
              </div>
              <div className="flex justify-between">
                <span>shadow_lp</span>
                <span className="text-emerald-600">consistent</span>
              </div>
              <div className="flex justify-between">
                <span>cv_auc</span>
                <span className="text-[#1D1D1F]">0.80 / 625</span>
              </div>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
              <div className="h-full w-[84%] rounded-full bg-[#0071E3]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'amr-logistics') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F3EFE6] p-4 font-mono text-[10px] text-[#86868B] shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-black/[0.06] pb-2">
          <span className="font-medium text-[#1D1D1F]">MODBUS TCP // 6-AMR FLEET</span>
          <span className="text-emerald-600">PLC SYNC OK</span>
        </div>
        <div className="rounded-xl bg-[#EAE6DF] p-3">
          <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
            <path
              d="M 16 60 Q 65 14, 115 38 T 204 20"
              fill="none"
              stroke="#0071E3"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <rect x="10" y="52" width="14" height="14" rx="3" fill="#0071E3" />
            <rect x="78" y="24" width="14" height="14" rx="3" fill="#1D1D1F" fillOpacity="0.8" />
            <rect x="148" y="34" width="14" height="14" rx="3" fill="#1D1D1F" fillOpacity="0.55" />
            <circle cx="198" cy="20" r="5" fill="none" stroke="#0071E3" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-black/[0.06] bg-[#F3EFE6] p-4 font-mono text-[10px] text-[#86868B] shadow-sm">
      <div className="mb-3 flex items-center justify-between border-b border-black/[0.06] pb-2">
        <span className="font-medium text-[#1D1D1F]">ROS // OMNIWHEEL_IK &amp; WAYPOINT_CTRL</span>
        <span className="text-emerald-600">GAZEBO · MUJOCO</span>
      </div>
      <div className="space-y-2 rounded-xl bg-[#EAE6DF] p-3">
        <div className="grid grid-cols-3 border-b border-black/[0.06] pb-1 text-[#86868B]">
          <span>node</span>
          <span>pipeline</span>
          <span className="text-right">state</span>
        </div>
        <div className="grid grid-cols-3 text-[#1D1D1F]">
          <span>/vision_station</span>
          <span className="text-[#86868B]">OpenCV Detect</span>
          <span className="text-right text-[#0071E3]">LOCKED</span>
        </div>
        <div className="grid grid-cols-3 text-[#1D1D1F]">
          <span>/omni_kinematics</span>
          <span className="text-[#86868B]">Inverse Vel</span>
          <span className="text-right text-[#0071E3]">60 Hz</span>
        </div>
        <div className="grid grid-cols-3 text-[#1D1D1F]">
          <span>/waypoint_nav</span>
          <span className="text-[#86868B]">Closed-Loop</span>
          <span className="text-right text-emerald-600">TRACKING</span>
        </div>
      </div>
    </div>
  );
}
