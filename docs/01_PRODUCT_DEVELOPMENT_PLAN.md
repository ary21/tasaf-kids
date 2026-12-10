# Tasaf Kids — Product Development Plan
> "Tasaf" — dari *tasawwuf*, bermakna **mencari, menelusuri, menemukan**.
> Sebuah perjalanan eksplorasi nyata melalui Augmented Reality untuk anak-anak aktif.

---

## 1. Visi & Misi Produk

### Visi
Menjadi platform game AR edukasi open-source terdepan yang mendorong anak-anak untuk aktif bergerak, mengeksplorasi lingkungan sekitar, dan belajar sambil bermain di dunia nyata.

### Misi
- Menghadirkan pengalaman bermain yang **meaningful** — bukan sekadar layar, tapi eksplorasi fisik
- Membuat teknologi AR **accessible** untuk semua anak tanpa biaya tinggi
- Membangun komunitas **open-source** yang terus berkontribusi menciptakan konten edukatif
- Menghadirkan model **SaaS berkelanjutan** dengan harga terjangkau khusus pasar Indonesia

### Problem Statement
Anak-anak saat ini terlalu banyak menghabiskan waktu di depan layar secara pasif (menonton video, scrolling konten). Tidak ada produk game AR mobile yang:
1. Bisa dimainkan **offline** tanpa instalasi dari app store
2. Mendorong **gerakan fisik** sebagai mekanik utama permainan
3. **Gratis** dengan model bisnis yang jelas dan berkelanjutan
4. Tersedia dalam bahasa Indonesia dengan konten kontekstual lokal

---

## 2. Target Pengguna

### Primary User: Anak-anak (6–12 tahun)
- Anak usia sekolah dasar
- Aktif bermain di luar rumah, halaman, kebun, taman
- Familiar dengan smartphone milik orang tua
- Suka tantangan, reward, dan kompetisi antar teman

### Secondary User: Orang Tua
- Memilih aktivitas screen time yang bermakna untuk anak
- Ingin anaknya tetap aktif bergerak sambil bermain gadget
- Bersedia membayar Rp 14.000/bulan jika manfaat jelas
- Butuh kontrol parental dan monitoring progress anak

### Tertiary User: Admin / Content Creator
- Developer yang membuat level/misi baru
- Educator yang berkontribusi konten edukasi
- Komunitas open-source contributor

---

## 3. Proposisi Nilai (Value Proposition)

| Untuk | Masalah | Tasaf Kids menawarkan | Berbeda dari kompetitor karena |
|-------|---------|----------------------|-------------------------------|
| Anak 6–12 | Bosan, kurang aktif | Game AR 3D seru yang butuh gerak fisik | Tidak perlu install, gratis, offline |
| Orang tua | Screen time tidak produktif | Aktivitas fisik + edukasi dalam satu | Harga terjangkau, open-source, aman |
| Developer | Mau berkontribusi tapi sulit | Level design via JSON, no coding needed | Community-driven, MIT license |

---

## 4. Fitur Produk per Phase

### Phase 1 — MVP (Minggu 1–4)
**Goal:** Anak bisa main 1 world, 3 misi, offline, tanpa login

| Fitur | Deskripsi | Prioritas |
|-------|-----------|-----------|
| AR Camera View | Buka kamera, tampilkan objek 3D di dunia nyata | P0 |
| Mission System | Tampilkan misi, timer, target count | P0 |
| Color Hunt | Scan warna di sekitar untuk complete misi | P0 |
| AR Object Spawn | Objek 3D muncul di kamera, bisa di-tap | P0 |
| Score & Stars | Kalkulasi skor, bintang 1–3 per misi | P0 |
| Local Progress | Simpan progress & skor di device (IndexedDB) | P0 |
| Level Select | Pilih world dan misi dari UI | P0 |
| PWA Install | Bisa di-install di home screen tanpa app store | P1 |
| Offline Play | Main tanpa internet setelah pertama load | P1 |
| Sound Effects | Efek suara saat tap, complete misi, level up | P1 |
| Reward Animation | Animasi 3D saat misi selesai | P1 |
| Local Leaderboard | Ranking berbasis skor tersimpan lokal | P2 |

