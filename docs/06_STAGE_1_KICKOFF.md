# Stage 1 Kickoff — MVP & Initial Launch

> Fokus awal: bangun core AR game experience yang playable, offline, dan installable.

## Objectives
- Selesaikan core gameplay untuk 1 world dan 3 misi
- Pastikan progress tersimpan lokal dan aplikasi dapat berjalan tanpa login
- Siapkan PWA installable dan offline mode
- Bangun dasar testing untuk menjaga kualitas sejak awal

---

## Week 1 Tasks

### Setup & Foundation
- [ ] Inisialisasi project frontend jika belum ada (React + Vite + Tailwind)
- [ ] Siapkan `manifest.json`, `service-worker.js`, dan konfigurasi PWA
- [ ] Siapkan local storage dengan Dexie.js untuk progress/score
- [ ] Buat struktur folder utama: `src/components`, `src/hooks`, `src/store`, `src/utils`, `src/pages`

### Core UI
- [ ] Buat `Home.jsx` dengan daftar world dan ringkasan misi
- [ ] Buat `LevelSelect.jsx` / `WorldMap.jsx` untuk pilih misi
- [ ] Buat `MissionCard.jsx` dengan status misi, stars, dan tombol Mulai

### Core Gameplay
- [ ] Implementasikan `useGameStore` di `src/store/gameStore.js`
- [ ] Buat `MissionHUD.jsx` dengan timer, score, dan target count
- [ ] Buat `ARCanvas.jsx` dan `ARObject.jsx` untuk menampilkan objek AR
- [ ] Implementasikan `startMission()` dan `completeMission()` logic

---

## Week 2 Tasks

### Gameplay Features
- [ ] Implementasikan misi `color_hunt` dengan `colorDetect.js`
- [ ] Implementasikan misi `ar_spawn` dengan Three.js object tap detection
- [ ] Tambahkan reward animation dan sound effects dasar
- [ ] Tambahkan fallback mode jika AR/camera tidak tersedia

### Persistence & PWA
- [ ] Simpan progress misi dan stars ke IndexedDB
- [ ] Cache level data lokal untuk offline play
- [ ] Uji installasi PWA di Android dan iOS
- [ ] Pastikan aplikasi dapat berjalan offline setelah load pertama

---

## Week 3 Tasks

### Polish & User Flow
- [ ] Tambahkan loading screen dan error handling permission kamera
- [ ] Tambahkan transisi dari menu ke AR mission screen
- [ ] Buat reward screen setelah misi selesai
- [ ] Perbaiki UI mobile untuk layar kecil dan orientasi potret

### Testing
- [ ] Buat unit tests untuk `gameStore`, `scoring`, dan `colorDetect`
- [ ] Buat component tests untuk `MissionCard`, `LevelSelect`, dan `MissionHUD`
- [ ] Tambahkan E2E/Playwright test untuk flow "buka app -> pilih misi -> mulai mission"

---

## Week 4 Tasks

### Stabilization & Launch Prep
- [ ] Verifikasi semua misi World 1 berfungsi dengan baik
- [ ] Lakukan QA di beberapa perangkat mobile (Android + iOS)
- [ ] Optimalkan loading dan performa AR experience
- [ ] Siapkan dokumentasi penggunaan dan developer setup
- [ ] Deploy demo awal dan pastikan URL publik aktif

### Success criteria
- [ ] Anak bisa main 1 world dengan 3 misi tanpa login
- [ ] Progress tersimpan lokal dan dapat dilanjutkan
- [ ] Aplikasi installable dan bekerja offline setelah cache
- [ ] Core gameplay AR dapat dimainkan dan responsive
- [ ] Skenario dasar diuji dengan unit/integration/E2E tests
