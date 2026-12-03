<div align="center">

<!-- Header Banner / Title -->
<h1>⚡ Arnav Vadhera — Engineering Portfolio</h1>

<p>
  <strong>Robotics • Embedded Systems • Computer Vision • Industrial Automation</strong>
</p>

<p>
  A scroll-choreographed, hardware-inspired portfolio featuring multi-axis parallax motion, a live interactive HTML5 Canvas robotics console, engineering case-study modals, and tactile UI micro-interactions.
</p>

<!-- Primary Live & Repo Badges -->
<p>
  <a href="https://arnav-vadhera-portfolio.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/Live_Demo-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
  </a>
  <a href="https://github.com/R1zE-Hackz/Portfolio-website-v1/commits/main">
    <img src="https://img.shields.io/github/last-commit/R1zE-Hackz/Portfolio-website-v1?style=for-the-badge&color=10B981&logo=github" alt="Last Commit" />
  </a>
  <a href="https://github.com/R1zE-Hackz/Portfolio-website-v1">
    <img src="https://img.shields.io/github/repo-size/R1zE-Hackz/Portfolio-website-v1?style=for-the-badge&color=3B82F6" alt="Repo Size" />
  </a>
</p>

<!-- Tech Stack Color Badges -->
<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/HTML5_Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5 Canvas" />
  <img src="https://img.shields.io/badge/Web_Audio_API-7C3AED?style=for-the-badge" alt="Web Audio API" />
</p>

<br />

<!-- Preview Image (Uses your existing OG preview or add a screenshot to public/) -->
<img src="public/og-preview.png" alt="Portfolio Preview" width="100%" />

</div>

---

> [!TIP]
> Press **`Ctrl + K`** (or **`Cmd + K`** on macOS) anywhere on the live site to open the keyboard command palette for instant navigation, project modals, resume download, and sound FX controls.

---

## 🎛️ Interactive `SYSTEMS_MATRIX` Hero Console

Instead of a static hero graphic, the landing console runs a high-DPI (`devicePixelRatio`), 60fps HTML5 `<canvas>` engine with autonomous idle trajectories, smooth cursor tracking, and `IntersectionObserver` auto-pausing off-screen.

| Mode Tab | Domain Stack | Live Simulation | Real-Time Telemetry |
| :--- | :--- | :--- | :--- |
| **`INDUSTRIAL`** *(Default)* | `PLC` • `Modbus TCP` | **4-Link FABRIK IK Solver** — Robotic arm reaching dynamically toward the cursor | Joint angles (`θ1–θ4`), End-Effector `(X, Y)` |
| **`SIMULATION`** | `ROS` • `Gazebo` • `Webots` | **A\* AMR Path Planner** — Dynamic obstacle-avoiding grid navigation | Nodes evaluated, Path length, Lock status |
| **`VISION & AI`** | `Python` • `OpenCV` | **Feature Keypoint Tracker** — Triangulation mesh & CV bounding-box lock | Confidence (`%`), Bounding box `[x, y, w, h]` |
| **`EMBEDDED`** | `ESP32-S3` • `CAD` | **Dual-Channel Oscilloscope** — Interactive sine wave + PWM trace | Frequency (`Hz`), Duty cycle (`%`), Latency |

---

## ✨ Core Features & Motion Architecture

### 🎞️ Multi-Axis Parallax System (Zero-Overlap Design)
* **`<ParallaxImage>`** — Clipped inner-frame scrubbing (`scale` + `y` offset) for depth without layout collision.
* **`<BackgroundParallaxLayer>`** — Deep-field ambient radial glows and oversized watermark typography traveling at differential speeds.
* **`<HorizontalScrollTrack>`** — Vertical scroll mapped to horizontal project-card gliding on desktop, collapsing cleanly to a vertical stack on mobile.
* **Sticky Scrollytelling** — Mutually exclusive scroll opacity windows in the About section and a scroll-drawn `scaleY` timeline track in Experience.