### Phase 2 — Backend & Sync (Minggu 5–8)
**Goal:** User bisa login, sync cross-device, akses 3+ world

| Fitur | Deskripsi | Prioritas |
|-------|-----------|-----------|
| User Registration | Daftar dengan email + password | P0 |
| User Login / JWT | Login, simpan token, auto-refresh | P0 |
| Cross-device Sync | Progress tersinkron antar HP via server | P0 |
| Level Fetch dari Server | GET /v1/content/levels berdasarkan tier | P0 |
| Leaderboard Global | Top 100 player dari seluruh user | P1 |
| Profile Anak | Nama, avatar, total XP, streak | P1 |
| Parent Account | Satu akun orang tua, multiple anak profiles | P2 |
| Push Notification | Reminder bermain harian | P2 |

### Phase 3 — SaaS & Monetisasi (Minggu 9–12)
**Goal:** Free tier terbatas, premium unlock semua konten, pembayaran berfungsi

| Fitur | Deskripsi | Prioritas |
|-------|-----------|-----------|
| Subscription Tier | Free: World 1–3 / Premium: semua world | P0 |
| Payment Gateway | Midtrans integration, Rp 14.000/bulan | P0 |
| Subscription Check | Middleware di backend validasi akses level | P0 |
| Premium Prompt | UI upsell saat user coba buka world premium | P0 |
| Admin Dashboard | Create/edit/publish levels tanpa re-deploy | P1 |
| Level Versioning | Rollback ke versi level sebelumnya | P1 |
| Analytics | DAU, mission completion rate, revenue | P2 |
| Referral System | Kode referral, bonus bulan gratis | P2 |

### Phase 4 — Content Expansion (Ongoing)
**Goal:** 1–2 world baru per bulan, komunitas aktif

| Fitur | Deskripsi | Timeline |
|-------|-----------|----------|
| World 4–6 | Konten premium baru | Bulan 4–5 |
| Seasonal Events | Event Ramadan, Idul Fitri, HUT RI | Sesuai kalender |
| Character Shop | Beli karakter/skin dengan XP atau IDR | Bulan 5 |
| Community Levels | User-generated content submission | Bulan 6+ |
| Multiplayer Local | Misi bareng teman di satu lokasi | Bulan 7+ |
| School Partnership | Konten kurikulum PAUD/SD | Bulan 8+ |

---

## 5. World & Konten Game

### World Design Framework

Setiap **World** merepresentasikan satu konteks eksplorasi nyata.
Setiap world memiliki **5 misi** dengan kesulitan bertingkat (Easy → Hard).

```
World 1 — Rumah & Sekitar          (Free, Easy)
World 2 — Halaman & Kebun          (Free, Easy-Medium)
World 3 — Jalan & Lingkungan       (Free, Medium)
--- PREMIUM UNLOCK ---
World 4 — Taman & Alam             (Premium, Medium-Hard)
World 5 — Kota & Bangunan          (Premium, Hard)
World 6 — Pantai & Air             (Premium, Hard)
World 7+ — Event Khusus / Seasonal  (Premium, Varies)
```

### Tipe Misi

| Tipe | Deskripsi | Mechanic Utama |
|------|-----------|----------------|
| `color_hunt` | Scan warna tertentu di sekitar | Kamera detect warna via CV |
| `ar_spawn` | Objek 3D muncul, tap untuk kumpulkan | Three.js spawn + raycasting |
| `physics_catch` | Objek jatuh/bounce, tangkap sebelum hilang | Three.js physics |
| `shape_find` | Cari objek dengan bentuk tertentu | CV shape detection |
| `distance_walk` | Jalan X meter sambil scan objek | Geolocation API |
| `ar_puzzle` | Susun potongan 3D menjadi satu objek | Three.js drag & drop |
| `time_attack` | Kumpulkan sebanyak mungkin dalam X detik | Timer + spawn rate |
| `boss_hunt` | Temukan monster AR tersembunyi di area | Marker + AR.js |

