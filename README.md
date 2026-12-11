# Tasaf Kids 🚀🧠

> *"Tasaf"* — mencari, menelusuri, menemukan.
> Platform game edukasi **WebAR Eksplorasi Fisik** & **Logic Quest 3D (Berpikir Logis Bergaya Duolingo)** *open-source* (PWA, *offline-first*) untuk anak usia 5–12 tahun, didukung backend **Go + Gin** yang super ringan untuk VPS kecil.

---

## Status Proyek Saat Ini (Semua Stage & Modul Baru Selesai!)

| Tahap / Modul | Fokus Utama | Status Kode & Test | Detail |
|---------------|-------------|--------------------|--------|
| **Stage 1 — MVP AR PWA** | WebAR Camera + Color Hunt + 3D Object Spawn + Mode Virtual + IndexedDB + Audio Synth | ✅ **Selesai** | Bisa langsung main *offline* tanpa login |
| **Stage 2 — Backend Go & Sync** | Go + Gin API (`server/`), Auth JWT + Refresh, Multi-Profil Anak, Cloud Sync, Global Leaderboard | ✅ **Selesai** | `go test ./tests/...` PASS, binary Linux VPS ~17 MB |
| **Stage 3 — SaaS & Admin CMS** | World 4–6 Premium, Midtrans Snap & Webhook Rp 14.000/bln, Referral +14 Hari, Admin CMS & Level Rollback | ✅ **Selesai** | Termasuk mode simulasi sandbox tanpa API key |
| **Modul Baru — Logic Quest 3D** | Jalur Stage ala **Duolingo** (5 Unit, 20 Stage Mudah → Sulit, Usia 5–10 Thn) di Arena **3D Isometric Diorama** | ✅ **Selesai** | 100% gratis (Three.js procedural 3D), 20/20 stage teruji otomatis |
| **CI & Production Launch** | GitHub Actions CI (`.github/workflows/ci.yml`), Deploy Frontend & Setup VPS Go | 🚀 **Siap Deploy** | Ikuti panduan VPS di [docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md](docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md) |

---

## Quick Start (Menjalankan Full-Stack di Lokal)

### 1. Jalankan Backend Go (`http://localhost:8080`)
Tidak perlu meng-install PostgreSQL atau Docker untuk mencoba di lokal (otomatis menggunakan SQLite murni & *auto-seed* World 1–6):
```bash
cd server
make run
```

### 2. Jalankan Frontend PWA (`http://localhost:5173`)
*(Bisa dimainkan langsung dengan maupun tanpa menyalakan backend karena bersifat offline-first!)*
```bash
cd frontend
npm install
npm run dev
```

### 3. Jalankan Seluruh Automated Test & Build
```bash
# Frontend (8 test files, 49 tests + ESLint + Vite PWA Build)
cd frontend && npm test && npm run lint && npm run build

# Backend Go (Auth, Sync, Leaderboard, Midtrans Webhook, Admin CMS + Rollback)
cd ../server && make test
```

---

## Struktur Repositori

```text
tasaf-kids/
├── .github/workflows/ci.yml                 # Pipeline CI otomatis Frontend & Backend Go
├── docs/                                    # Dokumentasi lengkap produk, teknis, & operasi
│   ├── 01_PRODUCT_DEVELOPMENT_PLAN.md       # Visi, fitur per fase, monetisasi
│   ├── 02_TECHNICAL_DEVELOPMENT_PLAN.md     # Arsitektur sistem & skema database
│   ├── 03_USER_STORIES.md                   # 27 User stories (seluruhnya terimplementasi)
│   ├── 04_TESTING_PLAN.md                   # Strategi pengujian berlapis
│   ├── 05_ACTION_ITEMS.md                   # Checklist progres Stage 1–4 & Go-to-Market
│   ├── 06_STAGE_1_KICKOFF.md                # Rekap penyelesaian MVP Stage 1
│   ├── 07_BACKEND_OPTIONS_AND_VPS_SETUP.md  # Panduan detail deploy Go + Postgres + Caddy di VPS kecil
│   ├── 08_LOGIC_QUEST_3D_MODULE_PLAN.md     # Desain & kurikulum modul Logic Quest 3D ala Duolingo
│   └── 09_DESIGN_SYSTEM.md                  # Panduan resmi Design System (Light-Blue Planetary & Animated UI)
├── frontend/                                # React 18 + Vite 5 + Three.js PWA (AR + Logic Quest 3D)
└── server/                                  # Go + Gin + GORM REST API + SQL Migrations + Makefile VPS
```

---

## Lisensi

- Kode Sumber Frontend & Backend: **MIT License** ([frontend/LICENSE](frontend/LICENSE))
- Konten Level (`levels.json` & `logicUnits.json`): **CC BY 4.0**
