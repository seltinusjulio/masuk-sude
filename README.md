# Masuk Sude

> **Precision photo framing without black bars or forced cropping — 100% local, private, and offline.**

**Masuk Sude** (Batak for *"everything fits"*) is a privacy-first web application (PWA) and portable Windows desktop app (Tauri v2) that adapts photos of any orientation into target aspect ratios (`1:1`, `4:5`, `9:16`, `16:9`, `21:9`, and custom ratios) using an HTML5 Canvas 2D blurred backdrop, solid matte, gradient, or transparent background—keeping the entire photograph intact.

---

## Features

- **100% Client-Side & Private**: All image decoding, Canvas 2D rendering, and ZIP packaging run locally in your browser or desktop WebView. Zero bytes are uploaded to any server, with no external font or asset CDNs.
- **Smart Canvas Framing**:
  - Dynamic blurred background sampled from the photo itself, with adjustable blur radius, backdrop dimness, and zoom.
  - Automatic offscreen downscale blur fallback for browsers/WebKit versions that lack native `CanvasRenderingContext2D.filter` support.
  - Solid white, solid black, custom solid color, two-stop linear gradient, and transparent PNG modes.
- **Single Photo & Side-by-Side Diptych Mode**:
  - Frame a single photo or pair two photos side-by-side (horizontal or vertical split) with configurable split ratio, seam gap, slot swap, and optical centering.
- **Flexible Foreground Controls**:
  - `Fit` (uncropped) or `Cover` mode, scale adjustment (`10%–300%`), interactive pointer drag positioning with one-click recentering, 90° rotation increments, horizontal/vertical flip, rounded corners, drop shadow, and crisp border outline.
  - Hold-to-compare button to inspect the original unframed photo at any time.
- **Aspect Ratio Presets & Custom Ratios**:
  - Built-in presets: `1:1` (Square), `4:5` (Portrait), `9:16` (Story/Reels), `16:9` (Landscape), `3:4`, `4:3`, `2:3`, `3:2`, `21:9` (Cinematic), plus arbitrary custom ratios.
- **Flexible Export & Batch ZIP**:
  - Export resolutions: `Original` (native pixel density, 1080px minimum short edge, 4096px safety cap), `1080p`, `2K`, `4K`, or custom pixel dimensions (`100–8192 px`).
  - Formats: `JPEG`, `PNG`, and `WEBP` with configurable quality (`60%–100%`).
  - Batch export packages multiple photos into a single `.zip` archive using lazy-loaded `JSZip` with main-thread frame yielding so large batches stay responsive.
- **Undo/Redo History & Local Persistence**:
  - Up to 40 history snapshots with debounced slider grouping and automatic settings persistence in `localStorage`.
- **Offline PWA & Portable Windows Desktop**:
  - Installable Progressive Web App with Workbox precaching and bundled `@fontsource` fonts.
  - Tauri v2 desktop build producing a standalone portable Windows `.exe` with native Save As dialogs.
- **Bilingual & Adaptive Theme**:
  - Instant switching between Indonesian (`ID`) and English (`EN`) plus Light/Dark/System themes.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Z` / `Cmd + Z` | Undo last editor setting change |
| `Ctrl + Y` / `Ctrl + Shift + Z` / `Cmd + Shift + Z` | Redo setting change |
| `Delete` / `Backspace` | Remove currently active photo from queue |
| `Escape` | Dismiss active modal dialog |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Build & PWA** | Vite 8, `vite-plugin-pwa` (Workbox), `@fontsource` (local Latin WOFF2 fonts) |
| **Image Engine** | HTML5 Canvas 2D API, lazy-loaded `JSZip` |
| **Desktop Wrapper** | Tauri v2 (`@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs`) |
| **Production Server** | Express (`server.ts`) with security & cache headers |
| **Quality & Testing** | TypeScript (`tsc`), Oxlint, Vitest, Testing Library |

---

## Getting Started

### Prerequisites

- **Node.js** `22+` and `npm`
- **Rust stable toolchain** *(only required when building the Tauri desktop app)*

### Web Development

```bash
# 1. Install dependencies
npm ci