### Sistem Reward

```
Misi Selesai:
├── 1 Bintang: Selesai (waktu hampir habis)
├── 2 Bintang: Selesai dalam 75% waktu
└── 3 Bintang: Selesai dalam 50% waktu + bonus target

XP Rewards:
├── 1 Bintang: 100 XP
├── 2 Bintang: 150 XP
└── 3 Bintang: 200 XP + bonus streak

Unlock:
├── Selesaikan 3 misi = Unlock World berikutnya (free tier)
├── XP milestones = Unlock karakter baru
└── Streak 7 hari = Badge "Explorer Sejati"
```

---

## 6. Monetisasi

### Model Freemium

```
Free Tier (Rp 0)
├── World 1–3 (15 misi)
├── Offline play
├── Local leaderboard
├── 1 karakter default
└── IndexedDB progress (device only)

Premium Tier (Rp 14.000/bulan)
├── Semua world (World 1–6+)
├── Cross-device sync
├── Global leaderboard
├── Semua karakter terbuka
├── Seasonal content priority access
├── 3 profil anak per akun
└── Progress backup & restore
```

### Revenue Projection

| User Base | Free | Premium (15%) | Revenue/Bulan |
|-----------|------|---------------|---------------|
| 100 user | 85 | 15 | Rp 210.000 |
| 1.000 user | 850 | 150 | Rp 2.100.000 |
| 10.000 user | 8.500 | 1.500 | Rp 21.000.000 |
| 50.000 user | 42.500 | 7.500 | Rp 105.000.000 |

*Asumsi konversi 15% free → premium. Benchmark industri freemium: 5–15%.*

### Cost Structure (Monthly, Per Tier)

| Item | 100 User | 1.000 User | 10.000 User |
|------|----------|------------|-------------|
| Vercel (Frontend) | Rp 0 | Rp 0 | Rp 0–200k |
| Railway/Render (Backend) | Rp 0 | Rp 50k | Rp 200–500k |
| Supabase (DB) | Rp 0 | Rp 0–50k | Rp 50–200k |
| Midtrans fee | ~2.5% dari revenue | ~2.5% | ~2.5% |
| Total | ~Rp 0 | ~Rp 100k | ~Rp 500k |

---

## 7. Go-to-Market Strategy

### Phase 1 — Soft Launch (Open Source)
- Push ke GitHub dengan README lengkap
- Post di komunitas: IndieHackers, Reddit r/gamedev, Hacker News Show HN
- Post di komunitas Indonesia: KomunitasIT, Telegram developer Indonesia
- Demo video di YouTube & TikTok (target: orang tua + developer)

### Phase 2 — Growth (Beta Users)
- Reach out ke komunitas orang tua (grup WhatsApp Parenting)
- Kolaborasi dengan content creator edukasi anak di Instagram/TikTok
- Testimonial dari early adopter (screenshots, video gameplay anak-anak)
- Product Hunt launch

### Phase 3 — Monetisasi Launch
- Umumkan premium tier ke existing user dengan early bird: Rp 7.000/bulan (1 bulan pertama)
- Blog post tentang story behind "Tasaf Kids" + makna nama
- Email nurture sequence ke user yang sudah register

### Phase 4 — Partnership
- Pendekatan ke sekolah SD untuk pilot program
- Kolaborasi dengan Kemendikbud untuk konten kurikulum
- Partnership dengan brand anak-anak (Dancow, Indomilk, dsb) untuk sponsored world

---

## 8. Milestone & Definisi Success

### Milestone Phase 1 (Minggu 4)
- [x] PWA bisa diakses di mobile browser
- [x] Minimal 1 world, 3 misi berjalan penuh *(3 world / 9 misi sudah aktif)*
- [x] Progress tersimpan di IndexedDB
- [x] Bisa di-install di home screen
- [ ] Deploy ke Vercel (URL publik aktif)
- [ ] GitHub repo public dengan README *(README sudah siap di root & frontend)*

