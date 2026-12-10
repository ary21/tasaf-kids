# Tasaf Kids — Analisis Opsi Backend Gratis & Panduan Setup VPS Kecil

> Dokumen ini menjawab pertanyaan strategis untuk **Stage 2 & Stage 3** serta menjadi panduan operasional deploy.
> **Keputusan Arsitektur Proyek (2026-12-09):** Menggunakan **Backend Go (`server/`) di VPS milik sendiri**! Binary Linux statis dapat langsung di-build kapan saja dengan perintah `cd server && make build-vps-amd64` (~17 MB).

---

## 1. Realita Deploy Go Gratis Saat Ini (Jujur & Transparan)

Di dokumen awal tertulis Railway free tier — namun saat ini **Railway dan Fly.io sudah menghapus free tier permanen** (hanya kredit trial awal). Bagaimana dengan platform gratis lainnya untuk **Go**?

| Platform | Gratis? | Butuh Kartu Kredit? | Kelebihan untuk Go | Kekurangan / Kompromi |
|----------|---------|---------------------|--------------------|-----------------------|
| **Render.com (Free Web Service)** | ✅ Ya | ❌ Tidak | Mudah connect GitHub, support Go native | **Tidur (spin down) setelah 15 menit sepi.** Request pertama butuh waktu bangun *30–50 detik*. |
| **Koyeb (Free Nano Instance)** | ✅ Ya (1 service) | ❌ Tidak (tergantung region/verifikasi) | RAM 512MB cukup untuk Go (~20MB RAM) | Resource CPU kecil (0.1 vCPU), ada potensi sleep jika akun tidak aktif. |
| **Google Cloud Run (Always Free)** | ✅ Ya (2 juta req/bln) | ✅ **Wajib** (Billing aktif) | *Cold start* Go super cepat (**< 400ms**), auto-scale, server Singapura/Jakarta tersedia | Wajib kartu kredit/debit Visa/Mastercard; harus pasang *Budget Alert* agar aman. |
| **VPS Kecil Milik Sendiri** | *(Biaya VPS yang sudah ada)* | ❌ Tidak | **Selalu menyala 24/7 (0ms cold start)**, kontrol penuh, Go sangat irit RAM | Perlu setup awal (~30 menit dengan panduan di Bagian 3 dokumen ini). |

> **Catatan Database Gratis:** Untuk PostgreSQL, kamu **tetap bisa 100% gratis tanpa kartu kredit** menggunakan **Supabase Free Tier (500 MB)** atau **Neon.tech Free Tier (512 MB)**.

---

## 2. Alternatif 100% Gratis Jika Ragu Pakai Go (Tanpa VPS & Tanpa Kartu Kredit)

Jika kamu ingin **biaya Rp 0 murni**, **tanpa kartu kredit**, dan **tanpa server tidur 50 detik**, ada **2 alternatif modern** yang jauh lebih ramah *free-tier* daripada Go PaaS:

### Opsi A (Paling Praktis): Full Supabase BaaS — Tanpa Buat Backend Sendiri di Stage 2
Alih-alih menulis server Go untuk Register, Login, Child Profile, Sync Progress, dan Leaderboard, frontend React langsung berkomunikasi dengan **Supabase** (`@supabase/supabase-js`):
- **Auth Gratis**: Register, Login JWT, Auto-refresh token, sampai **50.000 Monthly Active Users** gratis.
- **Database PostgreSQL Gratis (500 MB)**: Cukup untuk ratusan ribu baris `game_progress` dan `leaderboard`.
- **Keamanan via Row Level Security (RLS)**: Aturan akses langsung di PostgreSQL (orang tua hanya bisa edit profil anaknya sendiri; level `premium` hanya bisa dibaca user yang `subscriptions.tier = 'premium'`).
- **Stage 3 (Midtrans Webhook)**: Cukup buat 1 fungsi kecil di **Supabase Edge Functions** (TypeScript, gratis 500.000 invocations/bulan) untuk menerima notifikasi bayar dari Midtrans.
- **Kelebihan**: Waktu development Stage 2 terpangkas **70%**, biaya **Rp 0**, tidak pernah tidur saat aktif dipakai, tidak perlu urus server.