### 🧩 High-Craft Micro-Interactions
* **Engineering Case-Study Modals** — Structured project breakdowns featuring key metrics, system architecture, and *"What Broke & How I Fixed It"* troubleshooting callouts.
* **Command Palette (`Ctrl + K`)** — Fuzzy-searchable modal with full keyboard navigation (`↑`, `↓`, `Enter`, `Esc`).
* **Context-Aware Custom Cursor** — Spring-driven cursor pill (`"View"`, `"Open"`, `"Copy"`) automatically disabled on touch devices and reduced-motion setups.
* **Synthesized Tactile Audio** — Pure Web Audio API mechanical micro-clicks (zero `.mp3` overhead), muted by default with a navbar toggle.
* **Contact & Resume Flow** — One-click copyable email, direct `/resume.pdf` viewer/download, and a serverless **Web3Forms** message form.

---

## 🎨 Design System & Color Palette

| Role | Color Swatch | Usage |
| :--- | :--- | :--- |
| **Obsidian Base** | ![#050505](https://img.shields.io/badge/%23050505-050505?style=for-the-badge) | Primary page canvas & section backdrops |
| **Console Surface** | ![#0B0F17](https://img.shields.io/badge/%230B0F17-0B0F17?style=for-the-badge) | Hardware HUD viewport & elevated cards |
| **Electric Blue** | ![#3B82F6](https://img.shields.io/badge/%233B82F6-3B82F6?style=for-the-badge) | Canvas traces, active borders & primary accents |
| **Signal Emerald** | ![#10B981](https://img.shields.io/badge/%2310B981-10B981?style=for-the-badge) | Live availability & telemetry lock indicators |
| **Primary Text** | ![#F5F5F7](https://img.shields.io/badge/%23F5F5F7-F5F5F7?style=for-the-badge) | Headlines & high-contrast body typography |
| **Muted Slate** | ![#86868B](https://img.shields.io/badge/%2386868B-86868B?style=for-the-badge) | Secondary labels, subtitles & metadata |

---

## 📂 Project Structure

```text
├── public/
│   ├── favicon.svg              # Monogram SVG favicon
│   ├── og-preview.png           # Open Graph social preview card (1200×630)
│   ├── resume.pdf               # Hosted downloadable resume
│   ├── robots.txt               # Search engine crawler rules
│   ├── sitemap.xml              # XML sitemap for Google Search Console
│   └── media/                   # Project imagery and optimized visual assets
├── src/
│   ├── components/
│   │   ├── CommandPalette.tsx   # Ctrl+K / Cmd+K quick switcher
│   │   ├── CustomCursor.tsx     # Pointer-fine spring cursor with labels
│   │   ├── Preloader.tsx        # Session-gated ~750ms curtain entry
│   │   └── ...                  # Section components & parallax primitives
│   ├── data/
│   │   └── portfolio.ts         # Centralized typed profile, projects & skills
│   ├── hooks/
│   │   └── useSoundFX.ts        # Native Web Audio API click synthesizer
│   ├── App.tsx
│   └── main.tsx
├── index.html                   # SEO, Open Graph & Twitter metadata
├── tailwind.config.js
└── package.json
```

---

## 🚀 Getting Started Locally

### 1. Clone the Repository
```bash
git clone [https://github.com/R1zE-Hackz/Portfolio-website-v1.git](https://github.com/R1zE-Hackz/Portfolio-website.git)
cd Portfolio-website
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```

### 4. Build & Preview for Production
```bash
npm run build
npm run preview
```

---

## ☁️ Deployment

> [!NOTE]
> Hosted on **Vercel** with continuous deployment linked to the `main` branch. Every push to `main` automatically triggers a Vite production build (`npm run build` → `dist/`).

---

<div align="center">

### 📬 Connect

[![Portfolio](https://img.shields.io/badge/Website-050505?style=for-the-badge&logo=vercel&logoColor=white)](https://https://arnav-vadhera-portfolio.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/R1zE-Hackz)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/YOUR_LINKEDIN_HANDLE)

</div>