**Success metric:** 10 orang dari kalangan keluarga/teman bisa main tanpa panduan

### Milestone Phase 2 (Minggu 8)
- [ ] Backend Go berjalan di Railway/Render
- [ ] Register & login berfungsi
- [ ] Cross-device sync terbukti
- [ ] Leaderboard global aktif
- [ ] 50 registered users

**Success metric:** User bisa login di 2 device berbeda dan progress tersinkron

### Milestone Phase 3 (Minggu 12)
- [ ] Midtrans payment flow berfungsi end-to-end
- [ ] Premium tier dapat diakses setelah bayar
- [ ] Admin dashboard live (create & publish levels)
- [ ] 200+ registered users
- [ ] 10+ paying subscribers

**Success metric:** Rp 140.000+ revenue pertama bulan berjalan

### Long-term KPIs (6 bulan)
- DAU (Daily Active Users): >500
- D7 Retention: >30%
- Mission completion rate: >60%
- Free-to-premium conversion: >10%
- Monthly Revenue: Rp 5.000.000+

---

## 9. Risiko & Mitigasi

| Risiko | Probabilitas | Dampak | Mitigasi |
|--------|-------------|--------|----------|
| WebAR tidak support di semua browser | Tinggi | Tinggi | Provide fallback, test di Chrome Android prioritas |
| AR tidak akurat di lighting gelap | Tinggi | Medium | Tambahkan lighting guide untuk user |
| Anak tidak mau bergerak, main di tempat | Medium | Medium | Design misi yang truly require gerak |
| Orang tua tidak percaya app baru | Medium | Tinggi | Open-source = transparan, no ads, no tracking children |
| Payment gateway rejection | Rendah | Tinggi | Daftar Midtrans lebih awal, backup Xendit |
| Server cost membengkak | Rendah | Medium | Rate limit, cache agresif, monitoring |
| Kompetitor besar masuk market | Rendah | Tinggi | Focus niche (Indonesia lokal, offline-first) |

---

## 10. Open Source & Community

### Lisensi
- **Frontend (React/Vite):** MIT License
- **Backend (Go/Gin):** MIT License
- **Level Content (JSON):** CC BY 4.0 (bebas dipakai, wajib credit)
- **3D Models:** CC BY (Sketchfab community models)

### Contribution Guide
```
Cara berkontribusi ke Tasaf Kids:

1. Level Designer (No coding needed!)
   → Edit /frontend/src/data/levels.json
   → Submit PR dengan level baru
   → Ikuti template misi yang sudah ada

2. Frontend Developer
   → React + Three.js (@react-three/fiber) + WebRTC Camera CV
   → Issues label: frontend, ar-engine

3. Backend Developer
   → Go + Gin + PostgreSQL (atau opsi BaaS/Serverless — lihat docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md)
   → Issues label: backend, api

4. 3D Artist
   → Export ke .glb/.gltf (Blender)
   → Taruh di /frontend/public/models3d/

5. Translator
   → Edit /frontend/src/i18n/[lang].json
   → Priority: English, Bahasa Indonesia, Melayu

6. Tester
   → Test di berbagai device Android/iOS
   → Report di GitHub Issues dengan device info
```

---

## 11. Roadmap Visual

```
2025 Q3          2025 Q4          2026 Q1          2026 Q2
│                │                │                │
├─ Phase 1       ├─ Phase 2       ├─ Phase 3       ├─ Phase 4
│  MVP PWA       │  Backend+Sync  │  SaaS+Payment  │  Content
│  1 world       │  Auth+DB       │  Premium tier  │  Scale
│  Offline       │  Cross-sync    │  Admin CMS     │  Community
│  GitHub Open   │  50 users      │  200 users     │  Partnership
│                │                │                │
└────────────────┴────────────────┴────────────────┴──────────→
```

---

*Tasaf Kids — Open Source AR Adventure for Kids*
*MIT License | tasaf-kids.app | github.com/[username]/tasaf-kids*
