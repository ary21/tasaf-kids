# Tasaf Kids — Frontend PWA Guide

> **Status:** ✅ Full-Stack Frontend PWA + Modul **Logic Quest 3D** Selesai (`49/49` tests lulus, `0` lint warnings, PWA siap di-deploy).

## Prerequisites
- Node.js 18+ (disarankan Node.js 20 LTS)
- npm 9+

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Jalankan dev server (http://localhost:5173)
npm run dev

# 3. Jalankan seluruh unit & integration tests
npm test

# 4. Build produksi PWA (output ke dist/)
npm run build
npm run preview
```

## Struktur Proyek (`frontend/`)

```text
frontend/
├── public/
│   ├── icons/              # PWA icons (192, 512, maskable, apple-touch-icon, favicon.svg)
│   ├── models3d/           # Direktori model 3D opsional (.glb)
│   ├── audio/              # Direktori file audio opsional (.mp3)
│   ├── markers/            # Direktori marker AR opsional
│   └── manifest.json       # Fallback web app manifest
├── src/
│   ├── components/
│   │   ├── ar/             # ARCanvas, ARObject (3D), ColorHuntView (CV & Virtual)
│   │   ├── game/           # WorldMap, LevelSelect, MissionCard, MissionHUD, RewardScreen, GameOverScreen
│   │   └── ui/             # ScoreBoard (Leaderboard Lokal), ProfileSettings, LoadingScreen, ErrorBoundary
│   ├── modules/
│   │   └── logic-quest/    # Modul Duolingo-style 3D Logic Game (5 Unit, 20 Stage, DioramaStage3D, gridSimulator)
│   ├── hooks/              # useARDetection, useGameState, useLevelData, useTimer
│   ├── services/           # api.js (REST client + JWT auto-refresh)
│   ├── store/              # gameStore.js & authStore.js (Zustand + Dexie + Cloud Sync)
│   ├── utils/              # db.js (Dexie v3), scoring.js, colorDetect.js, audio.js (Web Audio synth), constants.js
│   ├── pages/              # Home.jsx, Game.jsx, AdminDashboard.jsx
│   ├── data/               # levels.json (6 World AR: 3 Free + 3 Premium, 18 Misi)
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   ├── setup.js
│   ├── unit/               # store, scoring, colorDetect, useTimer, MissionCard tests
│   └── integration/        # GameFlow.test.jsx (end-to-end UI flow di jsdom)
├── package.json
├── vite.config.js
├── vitest.config.js
└── tailwind.config.js
```

## Teknologi Utama

- **React 18 + Vite 5** — UI & bundler cepat
- **Three.js + `@react-three/fiber`** — Render objek 3D AR interaktif
- **WebRTC Camera + Canvas 2D CV** — Pemindaian warna real-time (`color_hunt`)
- **Mode Virtual Otomatis** — Fallback penuh tanpa kamera untuk desktop/perangkat tanpa izin kamera
- **Zustand + Immer** — State management reaktif
- **Dexie.js (IndexedDB)** — Penyimpanan offline progres misi, bintang, pengaturan, cache level, & leaderboard lokal
- **Web Audio API Synthesizer** — Efek suara ramah anak tanpa ketergantungan file `.mp3` eksternal
- **`vite-plugin-pwa` (Workbox)** — Service Worker & offline precaching otomatis
- **Tailwind CSS + Framer Motion** — UI responsif ramah anak & animasi halus
- **Vitest + React Testing Library** — Unit & integration testing

## Scripts

| Command | Deskripsi |
|---------|-----------|
| `npm run dev` | Menjalankan development server (`localhost:5173`) |
| `npm run build` | Build produksi + generate Service Worker PWA ke `dist/` |
| `npm run preview` | Preview hasil build produksi secara lokal |
| `npm test` | Menjalankan seluruh test satu kali (`vitest run`) |
| `npm run test:watch` | Menjalankan Vitest dalam mode watch |
| `npm run test:ui` | Membuka dashboard Vitest UI |
| `npm run test:coverage` | Menghasilkan laporan coverage test |
| `npm run lint` | Menjalankan pemeriksaan kode ESLint |

## Next Steps (Deployment Produksi)

- [x] Implementasi mekanik AR (`color_hunt`, `ar_spawn`, `time_attack`) + *Mode Virtual*
- [x] Implementasi efek suara ramah anak via `src/utils/audio.js`
- [x] Hubungkan penyimpanan IndexedDB, Antrean Cloud Sync, & Leaderboard Lokal/Global
- [x] Integrasi Backend Go Stage 2 & Stage 3 (Auth, Multi-Profil Anak, Midtrans Upgrade, Admin CMS)
- [x] Bangun modul baru **Tasaf Logic Quest 3D** (5 Unit, 20 Stage Mudah → Sulit)
- [x] Lengkapi 49 unit & integration tests
- [ ] Deploy `frontend/` ke Vercel / Cloudflare Pages & `server/` ke VPS (`../docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md`)
- [ ] Uji langsung di perangkat mobile fisik (Chrome Android & Safari iOS)