### Opsi B (Tetap Punya Custom REST API): Cloudflare Workers (`Hono` + TypeScript) + Cloudflare D1 / Supabase
Jika kamu tetap ingin arsitektur REST API terpisah (`/v1/auth/...`, `/v1/game/...`, `/v1/admin/...`) persis seperti rencana Go:
- Gunakan framework **Hono** (sintaksnya sangat mirip Gin di Go, tapi memakai TypeScript/JavaScript) di atas **Cloudflare Workers**.
- **Kuota Gratis**: **100.000 request/hari** gratis selamanya, **tanpa kartu kredit**, **0ms cold start**, jalan di data center Cloudflare **Jakarta** (ping sangat cepat untuk user Indonesia).
- **Database**: Bisa pakai **Cloudflare D1** (SQLite serverless gratis 5 GB!) atau **Supabase PostgreSQL**.

### Ringkasan Rekomendasi Keputusan

1. **Kalau kamu SUDAH punya VPS kecil nganggur / murah (512MB – 1GB RAM)** → **TETAP PAKAI GO!** Go adalah bahasa paling efisien di dunia untuk VPS kecil (RAM cuma ~20 MB, kencang luar biasa, selalu nyala 24/7). Ikuti panduan lengkap di **Bagian 3** di bawah.
2. **Kalau belum mau pakai VPS dan mau Rp 0 murni paling cepat rilis** → Gunakan **Opsi A (Supabase BaaS)** atau **Opsi B (Cloudflare Workers + Hono)**. Frontend tetap di **Vercel / Cloudflare Pages (Gratis)**.

---

## 3. Panduan Lengkap & Detail Setup Go di VPS Kecil (512MB – 1GB RAM)

### Kenapa Go Sangat Cocok di VPS Kecil?
- Jika kamu menjalankan Node.js atau Python di VPS RAM 512MB/1GB, runtime-nya saja bisa memakan **100–250 MB RAM** per proses, belum termasuk Docker atau Database.
- Dengan **Go**, kamu meng-compile kode di laptopmu menjadi **1 file binary tunggal (~15 MB)**. Di VPS, kamu **tidak perlu install Go, tidak perlu install Docker, tidak perlu `node_modules`**. Saat dijalankan, server Go + Gin hanya memakan **~15–25 MB RAM**!

### Arsitektur Hemat RAM di VPS Kecil

```text
Internet (HTTPS / Port 443)
        │
        ▼
┌───────────────────────────────────────────────────┐
│  VPS Kecil (Ubuntu 22.04 / 24.04 · RAM 512MB-1GB) │
│                                                   │
│  1. Caddy Reverse Proxy (~20 MB RAM)              │
│     → Otomatis urus SSL/HTTPS Let's Encrypt       │
│     → Meneruskan trafik api.tasaf-kids.app        │
│                     │                             │
│                     ▼ (localhost:8080)            │
│  2. Binary Go: tasaf-api (~20 MB RAM)             │
│     → Dikelola systemd (auto-start & auto-restart)│
│                     │                             │
│                     ▼                             │
│  3. Database PostgreSQL (Pilih salah satu):       │
│     • Opsi 3A: Supabase/Neon Gratis (0 MB di VPS) │
│     • Opsi 3B: Postgres Lokal Tuned (~100 MB RAM) │
└───────────────────────────────────────────────────┘
```
*Total pemakaian RAM aplikasi di VPS hanya ~40 MB (dengan DB Supabase) atau ~140 MB (dengan Postgres lokal)!*

---

### Langkah 1: Persiapan Awal VPS & Tambah Swap Memory (Wajib untuk VPS Kecil)

