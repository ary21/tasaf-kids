# Tasaf Kids — Action Items by Stage

> Ringkasan aksi prioritas berdasarkan semua dokumen: product development, technical plan, user stories, testing plan, panduan VPS, dan modul Logic Quest 3D.
> **Status Saat Ini (2026-12-09):**
> - **Stage 1 (MVP Frontend PWA):** ✅ Selesai (`frontend/`).
> - **Stage 2 (Backend Go, Auth & Sync):** ✅ Selesai (`server/` + integrasi `frontend/`).
> - **Stage 3 (SaaS, Midtrans, Referral & Admin CMS):** ✅ Selesai (`server/` + integrasi `frontend/`).
> - **Modul Baru (Tasaf Logic Quest 3D — Duolingo-Style 5 Unit / 20 Stage):** ✅ Selesai (`frontend/src/modules/logic-quest/`).
> - **Langkah Operasional Berikutnya:** Deploy frontend ke Vercel/Cloudflare Pages, upload binary Go ke VPS mengikuti [07_BACKEND_OPTIONS_AND_VPS_SETUP.md](./07_BACKEND_OPTIONS_AND_VPS_SETUP.md), masukkan kredensial live Midtrans, dan QA di HP fisik.

---

## Stage 1 — MVP & Initial Launch

### Action Checklist
- [x] Bangun UI Home / World Map dengan daftar world dan misi
- [x] Tampilkan progress world/misi, unlock state, dan reward stars
- [x] Implementasikan alur "Mulai Bermain" tanpa login awal
- [x] Bangun AR Camera View dengan 3D object spawn dan tap interaction
- [x] Implementasikan mission system dengan timer, score, dan target count
- [x] Bangun mission types: `color_hunt`, `ar_spawn`, dan `time_attack`
- [x] Tambahkan HUD mission: timer berwarna, score, target remaining, tombol keluar
- [x] Simpan progress lokal di IndexedDB/Dexie.js
- [x] Tambahkan level select dan world/mission navigation
- [x] Jadikan aplikasi PWA installable dan pasang manifest + service worker + ikon PNG
- [x] Pastikan offline play bekerja setelah pertama kali load
- [x] Tambahkan sound effects ramah anak (Web Audio API synth) dan reward animation
- [x] Bangun local leaderboard berbasis data tersimpan
- [x] Tambahkan fallback AR/virtual mode jika kamera/AR tidak tersedia
- [x] Verifikasi performa build & responsivitas mobile
- [x] Buat unit tests untuk store, scoring, color detection, timer, dan komponen utama
- [x] Buat integration tests untuk user flow onboarding, menang, dan waktu habis
- [ ] Deploy public demo dan uji langsung di perangkat mobile fisik

---

## Stage 2 — Backend Go, Auth & Sync

### Action Checklist
- [x] Implementasikan backend Go + Gin (`server/`) untuk auth, sync, progress, dan content API
- [x] Bangun user registration dengan email/password dan free tier otomatis
- [x] Tambahkan login dengan JWT access + refresh token
- [x] Implementasikan auto-refresh token di `frontend/src/services/api.js` dan sesi persisten
- [x] Bangun cross-device sync progress antar perangkat (termasuk antrean `syncQueue` saat offline)
- [x] Sediakan server API untuk level/content fetch (`GET /v1/content/levels`)
- [x] Implementasikan global leaderboard (Top 100) dan pengelolaan profil anak
- [x] Buat endpoint untuk child profile: list/create/edit/delete
- [x] Pastikan progress misi terkait `child_id`
- [x] Tambahkan parent account dengan support multiple children (1 di Free, 3 di Premium)
- [x] Tambahkan validasi rate limit per-IP dan brute-force protection untuk login (lock 15 menit setelah 5x gagal)
- [x] Tambahkan backend middleware untuk CORS, rate limit, dan JWT auth
- [x] Buat backend tests: unit, HTTP handlers, dan in-memory DB integration (`server/tests/api_test.go`)
- [x] Sediakan CI workflow GitHub Actions (`.github/workflows/ci.yml`) untuk frontend dan backend Go
- [x] Pastikan frontend terhubung aman ke API dengan fallback offline yang mulus
- [ ] Deploy binary Go ke VPS dan uji sync antar 2 HP fisik (Android/iOS)

---

## Stage 3 — SaaS, Monetization & Admin CMS

### Action Checklist
- [x] Definisikan subscription tier: Free (World 1–3 & Unit 1–3 Logic) vs Premium (World 4–6+ & Unit 4–5 Logic)
- [x] Integrasikan pembuatan transaksi Midtrans Snap & webhook SHA-512 (+ mode simulasi sandbox)
- [x] Implementasikan subscription validation & auto-expiry check di backend middleware (`RequirePremium`)
- [x] Tambahkan `PremiumPrompt.jsx` pada UI saat user mencoba akses konten premium
- [x] Bangun `AdminDashboard.jsx` untuk create/edit/publish/unpublish levels tanpa deploy ulang
- [x] Tambahkan level versioning (`level_versions`) agar admin bisa rollback ke versi sebelumnya
- [x] Implementasikan analytics utama di `/v1/admin/stats`: total user, DAU, subscriber aktif, MRR IDR, top misi
- [x] Siapkan referral system dengan kode referral unik dan bonus +14 hari Premium
- [x] Uji otomatis alur premium purchase, webhook settlement, unlock content, dan expired downgrade
- [x] Siapkan dokumentasi admin, API, dan setup VPS (`server/README.md`, `docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md`)
- [ ] Pasang `MIDTRANS_SERVER_KEY` produksi setelah akun merchant Midtrans disetujui

---

## Stage 4 — Content Expansion & Logic Quest 3D Module

### Action Checklist
- [x] Rilis konten World 4–6 Premium (*Taman & Alam*, *Kota & Bangunan*, *Pantai & Air*) di `levels.json` & seeder Go
- [x] Bangun modul baru **Tasaf Logic Quest 3D** bergaya jalur stage Duolingo untuk usia 5–10 tahun (`frontend/src/modules/logic-quest/`)
- [x] Sediakan 5 Unit progresif (20 Stage Mudah → Sulit: *Sequencing*, *Pattern Bridge*, *Button & Crate*, *Loops*, *Smart Color Sensors*)
- [x] Bangun arena pulau **3D Isometric Diorama** 100% gratis dengan Three.js procedural toy-blocks + fallback 2D
- [x] Verifikasi otomatis ke-20 stage Logic Quest 3D dapat diselesaikan dengan 3 bintang lewat unit test
- [ ] Rancang seasonal event spesial berikutnya (Ramadan, Idul Fitri, HUT RI)
- [ ] Riset mode multiplayer lokal / co-play dan kemitraan sekolah

---

## Cross-Stage & Go-to-Market Actions

### Strategic Checklist
- [x] Siapkan README lengkap di root, `frontend/`, dan `server/` beserta lisensi MIT
- [x] Pastikan testing pipeline terkonfigurasi di `.github/workflows/ci.yml`
- [ ] Deploy frontend ke Vercel / Cloudflare Pages & backend Go ke VPS
- [ ] Siapkan materi demo: video gameplay AR + Logic Quest 3D, screenshot, dan soft launch komunitas
- [ ] Verifikasi target metric awal: 10 anak/keluarga bermain tanpa panduan