# 2. Start the development server on http://localhost:3000
npm run dev
```

### Production Build & Self-Hosted Server

```bash
# Run typecheck, static lint, and unit/integration tests
npm run check

# Build the production bundle and PWA service worker into dist/
npm run build

# Serve the production build via Express (defaults to PORT=3000)
npm start
```

### Portable Windows Desktop App (Tauri v2)

```bash
# Run desktop app in development mode
npm run tauri:dev

# Build a standalone portable Windows executable (no installer)
npm run tauri:build:portable
```

The compiled portable binary is generated at `src-tauri/target/release/masuk-sude.exe`.

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on port `3000` (`0.0.0.0`) |
| `npm run build` | Build production SPA + PWA assets to `dist/` |
| `npm start` | Run the Express server (`server.ts`) serving `dist/` |
| `npm run preview` | Preview the production build locally via Vite |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm run lint:static` | Run Oxlint static analysis across `src/` |
| `npm test` | Run Vitest unit & integration test suite once |
| `npm run test:watch` | Run Vitest in interactive watch mode |
| `npm run check` | Run full verification gate (`lint` + `lint:static` + `test`) |
| `npm run tauri:dev` | Launch Tauri desktop dev window |
| `npm run tauri:build:portable` | Build standalone portable Tauri executable (`--no-bundle`) |
| `npm run release:prepare` | Bump synced versions across `package.json` and Tauri configs |
| `npm run release:notes` | Generate formatted release notes from `CHANGELOG.md` |

---

## Project Structure

```text
.
├── .github/workflows/       # CI/CD: GitHub Pages deploy, portable builds, automated releases
├── public/                  # Static SVG & PWA manifest icons
├── scripts/                 # Release version bump and changelog extraction scripts
├── src/
│   ├── assets/images/       # Optimized local sample photos (bundled offline)
│   ├── components/          # Header, ImageUploader, PreviewCanvas, ControlPanel, BatchGallery, ErrorBoundary
│   ├── hooks/               # Settings history, theme, language, online status, PWA install
│   ├── i18n/                # Indonesian & English translations
│   ├── test/                # Vitest unit and Testing Library integration tests
│   ├── types/               # Shared TypeScript interfaces
│   └── utils/               # Canvas 2D renderer, presets/storage, platform save abstraction
├── src-tauri/               # Tauri v2 Rust host, capabilities, and strict CSP configuration
├── server.ts                # Hardened Express server for Node/container deployments
└── vite.config.ts           # Vite 8 + Rolldown chunk splitting + Workbox PWA config
```

---

## Deployment & CI/CD

This repository includes three ready-to-use GitHub Actions workflows:

1. **GitHub Pages (`.github/workflows/deploy-pages.yml`)**: Automatically runs `npm run check`, configures `VITE_BASE_PATH` for repository subpaths, builds the PWA bundle with SPA `404.html` fallback, and deploys to GitHub Pages on push to `main`/`master`.
2. **Windows Portable Artifact (`.github/workflows/build-portable.yml`)**: Builds an unsigned portable Windows x64 `.zip` artifact containing `Masuk-Sude.exe`, `CHANGELOG.md`, usage notes, and `SHA256SUMS.txt`.
3. **Automated Releases (`.github/workflows/release.yml`)**: Integrates `release-please` to manage semantic version PRs, update `CHANGELOG.md`, tag releases, and attach signed-hash (`SHA256SUMS.txt`) portable `.exe` and `.zip` binaries directly to GitHub Releases.

---

## Privacy & Security

- **Zero Telemetry & Zero Uploads**: Photos remain strictly in device memory (`ObjectURL`s are explicitly revoked when removed or reset, and offscreen export canvases are zeroed immediately after rendering).
- **Content Security Policy**: Strict offline-compatible CSP rules are configured in both `src-tauri/tauri.conf.json` and `server.ts` (alongside `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and immutable caching for hashed `/assets/*`).
- **Minimal Desktop Permissions**: Tauri capabilities (`src-tauri/capabilities/default.json`) are restricted strictly to `core:default`, `dialog:allow-save`, and `fs:allow-write-file`.

---

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for a history of releases and notable changes.
