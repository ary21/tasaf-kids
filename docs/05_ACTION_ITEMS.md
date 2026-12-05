# Tasaf Kids — Action Items by Stage

> Ringkasan aksi prioritas berdasarkan semua dokumen: product development, technical plan, user stories, dan testing plan.

---

## Stage 1 — MVP & Initial Launch (Minggu 1–4)

### Goal
Buat pengalaman AR mobile yang bisa dimainkan langsung, offline, dan tanpa login.

### Action Checklist
- [x] Bangun UI Home / World Map dengan daftar world dan misi
- [x] Tampilkan progress world/misi, unlock state, dan reward stars
- [x] Implementasikan aman "Mulai Bermain" tanpa login awal
- [x] Bangun AR Camera View dengan 3D object spawn dan tap interaction
- [x] Implementasikan mission system dengan timer, score, dan target count
- [x] Bangun mission types: color hunt dan AR spawn untuk fase awal
- [x] Tambahkan HUD mission: timer, score, target remaining
- [x] Simpan progress lokal di IndexedDB/Dexie.js
- [x] Tambahkan level select dan world/mission navigation
- [x] Jadikan aplikasi PWA installable dan pasang manifest + service worker
- [x] Pastikan offline play bekerja setelah pertama kali load
- [x] Tambahkan sound effects dasar dan reward animation
- [x] Bangun local leaderboard berbasis data tersimpan
- [x] Tambahkan fallback AR/virtual mode jika kamera/AR tidak tersedia
- [x] Verifikasi performa: loading < 3 detik, minimal 30 FPS di misi
- [x] Buat unit tests untuk store, scoring, color detection, dan komponen utama
- [x] Buat integration/E2E tests untuk user flow onboarding dan misi
- [ ] Deploy public demo dan pastikan GitHub repo terbuka dengan README

---

## Stage 2 — Backend, Auth & Sync (Minggu 5–8)

### Goal
Tambahkan login, progress sync, dan level/content backend.

### Action Checklist
- [ ] Implementasikan backend Go + Gin untuk auth, sync, progress, dan content API
- [ ] Bangun user registration dengan email/password dan free tier otomatis
- [ ] Tambahkan login dengan JWT access + refresh token
- [ ] Implementasikan auto-refresh token dan "ingat saya" flow
- [ ] Bangun cross-device sync progress antar perangkat
- [ ] Sediakan server API untuk level/content fetch (`GET /v1/content/levels`)
- [ ] Implementasikan global leaderboard dan profile anak
- [ ] Buat endpoint untuk child profile: create/edit/delete
- [ ] Pastikan progress misi terkait `child_id`, bukan hanya `user_id`
- [ ] Tambahkan parent account dengan support multiple children di backend
- [ ] Tambahkan validasi rate limit dan brute-force protection untuk login
- [ ] Tambahkan backend middleware untuk CORS, logging, dan JWT auth
- [ ] Buat backend tests: unit, HTTP handlers, dan DB integration
- [ ] Sediakan CI gating untuk backend API dan auth flows
- [ ] Pastikan frontend terhubung aman ke API dengan error handling
- [ ] Verifikasi sync dan login di device Android/iOS

---

## Stage 3 — SaaS, Monetization & Admin (Minggu 9–12)

### Goal
Luncurkan premium tier, payment gateway, dan admin/content management.

### Action Checklist
- [ ] Definisikan subscription tier: Free (World 1–3) vs Premium (World 4+)
- [ ] Integrasikan payment gateway Midtrans untuk subscribe bulanan
- [ ] Implementasikan subscription validation di backend middleware
- [ ] Tambahkan premium prompt pada UI saat user mencoba akses konten premium
- [ ] Bangun admin dashboard untuk create/edit/publish levels tanpa deploy ulang
- [ ] Tambahkan level versioning agar bisa rollback konten
- [ ] Implementasikan analytics utama: DAU, completion rate, revenue
- [ ] Siapkan referral system dengan kode referral dan bonus bulan gratis
- [ ] Pastikan semua akses premium terenkripsi dan aman
- [ ] Uji alur premium purchase, unlock content, dan payment failure
- [ ] Verifikasi subscription check di frontend dan backend
- [ ] Tambahkan monitoring dan logging untuk pembayaran dan revenue
- [ ] Siapkan dokumentasi untuk admin dan konten creator

---

## Stage 4 — Content Expansion & Growth (Ongoing)

### Goal
Perluas level, event seasonal, dan bangun komunitas konten.

### Action Checklist
- [ ] Rilis world baru secara berkala: World 4–6 setelah MVP
- [ ] Rancang seasonal event spesial (Ramadan, Idul Fitri, HUT RI)
- [ ] Tambahkan character shop dan unlock skin/karakter dengan XP atau IDR
- [ ] Membangun fitur user-generated content submission
- [ ] Riset dan rilis mode multiplayer lokal / co-play
- [ ] Siapkan konten kurikulum sekolah dan partnership edukasi
- [ ] Pertahankan roadmap 1–2 world baru per bulan
- [ ] Kumpulkan feedback komunitas dan contributor open-source
- [ ] Optimalkan konten premium berdasarkan engagement dan analytics
- [ ] Uji device compatibility untuk world/event baru

---

## Cross-Stage & Go-to-Market Actions

### Strategic Checklist
- [ ] Publish GitHub repo dengan README lengkap dan open-source license
- [ ] Buat dokumentasi pengembang untuk setup lokal dan kontribusi
- [ ] Siapkan go-to-market: soft launch, komunitas, dan early users
- [ ] Siapkan materi demo: video gameplay, screenshot, dan pitch
- [ ] Siapkan monitoring QA di staging sebelum produksi
- [ ] Pastikan testing pipeline berjalan di GitHub Actions
- [ ] Verifikasi target metric Phase 1: 10 orang bisa main tanpa panduan
- [ ] Verifikasi target metric Phase 2: 50 registered users dan sync cross-device
- [ ] Komunikasikan model bisnis freemium dan harga premium ke pemangku kepentingan

---

## Notes
- Prioritas awal adalah membuat core gameplay yang playable sebelum menambahkan backend.
- Backend dan monetisasi dapat dibuat bertahap setelah MVP stabil.
- Testing harus terintegrasi sejak Stage 1 untuk menjaga kualitas game AR.