Login ke VPS via SSH:
```bash
ssh root@IP_VPS_KAMU
```

#### 1.1 Update sistem & buat user non-root (`deploy`)
Menjalankan aplikasi sebagai `root` berbahaya. Buat user khusus:
```bash
apt update && apt upgrade -y
adduser deploy
usermod -aG sudo deploy

# Salin SSH key agar bisa login sebagai deploy (jika pakai SSH key)
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

#### 1.2 Aktifkan Swap File 1 GB (Penyelamat VPS RAM Kecil)
Swap menggunakan sedikit ruang SSD sebagai cadangan jika suatu saat RAM penuh mendadak, sehingga VPS tidak *hang* atau *Out-Of-Memory*:
```bash
fallocate -l 1G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' | tee -a /etc/fstab

# Atur agar VPS tetap mengutamakan RAM fisik (swappiness = 10)
sysctl vm.swappiness=10
echo 'vm.swappiness=10' | tee -a /etc/sysctl.conf
```
Cek dengan `free -h` — pastikan baris `Swap: 1.0Gi` sudah muncul.

---

### Langkah 2: Pengamanan Firewall (`UFW`) & Anti Brute-Force (`Fail2Ban`)

Hanya buka 3 pintu di VPS: SSH (`22`), HTTP (`80`), dan HTTPS (`443`). Port Go (`8080`) dan PostgreSQL (`5432`) **jangan dibuka ke publik** agar tidak bisa diserang dari luar!

```bash
apt install -y ufw fail2ban

ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable

systemctl enable --now fail2ban
```

---

### Langkah 3: Setup Database PostgreSQL (Pilih 3A atau 3B)

#### Opsi 3A — Pakai Supabase / Neon Gratis (Paling Hemat RAM untuk VPS 512MB)
1. Buat project gratis di [supabase.com](https://supabase.com) (pilih region **Singapore** agar dekat Indonesia).
2. Salin **Connection String (Transaction/Session Pooler URI)** dari menu *Project Settings → Database*.
3. Masukkan URI tersebut ke file `.env` aplikasi Go di VPS. Selesai — VPS kamu hemat ~100–150 MB RAM!

#### Opsi 3B — Install PostgreSQL Lokal di VPS (Mandiri 100% di Satu Server)
Jika VPS memiliki RAM minimal **1 GB**, kamu bisa menaruh PostgreSQL langsung di dalam VPS:

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql
```

Buat database dan user khusus aplikasi:
```bash
sudo -u postgres psql << 'EOF'
CREATE USER tasaf_user WITH PASSWORD 'GANTI_PASSWORD_KUAT_DISINI';
CREATE DATABASE tasafkids OWNER tasaf_user;
\c tasafkids
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
EOF
```

**Tuning Hemat RAM PostgreSQL untuk VPS 1GB:**
Edit `/etc/postgresql/*/main/postgresql.conf` dan sesuaikan nilai berikut agar Postgres ringan namun tetap cepat:
```ini
listen_addresses = 'localhost'   # Hanya bisa diakses dari dalam VPS sendiri (aman!)
max_connections = 30             # Default 100 boros RAM; Go pakai connection pool jadi 30 sangat cukup
shared_buffers = 128MB           # ~12-15% dari 1GB RAM
effective_cache_size = 384MB
work_mem = 4MB
maintenance_work_mem = 32MB
```
Restart PostgreSQL:
```bash
sudo systemctl restart postgresql
```

---

### Langkah 4: Struktur Direktori & Environment Aplikasi Go di VPS

Login sebagai user `deploy` dan siapkan folder aplikasi:
```bash
sudo mkdir -p /opt/tasaf-api/migrations
sudo chown -R deploy:deploy /opt/tasaf-api
```

