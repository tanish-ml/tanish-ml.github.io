# Tanish Mittal — Portfolio (SWISS-CASSETTE SPEC v3.0)

Personal portfolio for **Tanish Mittal** (Machine Learning Engineer focused on Edge AI, Computer Vision, and Generative NLP), built as a **60% Swiss Editorial / 30% Tactile Cassette Futurism / 10% Signal-Accent Cyberpunk** system.

Live site: [https://tanish-ml.github.io/](https://tanish-ml.github.io/)

## Design System (`src/styles/tokens.css`)

- **Surfaces:** Matte carbon canvas (`#0E0F11`), chassis (`#141517`), elevated ABS panels (`#1B1D21` with `inset 0 1px 0 rgba(255,255,255,0.06)` bevels), and recessed wells (`#090A0C`).
- **Grid & Hairlines:** Exposed 12-column Swiss grid (collapsing cleanly to 4 columns on mobile) separated by `1px solid #2A2A2E` hairlines.
- **Signals:** Phosphor amber (`#FF9F1C`) primary active state, laser vermilion (`#FF3B30`) warning telemetry, and CRT acid-lime (`#C8FF00`) OK indicators.
- **Typography:** `Space Grotesk` (tight-tracked display), `Inter` (body copy), and `JetBrains Mono` (tabular hardware metadata and serial indices).
- **Motion:** Snappy mechanical easing (`cubic-bezier(0.2, 0, 0, 1)` at `120–180ms`) with tactile keycap press compression and full `prefers-reduced-motion` support.

## Features & Architecture

- **`01 // INDEX` (Hero):** Asymmetric 12-column hero with flat bone-white typography, mechanical CTA switches, high-contrast bottom spec strip (`STACK`, `DOMAIN`, `STATUS`), and a recessed `DISP-01 // PORTRAIT_BUFFER` well running a cursor-reactive spring-physics ASCII silhouette.
- **`02 // WORK` (`BAY-02 // J-CARD_DECK`):** Non-scroll-jacked Cassette Selector Deck featuring domain filter keys (`ALL`, `CV`, `RAG-LLM`, `EDGE-QUANTUM`), tactile project index switches (`01`–`08`), keyboard arrow navigation, and 100% opaque machined J-Cards.
- **`03 // LAB`:** Three machined interactive modules with recessed oscilloscope SVG previews linking to standalone visualizations:
  - `LAB-01 // SKILL_TREE` (`skill-tree.html`) — D3 tidy tree with auto-fit viewport centering, dynamic SVG label pill sizing, docked hardware inspector, and `+ / − / RESET` zoom keycaps.
  - `LAB-02 // MLP_ARCHITECTURE` (`deep-learning-architecture.html`) — Split-stage Three.js Multi-Layer Perceptron scrollytelling walkthrough.
  - `LAB-03 // FEDERATED_EDGE` (`federated-learning.html`) — Split-stage Three.js Federated Learning & FedAvg simulation.
- **`04 // SIGNAL`:** Closing patch-bay with one-click `COPY_EMAIL`, compose action, and social index.
- **Hardware Command Deck (`⌘K` / `Ctrl+K`):** Live-filtering keyboard-navigable palette with shortcut badges (`G P`, `G E`, `G S`, `G D`, `G F`, `C`, `W`, `M`).
- **Procedural Web Audio SFX:** Muted-by-default mechanical switch clicks and analog relay chimes (`src/js/audio-synth.js`).
- **GPU WebGL Background:** Immediate matte carbon constellation shader (`src/js/webgl-bg.js`) with mouse parallax, scroll-velocity modulation, and `document.hidden` pause.

## Tech Stack

- **Core:** Vanilla HTML5, CSS3 (custom design tokens), ES Modules
- **Graphics & Data Viz:** [Three.js](https://threejs.org/) (`r160+`), [D3.js](https://d3js.org/) (`v7`), [GSAP](https://gsap.com/)
- **Bundler:** [Vite](https://vitejs.dev/)
- **Deployment:** GitHub Actions (`.github/workflows/deploy.yml`) builds `/dist` and deploys to GitHub Pages on every push to `main`.

## Local Development

```bash
npm install
npm run dev      # Start local Vite dev server
npm run build    # Build production bundle into dist/
npm run preview  # Preview dist/ locally
```
