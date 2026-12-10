# Stage 1 Kickoff — MVP & Initial Launch

> Fokus awal: bangun core AR game experience yang playable, offline, dan installable.
> **Status (2026-12-09):** ✅ Implementasi kode & test lokal selesai (44/44 test pass, PWA build sukses). Tersisa QA perangkat fisik & deploy URL publik.

## Objectives
- Selesaikan core gameplay untuk minimal 1 world dan 3 misi *(selesai: 3 world, 9 misi)*
- Pastikan progress tersimpan lokal dan aplikasi dapat berjalan tanpa login *(selesai)*
- Siapkan PWA installable dan offline mode *(selesai)*
- Bangun dasar testing untuk menjaga kualitas sejak awal *(selesai: 6 file test, 44 test)*

---

## Week 1 Tasks

### Setup & Foundation
- [x] Inisialisasi project frontend (React 18 + Vite 5 + Tailwind CSS)
- [x] Siapkan `manifest.json`, Workbox `sw.js`, ikon PNG PWA, dan konfigurasi `vite-plugin-pwa`
- [x] Siapkan local storage dengan Dexie.js untuk progress, score, settings, dan cache level
- [x] Buat struktur folder utama: `src/components`, `src/hooks`, `src/store`, `src/utils`, `src/pages`

### Core UI
- [x] Buat `Home.jsx` dengan daftar world, status XP, indikator offline, dan navigasi bawah
- [x] Buat `LevelSelect.jsx` & `WorldMap.jsx` untuk pilih dunia dan misi
- [x] Buat `MissionCard.jsx` dengan status misi, stars, XP, dan tombol Mulai

### Core Gameplay
- [x] Implementasikan `useGameStore` di `src/store/gameStore.js` dengan hidrasi IndexedDB
- [x] Buat `MissionHUD.jsx` dengan countdown timer berwarna, score, target count, dan tombol keluar
- [x] Buat `ARCanvas.jsx` dan `ARObject.jsx` untuk menampilkan objek 3D interaktif
- [x] Implementasikan `startMission()`, `completeMission()`, dan `failMission()` logic

---

## Week 2 Tasks

### Gameplay Features
- [x] Implementasikan misi `color_hunt` dengan `colorDetect.js` & `ColorHuntView.jsx`
- [x] Implementasikan misi `ar_spawn` & `time_attack` dengan Three.js object tap detection & respawn
- [x] Tambahkan reward animation (Framer Motion) dan sound effects ramah anak (Web Audio API synth)
- [x] Tambahkan fallback *Mode Virtual* jika AR/camera tidak tersedia atau izin ditolak

### Persistence & PWA
- [x] Simpan progress misi, best stars, dan leaderboard lokal ke IndexedDB
- [x] Cache level data lokal untuk offline play (`useLevelData.js`)
- [ ] Uji instalasi PWA langsung di perangkat fisik Android dan iOS
- [x] Pastikan konfigurasi precache Workbox mendukung jalan offline setelah load pertama

---

## Week 3 Tasks

### Polish & User Flow
- [x] Tambahkan loading screen, `ErrorBoundary`, dan layar edukasi izin kamera (`useARDetection.js`)
- [x] Tambahkan transisi dari menu ke AR/Virtual mission screen
- [x] Buat `RewardScreen.jsx` (misi selesai) dan `GameOverScreen.jsx` (waktu habis)
- [x] Perbaiki UI mobile untuk layar kecil (360px+), touch target >= 44–48px, dan orientasi potret

### Testing
- [x] Buat unit tests untuk `gameStore`, `scoring`, `colorDetect`, dan `useTimer`
- [x] Buat component tests untuk `MissionCard`
- [x] Tambahkan integration test `GameFlow.test.jsx` untuk flow "buka app -> pilih world -> pilih misi -> virtual mode -> menang & game over -> leaderboard"

---

## Week 4 Tasks

### Stabilization & Launch Prep
- [x] Verifikasi semua misi World 1–3 berfungsi dengan baik secara lokal
- [ ] Lakukan QA di beberapa perangkat mobile fisik (Android Chrome + iOS Safari)
- [x] Optimalkan chunking dan performa build produksi (`npm run build`)
- [x] Siapkan dokumentasi penggunaan dan developer setup (`README.md`, `docs/`)
- [ ] Deploy demo awal ke Vercel / Cloudflare Pages dan pastikan URL publik aktif

### Success Criteria
- [x] Anak bisa main tanpa login (tersedia 3 world gratis, 9 misi)
- [x] Progress tersimpan lokal di IndexedDB dan dapat dilanjutkan
- [x] Aplikasi PWA installable dan precache Workbox aktif untuk mode offline
- [x] Core gameplay AR & Mode Virtual dapat dimainkan dan responsif
- [x] Skenario dasar diuji dengan 44 unit & integration tests (semua lulus)