Buat file konfigurasi `/opt/tasaf-api/.env` (lindungi izin bacanya dengan `chmod 600`):
```bash
cat > /opt/tasaf-api/.env << 'EOF'
PORT=8080
GIN_MODE=release
APP_ENV=production

DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=tasafkids
DB_USER=tasaf_user
DB_PASSWORD=GANTI_PASSWORD_KUAT_DISINI
DB_SSLMODE=disable

JWT_SECRET=ISI_DENGAN_RANDOM_64_KARAKTER_HEX
JWT_EXPIRY=168h

CORS_ORIGINS=https://tasaf-kids.app,https://tasaf-kids.vercel.app
EOF

chmod 600 /opt/tasaf-api/.env
```
*(Tips: Generate `JWT_SECRET` acak di terminal dengan perintah `openssl rand -hex 32`).*

---

### Langkah 5: Compile Binary Go dari Laptop & Upload ke VPS

Jangan compile kode Go di dalam VPS kecil karena proses kompilasi memakan CPU & RAM. Go memiliki fitur **cross-compilation** bawaan — compile di MacBook/laptop kamu dalam 2 detik, lalu kirim hasilnya ke VPS!

Jalankan di **laptop kamu** (di dalam folder `server/` nantinya):
```bash
# Compile khusus untuk Linux 64-bit (VPS umumnya amd64; ubah ke arm64 jika VPS ARM)
# Flag -ldflags="-s -w" memangkas ukuran file binary hingga ~30% lebih kecil
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o tasaf-api ./cmd/main.go

# Kirim binary tunggal ke VPS
scp tasaf-api deploy@IP_VPS_KAMU:/opt/tasaf-api/tasaf-api
```

Pastikan binary bisa dieksekusi di VPS:
```bash
ssh deploy@IP_VPS_KAMU "chmod +x /opt/tasaf-api/tasaf-api"
```

---

### Langkah 6: Jalankan sebagai Background Service (`systemd`)

`systemd` adalah manajer proses bawaan Linux. Dengan konfigurasi ini:
- Aplikasi Go otomatis menyala saat VPS baru *booting*.
- Jika terjadi *panic/crash*, Linux otomatis menyalakannya kembali dalam 3 detik.
- Pemakaian RAM dibatasi aman (`MemoryMax=200M`) sebagai sabuk pengaman.

Buat file `/etc/systemd/system/tasaf-api.service` di VPS:
```bash
sudo tee /etc/systemd/system/tasaf-api.service > /dev/null << 'EOF'
[Unit]
Description=Tasaf Kids Go API Server
After=network.target postgresql.service

[Service]
Type=simple
User=deploy
Group=deploy
WorkingDirectory=/opt/tasaf-api
EnvironmentFile=/opt/tasaf-api/.env
ExecStart=/opt/tasaf-api/tasaf-api
Restart=always
RestartSec=3
MemoryMax=200M

# Hardening keamanan ekstra
NoNewPrivileges=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
EOF
```

Aktifkan dan cek statusnya:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tasaf-api
sudo systemctl status tasaf-api
```

Untuk melihat log live kapan saja:
```bash
journalctl -u tasaf-api -f
```

---

### Langkah 7: Pasang Caddy untuk Domain & Auto-HTTPS Gratis

Mengapa **Caddy** lebih disarankan daripada Nginx untuk tim kecil / solo developer?
- Nginx butuh setup `certbot` terpisah dan perpanjangan SSL manual/cron.
- **Caddy** otomatis meminta dan memperpanjang sertifikat HTTPS Let's Encrypt gratis tanpa konfigurasi rumit, sudah mendukung HTTP/2 & HTTP/3, serta ditulis dengan bahasa Go (sangat ringan!).

#### 7.1 Arahkan DNS Domain
Di panel domain kamu (misal Cloudflare / Niagahoster / Namecheap), tambahkan **A Record**:
- **Name**: `api` (sehingga menjadi `api.tasaf-kids.app`)
- **Target / IPv4**: `IP_VPS_KAMU`
- *(Jika memakai Cloudflare DNS, set Proxy ke "DNS Only / Awan Abu-abu" saat pertama kali Caddy membuat sertifikat SSL, atau gunakan Full Strict).*

#### 7.2 Install Caddy di Ubuntu
```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

