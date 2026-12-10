# Tasaf Kids — Backend API (`server/`)

> Stack: **Go + Gin + GORM** · PostgreSQL (Produksi VPS) & SQLite Pure-Go (Dev Lokal / Automated Test) · JWT Access + Refresh Token · Midtrans Snap & Webhook · In-Memory TTL Cache Hemat RAM.

## Quick Start (Lokal Tanpa Perlu Install Postgres/Docker)

```bash
cd server
cp .env.example .env

# Jalankan server lokal di http://localhost:8080 (otomatis pakai SQLite & auto-seed World 1–6)
make run

# Jalankan seluruh automated HTTP & unit tests
make test
```

## Build Binary Statis untuk Deploy ke VPS Kecil

```bash
cd server

# Untuk VPS Linux x86_64 (Ubuntu/Debian standar — ukuran binary ~17 MB, RAM runtime ~20 MB)
make build-vps-amd64

# Untuk VPS Linux ARM64
make build-vps-arm64
```
Ikuti panduan lengkap setup `systemd`, PostgreSQL hemat RAM, firewall `UFW`, dan auto-HTTPS **Caddy** di [../docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md](../docs/07_BACKEND_OPTIONS_AND_VPS_SETUP.md).

## Ringkasan Endpoint REST API (`/v1`)

| Method | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| `GET` | `/health` | Publik | Health check server |
| `POST` | `/v1/auth/register` | Publik | Registrasi orang tua + auto profil anak + bonus kode referral |
| `POST` | `/v1/auth/login` | Publik | Login JWT + proteksi brute-force (lock 15 menit setelah 5x gagal) |
| `POST` | `/v1/auth/refresh` | Publik | Perbarui access token dengan refresh token |
| `GET` | `/v1/auth/me` | JWT | Data profil user, daftar anak, & status subscription |
| `GET/POST` | `/v1/children` | JWT | Daftar & tambah profil anak (Free: maks 1, Premium: maks 3) |
| `PUT/DELETE` | `/v1/children/:id` | JWT | Ubah & hapus profil anak |
| `GET` | `/v1/game/progress/:childId` | JWT | Ambil riwayat progres AR & Logic Quest 3D anak |
| `POST` | `/v1/game/progress/:childId/sync` | JWT | Sinkronisasi batch progres misi/stage & hitung XP + streak |
| `GET` | `/v1/game/leaderboard` | Publik | Top 100 Global Leaderboard |
| `GET` | `/v1/content/levels` | Publik | Daftar level Free yang sudah *published* + ringkasan katalog Premium |
| `GET` | `/v1/content/levels/all` | JWT + Premium | Seluruh level Free + Premium (World 1–6+) |
| `GET` | `/v1/subscription` | JWT | Cek tier langganan, sisa hari aktif, & kode referral |
| `POST` | `/v1/subscription/upgrade` | JWT | Buat transaksi Midtrans Snap Rp 14.000/bln (atau simulasi sandbox) |
| `POST` | `/v1/subscription/cancel` | JWT | Batalkan perpanjangan langganan |
| `POST` | `/v1/webhook/payment` | Midtrans | Webhook verifikasi SHA-512 Midtrans & aktivasi 30 hari Premium |
| `GET` | `/v1/admin/stats` | Admin | Statistik user, DAU, subscriber aktif, MRR IDR, & misi terpopuler |
| `GET/POST` | `/v1/admin/levels` | Admin | Daftar semua level & buat draft level baru |
| `PUT/DELETE` | `/v1/admin/levels/:id` | Admin | Edit level (kembali ke draft) & soft-delete level |
| `POST` | `/v1/admin/levels/:id/publish` | Admin | Publish level + simpan snapshot versi + bersihkan cache |
| `POST` | `/v1/admin/levels/:id/unpublish` | Admin | Tarik kembali level menjadi draft |
| `POST` | `/v1/admin/levels/:id/rollback` | Admin | Rollback konten level ke nomor versi sebelumnya |