#### 7.3 Isi Konfigurasi `/etc/caddy/Caddyfile`
```caddyfile
api.tasaf-kids.app {
    encode zstd gzip

    header {
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "strict-origin-when-cross-origin"
    }

    reverse_proxy 127.0.0.1:8080
}
```
**Penjelasan baris per baris:**
- `api.tasaf-kids.app` → Caddy otomatis mendeteksi domain ini dan menerbitkan sertifikat HTTPS resmi dari Let's Encrypt dalam hitungan detik!
- `encode zstd gzip` → Mengompresi respons JSON dari Go agar kuota internet HP pengguna hemat dan loading jauh lebih cepat.
- `header { ... }` → Menambahkan header keamanan standar produksi.
- `reverse_proxy 127.0.0.1:8080` → Meneruskan request HTTPS dari internet ke aplikasi Go lokal di port `8080`.

Reload Caddy:
```bash
sudo systemctl reload caddy
```
Tes dari laptop: `curl https://api.tasaf-kids.app/health` — API Go kamu sudah *live* dengan gembok HTTPS!

---

### Langkah 8: Backup Database Otomatis Harian (Jika Pakai Postgres Lokal)

Buat script `/opt/tasaf-api/backup-db.sh` agar database ter-backup setiap jam 02:00 pagi dan otomatis menghapus backup yang lebih tua dari 7 hari (agar disk VPS kecil tidak penuh):

```bash
mkdir -p /home/deploy/backups

cat > /opt/tasaf-api/backup-db.sh << 'EOF'
#!/usr/bin/env bash
set -e
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/home/deploy/backups"
sudo -u postgres pg_dump tasafkids | gzip > "${BACKUP_DIR}/tasafkids_${TIMESTAMP}.sql.gz"
find "${BACKUP_DIR}" -type f -name "*.sql.gz" -mtime +7 -delete
EOF

chmod +x /opt/tasaf-api/backup-db.sh
```

Pasang jadwal di `crontab -e`:
```cron
0 2 * * * /opt/tasaf-api/backup-db.sh
```

---

### Langkah 9: Auto-Deploy Gratis dari GitHub Actions ke VPS Kecil

Agar setiap kali kamu `git push` ke branch `main`, kode Go otomatis di-build oleh server GitHub (gratis) dan di-deploy ke VPS tanpa perlu `scp` manual:

Simpan contoh workflow ini nanti di `.github/workflows/deploy-api.yml`:
```yaml
name: Deploy Go API to VPS

on:
  push:
    branches: [main]
    paths:
      - 'server/**'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-go@v5
        with:
          go-version: '1.22'

      - name: Build static Go binary
        working-directory: ./server
        run: CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o tasaf-api ./cmd/main.go

      - name: Copy binary to VPS & restart service
        uses: appleboy/scp-action@v0.1.7
        with:
          host: ${{ secrets.VPS_HOST }}
          username: deploy
          key: ${{ secrets.VPS_SSH_KEY }}
          source: "server/tasaf-api"
          target: "/opt/tasaf-api/tasaf-api.new"
          strip_components: 1

      - name: Atomic swap & restart
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: deploy
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            chmod +x /opt/tasaf-api/tasaf-api.new
            mv /opt/tasaf-api/tasaf-api.new /opt/tasaf-api/tasaf-api
            sudo systemctl restart tasaf-api
```
*(Agar `sudo systemctl restart tasaf-api` tidak meminta password saat GitHub Actions berjalan, tambahkan 1 baris aman di `/etc/sudoers.d/tasaf-deploy`: `deploy ALL=(ALL) NOPASSWD: /bin/systemctl restart tasaf-api`).*
