# Tasaf Kids — User Stories

> Format: `Sebagai [role], saya ingin [aksi], supaya [manfaat].`
> Setiap story dilengkapi: Acceptance Criteria (AC), Definition of Done (DoD), dan estimasi story points.

---

## Daftar Role

| Role | Kode | Deskripsi |
|------|------|-----------|
| Anak (Player) | `[PLAYER]` | Anak usia 6–12 yang bermain game |
| Orang Tua | `[PARENT]` | Orang tua yang mendaftarkan anaknya |
| Admin | `[ADMIN]` | Admin Tasaf Kids yang mengelola konten |
| Visitor | `[VISITOR]` | Pengunjung yang belum daftar |

---

## Epic 1: Onboarding & Akses Pertama

### US-001 — Buka Aplikasi Pertama Kali ✅ *(Stage 1 Done — Tinggal Deploy URL Publik)*
`[VISITOR]`

**Story:** Sebagai visitor, saya ingin bisa langsung membuka aplikasi di browser tanpa instalasi, supaya saya bisa mencoba tanpa perlu mendaftar dulu.

**Acceptance Criteria:**
- [ ] Aplikasi bisa diakses langsung di `tasaf-kids.app` via browser mobile *(siap deploy)*
- [x] Tidak ada prompt wajib login di awal
- [x] Halaman home menampilkan world yang tersedia
- [x] Ada tombol "Mulai Bermain" yang langsung menuju pilihan misi
- [x] Loading time < 3 detik pada koneksi 4G
- [x] Tampilan responsif dan tidak overflow di layar 360px

**Definition of Done:**
- [x] Komponen Home.jsx dirender dengan benar
- [x] Tidak ada error console saat pertama buka
- [ ] Lighthouse performance score > 80 *(uji pasca-deploy)*
- [ ] Test di Chrome Android (Samsung Galaxy, Xiaomi) *(uji device fisik)*

**Story Points:** 3

---

### US-002 — Install PWA ke Home Screen ✅ *(Stage 1 Done — Tinggal Test Device Fisik)*
`[PLAYER]` `[PARENT]`

**Story:** Sebagai orang tua, saya ingin bisa install Tasaf Kids ke home screen HP, supaya anak mudah membuka aplikasi seperti app biasa.

**Acceptance Criteria:**
- [x] Browser menampilkan prompt "Tambahkan ke layar beranda" (ditangkap via `beforeinstallprompt`)
- [x] Ada tombol manual "Install App" di halaman Profil & Pengaturan
- [x] Setelah install, app terbuka fullscreen (`display: standalone`) tanpa browser bar
- [x] App icon tampil dengan logo Tasaf Kids di home screen (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- [x] Splash screen muncul saat pertama buka

**Definition of Done:**
- [x] `manifest.webmanifest` & `manifest.json` valid (icons, name, display: standalone)
- [x] Service worker Workbox terdaftar sukses saat build produksi
- [x] PWA installable criteria terpenuhi
- [ ] Test install di Android Chrome dan iOS Safari *(uji device fisik)*

**Story Points:** 5

---

### US-003 — Daftar Akun
`[PARENT]`

**Story:** Sebagai orang tua, saya ingin mendaftarkan akun dengan email, supaya progress anak tersimpan dan bisa diakses di HP lain.

**Acceptance Criteria:**
- [ ] Form register: email, password (min 8 karakter), username
- [ ] Validasi email format real-time
- [ ] Validasi password strength indicator
- [ ] Error message jelas jika email sudah terdaftar
- [ ] Setelah daftar, user otomatis login
- [ ] Akun baru mendapat subscription tier "free" otomatis
- [ ] Tidak ada proses verifikasi email wajib (verifikasi opsional)

**Acceptance Criteria - Error Cases:**
- [ ] Email invalid → "Format email tidak valid"
- [ ] Password < 8 karakter → "Password minimal 8 karakter"
- [ ] Email sudah ada → "Email sudah terdaftar, silakan login"
- [ ] Server error → "Terjadi kesalahan, coba lagi"

**Definition of Done:**
- [ ] `POST /v1/auth/register` mengembalikan 201 + JWT token
- [ ] User dan default subscription tersimpan di DB
- [ ] Form ditest dengan data valid, invalid, dan edge case
- [ ] Response time < 500ms

**Story Points:** 5

---

### US-004 — Login
`[PARENT]`

**Story:** Sebagai orang tua, saya ingin login dengan email dan password, supaya bisa mengakses progress anak yang sudah tersimpan.

**Acceptance Criteria:**
- [ ] Form login: email + password
- [ ] Tombol "Tampilkan password" (eye icon)
- [ ] JWT token disimpan dengan aman (memory + cookie)
- [ ] Setelah login, redirect ke halaman home dengan state loaded
- [ ] "Ingat saya" — auto-refresh token sampai 30 hari
- [ ] Login sebagai guest (tanpa akun) tetap bisa untuk free content

**Error Cases:**
- [ ] Email tidak terdaftar → "Email atau password salah"
- [ ] Password salah → "Email atau password salah" (tidak spesifik mana yang salah)
- [ ] Rate limit: 5 failed attempts → lock 15 menit

**Definition of Done:**
- [ ] `POST /v1/auth/login` mengembalikan JWT access + refresh token
- [ ] Zustand authStore terupdate setelah login sukses
- [ ] Auto-refresh token berjalan transparan
- [ ] Test brute-force protection

**Story Points:** 5

---

### US-005 — Buat Profil Anak
`[PARENT]`

**Story:** Sebagai orang tua, saya ingin membuat profil untuk nama anak dan memilih avatarnya, supaya game terasa personal untuk anak saya.

**Acceptance Criteria:**
- [ ] Bisa buat minimal 1 profil anak (free tier: 1 profil, premium: 3 profil)
- [ ] Input: nama anak, pilih avatar (6+ pilihan karakter)
- [ ] Avatar ditampilkan sebagai gambar karakter lucu
- [ ] Profil anak tampil di home screen setelah dibuat
- [ ] Bisa edit nama dan avatar kapanpun
- [ ] Bisa hapus profil dengan konfirmasi

**Definition of Done:**
- [ ] `POST /v1/children` membuat profil baru
- [ ] Avatar karakter dirender sebagai komponen React
- [ ] Progress misi terikat ke child_id, bukan user_id
- [ ] Test buat profil, edit, hapus

**Story Points:** 8

---

## Epic 2: Gameplay — Misi Dasar

### US-006 — Lihat Daftar World & Misi
`[PLAYER]`

**Story:** Sebagai anak, saya ingin melihat daftar world dan misi yang tersedia, supaya saya bisa memilih mana yang mau dimainkan.

**Acceptance Criteria:**
- [ ] Tampil daftar world (World 1, 2, 3 untuk free)
- [ ] Setiap world menampilkan: nama, thumbnail, jumlah misi, progress (x/5 misi)
- [ ] World yang belum unlock tampil sebagai gembok (locked)
- [ ] Tap world → tampil 5 misi di dalamnya
- [ ] Setiap misi menampilkan: judul, deskripsi singkat, tipe, bintang (jika sudah selesai), XP reward
- [ ] Misi yang sudah selesai tampil dengan centang + bintang yang diraih

**Definition of Done:**
- [ ] `useLevelData` hook berhasil load dari lokal atau server
- [ ] Komponen `WorldMap.jsx` dan `LevelSelect.jsx` dirender dengan benar
- [ ] Zustand state `unlockedWorlds` menentukan world mana yang bisa diakses
- [ ] Test dengan data offline dan online

**Story Points:** 5

---

### US-007 — Mulai Misi
`[PLAYER]`

**Story:** Sebagai anak, saya ingin menekan tombol "Mulai" pada misi yang dipilih, supaya kamera AR terbuka dan saya bisa mulai bermain.

**Acceptance Criteria:**
- [ ] Tombol "Mulai Misi" besar dan mudah di-tap (min 48px touch target)
- [ ] Muncul briefing misi singkat (judul + instruksi 1–2 kalimat)
- [ ] Tap "Siap!" → kamera terbuka + timer mulai countdown
- [ ] Objek/target misi muncul di AR view sesuai tipe misi
- [ ] HUD menampilkan: timer, score saat ini, target count remaining
- [ ] Animasi transisi dari menu ke AR view

**Definition of Done:**
- [ ] `useGameStore.startMission()` dipanggil dengan worldId dan missionId
- [ ] Kamera berhasil dibuka (cek permission request)
- [ ] AR canvas dirender di atas camera feed
- [ ] Timer countdown berjalan akurat
- [ ] Test di Android (Chrome) dan iOS (Safari)

**Story Points:** 8

---

### US-008 — Misi Color Hunt (Scan Warna)
`[PLAYER]`

**Story:** Sebagai anak, saya ingin mengarahkan kamera ke benda berwarna merah di sekitarku, supaya saya bisa menyelesaikan misi "Cari 3 Objek Merah".

**Acceptance Criteria:**
- [ ] Kamera aktif scan realtime untuk warna target
- [ ] Saat benda berwarna target terdeteksi, overlay hijau muncul di sekitar benda
- [ ] Tap pada overlay → 1 objek terhitung, animasi checkmark + XP +10
- [ ] Counter di HUD bertambah (1/3, 2/3, 3/3)
- [ ] Setelah hitcount terpenuhi → misi complete, reward screen muncul
- [ ] Deteksi warna toleransi: ± 15% dari nilai RGB target

**Edge Cases:**
- [ ] Cahaya terlalu gelap → tampil pesan "Cari tempat lebih terang"
- [ ] Tap bukan di area yang terdeteksi → tidak menghitung
- [ ] User mencoba tap berkali-kali di objek sama → hanya hitung 1x per objek (debounce 2 detik)

**Definition of Done:**
- [ ] `colorDetect.js` menganalisis canvas frame setiap 500ms
- [ ] False positive rate < 20% di kondisi normal
- [ ] Test di berbagai kondisi: dalam ruangan, luar ruangan, malam hari
- [ ] Performance: deteksi tidak membuat FPS < 30

**Story Points:** 13

---

### US-009 — Misi AR Spawn (Tangkap Objek 3D)
`[PLAYER]`

**Story:** Sebagai anak, saya ingin mengarahkan kamera ke langit dan mengetuk awan 3D yang muncul, supaya saya bisa menyelesaikan misi "Tangkap Awan 3D".

**Acceptance Criteria:**
- [ ] Objek 3D (awan/bola/bintang) muncul di kamera view setelah 2 detik
- [ ] Objek bergerak perlahan (floating animation)
- [ ] Tap pada objek → animasi "pecah" + partikel + SFX
- [ ] Objek menghilang dan re-spawn di posisi acak setelah ditangkap
- [ ] Counter bertambah di HUD
- [ ] Jika tap miss (tidak kena objek) → tidak ada efek

**Definition of Done:**
- [ ] Three.js `raycasting` berfungsi untuk deteksi tap pada 3D object
- [ ] Model `.glb` berhasil di-load via `@react-three/drei useGLTF`
- [ ] Spawn position acak dalam radius view area
- [ ] Animasi "pop" menggunakan keyframes Three.js
- [ ] Test: tap akurasi, spawn rate, performa di low-end device

**Story Points:** 13

---

### US-010 — Timer Countdown Misi
`[PLAYER]`

**Story:** Sebagai anak, saya ingin melihat sisa waktu yang jelas di layar, supaya saya tahu kapan misi akan berakhir.

**Acceptance Criteria:**
- [ ] Timer tampil besar di pojok atas (min 24px font)
- [ ] Format: MM:SS (contoh: 02:45)
- [ ] Timer berubah warna: hijau → kuning (30 detik) → merah (10 detik)
- [ ] Animasi pulse saat < 10 detik
- [ ] Timer tick sound setiap 1 detik di 10 detik terakhir
- [ ] Timer habis → game over screen muncul

**Definition of Done:**
- [ ] `useTimer.js` hook menggunakan `useRef` + `setInterval` (bukan `setTimeout`)
- [ ] Timer tidak drift > 100ms setelah 3 menit
- [ ] Test: misi complete sebelum timer habis, timer habis tanpa complete

**Story Points:** 3

---

### US-011 — Reward Screen Setelah Misi
`[PLAYER]`

**Story:** Sebagai anak, saya ingin melihat layar reward yang seru setelah misi selesai, supaya saya merasa berhasil dan semangat lanjut ke misi berikutnya.

**Acceptance Criteria:**
- [ ] Animasi bintang 1–3 muncul dengan efek satu per satu (sequential)
- [ ] Tampil total XP yang didapat dengan animasi count-up
- [ ] Tampil karakter avatar dengan ekspresi senang
- [ ] Tombol "Lanjut" ke misi berikutnya
- [ ] Tombol "Ulangi" untuk coba lagi dengan score lebih tinggi
- [ ] Jika misi terakhir di world → animasi "World Complete!" spesial
- [ ] Efek suara selebrasi + background musik gembira

**Definition of Done:**
- [ ] `RewardScreen.jsx` menerima props: stars, xpGained, missionName
- [ ] Animasi bintang menggunakan Framer Motion `staggerChildren`
- [ ] XP counter animasi menggunakan `animate` dari Framer Motion
- [ ] Sound effect `success.mp3` play otomatis
- [ ] Test: 1 bintang, 2 bintang, 3 bintang, world complete

**Story Points:** 8

---

### US-012 — Game Over (Waktu Habis)
`[PLAYER]`

**Story:** Sebagai anak, saya ingin tahu dengan jelas bahwa waktu habis, supaya saya bisa mencoba lagi.

**Acceptance Criteria:**
- [ ] Layar "Waktu Habis!" muncul dengan animasi yang tidak menakutkan
- [ ] Tampil progress yang dicapai (misal: "Kamu dapat 2 dari 3 objek!")
- [ ] Tombol "Coba Lagi" yang besar
- [ ] Tombol "Kembali ke Menu"
- [ ] Progress tidak tersimpan jika tidak complete
- [ ] Tidak ada efek suara yang terlalu dramatis/keras (anak-anak sensitivity)

**Definition of Done:**
- [ ] `GameOver.jsx` component dengan animasi masuk
- [ ] `gameStore.reset()` dipanggil saat tombol coba lagi
- [ ] Progress hanya tersimpan ke IndexedDB saat misi complete

**Story Points:** 3

---

## Epic 3: Progress & Leaderboard

### US-013 — Simpan Progress Lokal (Offline)
`[PLAYER]`

**Story:** Sebagai anak, saya ingin progress misi saya tersimpan meskipun HP tidak ada internet, supaya progress tidak hilang.

**Acceptance Criteria:**
- [ ] Progress (misi complete, bintang, XP) tersimpan ke IndexedDB setelah setiap misi selesai
- [ ] Data tetap ada setelah browser ditutup dan dibuka lagi
- [ ] Progress tampil dengan benar di World Map (misi mana yang sudah selesai)
- [ ] XP total akumulatif terupdate di profile
- [ ] Data tidak hilang saat update PWA

**Definition of Done:**
- [ ] `db.progress.put()` dipanggil setelah `completeMission()`
- [ ] Zustand store di-rehydrate dari IndexedDB saat pertama buka
- [ ] Test: complete misi → tutup browser → buka lagi → cek progress masih ada
- [ ] Test di mode airplane (no internet)

**Story Points:** 5

---

### US-014 — Sync Progress ke Server (Online)
`[PARENT]` `[PLAYER]`

**Story:** Sebagai orang tua, saya ingin progress anak tersinkron ke server, supaya bisa dilihat di HP lain atau setelah ganti HP.

**Acceptance Criteria:**
- [ ] Auto-sync terjadi setiap kali misi selesai (jika ada internet)
- [ ] Manual sync bisa dipicu dari halaman profile
- [ ] Saat sync berhasil, ada indikator kecil "✓ Tersinkron"
- [ ] Jika offline, progress queue dan sync saat online kembali
- [ ] Conflict resolution: ambil data dengan timestamp paling baru
- [ ] Progress dari device lain otomatis ter-load saat login di device baru

**Definition of Done:**
- [ ] `useBackendSync.syncToServer()` dipanggil after `completeMission()`
- [ ] Queue offline progress menggunakan IndexedDB `syncQueue` table
- [ ] Background sync via Service Worker `sync` event
- [ ] Test: complete misi offline → nyalakan internet → verify server dapat data

**Story Points:** 8

---

### US-015 — Leaderboard Lokal
`[PLAYER]`

**Story:** Sebagai anak, saya ingin melihat ranking score tertinggi di HP saya, supaya bisa bersaing dengan saudara atau teman yang pakai HP sama.

**Acceptance Criteria:**
- [ ] Tampil top 10 skor dari IndexedDB lokal
- [ ] Bisa masukkan nama untuk setiap skor baru
- [ ] Tampilkan: rank, nama, total XP, jumlah misi complete
- [ ] Highlight row untuk profil anak yang sedang aktif
- [ ] Sort by total XP descending

**Definition of Done:**
- [ ] `ScoreBoard.jsx` membaca dari `db.scores` IndexedDB
- [ ] Dapat diakses dari BottomNav
- [ ] Test dengan 0, 1, dan 10+ data

**Story Points:** 3

---

### US-016 — Leaderboard Global
`[PLAYER]`

**Story:** Sebagai anak, saya ingin melihat siapa saja pemain terbaik dari seluruh Indonesia, supaya saya punya target untuk dicapai.

**Acceptance Criteria:**
- [ ] Tampil top 100 player global
- [ ] Data: rank, username, total XP, jumlah misi, avatar
- [ ] Highlight row untuk profile sendiri (scroll to position)
- [ ] Leaderboard di-cache di lokal, refresh setiap 1 jam
- [ ] Tombol refresh manual
- [ ] Hanya tersedia untuk user yang sudah login

**Definition of Done:**
- [ ] `GET /v1/game/leaderboard` mengembalikan top 100
- [ ] Response di-cache di IndexedDB dengan TTL 1 jam
- [ ] Loading skeleton saat fetch
- [ ] Test: user belum di top 100, user di top 10, refresh

**Story Points:** 5

---

## Epic 4: Subscription & Premium

### US-017 — Lihat Batasan Free Tier
`[PLAYER]` `[PARENT]`

**Story:** Sebagai pengguna free, saya ingin tahu dengan jelas apa saja yang bisa saya akses secara gratis, supaya tidak kecewa saat menemukan konten terkunci.

**Acceptance Criteria:**
- [ ] World 4+ tampil dengan label "Premium" + ikon gembok
- [ ] Tap world premium → modal penjelasan singkat (bukan error)
- [ ] Modal menampilkan: apa saja yang unlock, harga Rp 14.000/bulan
- [ ] Ada tombol "Lihat Detail" dan "Upgrade Sekarang"
- [ ] Tidak ada barrier annoying — user bisa dismiss modal
- [ ] Counter "X misi tersedia gratis" di halaman world

**Definition of Done:**
- [ ] `PremiumPrompt.jsx` component dengan Framer Motion animation
- [ ] `useSubscription` hook mengembalikan tier dari Zustand/server
- [ ] Test: free user, premium user, guest user

**Story Points:** 5

---

### US-018 — Upgrade ke Premium
`[PARENT]`

**Story:** Sebagai orang tua, saya ingin melakukan pembayaran Rp 14.000 untuk upgrade ke premium, supaya anak saya bisa mengakses semua world.

**Acceptance Criteria:**
- [ ] Halaman upgrade menampilkan: harga, daftar fitur premium, perbandingan free vs premium
- [ ] Tap "Upgrade" → redirect ke Midtrans Snap payment page
- [ ] Support metode bayar: transfer bank, GoPay, OVO, Dana, QRIS
- [ ] Setelah bayar sukses → redirect kembali ke app dengan status premium
- [ ] Konfirmasi email dikirim (opsional, Phase 3.5)
- [ ] Status premium aktif dalam < 30 detik setelah pembayaran
- [ ] Bisa cancel subscription kapanpun dari halaman profile

**Definition of Done:**
- [ ] `POST /v1/subscription/upgrade` membuat Midtrans Snap token
- [ ] Midtrans webhook `POST /v1/webhook/payment` mengupdate DB
- [ ] Frontend poll `/v1/subscription` setiap 5 detik setelah redirect
- [ ] Test di Midtrans sandbox: success, pending, failed
- [ ] Test: bayar → kembali ke app → world premium terbuka

**Story Points:** 13

---

### US-019 — Cek Status Subscription
`[PARENT]` `[PLAYER]`

**Story:** Sebagai pengguna, saya ingin tahu kapan subscription premium saya berakhir, supaya saya bisa memperpanjang tepat waktu.

**Acceptance Criteria:**
- [ ] Halaman profile menampilkan: tier saat ini, tanggal berakhir (jika premium)
- [ ] Notifikasi in-app 3 hari sebelum berakhir
- [ ] Jika expired → otomatis turun ke free tier
- [ ] Konten premium yang sudah dibuka → terkunci kembali saat expired
- [ ] Progress yang sudah dicapai tidak hilang meski turun ke free

**Definition of Done:**
- [ ] `GET /v1/subscription` mengembalikan tier + expires_at
- [ ] Cron job atau middleware check expiry setiap request
- [ ] Test: active premium, expired premium, non-subscriber

**Story Points:** 5

---

## Epic 5: Admin — Content Management

### US-020 — Login Admin
`[ADMIN]`

**Story:** Sebagai admin, saya ingin login ke dashboard khusus admin, supaya saya bisa mengelola konten level tanpa akses ke produksi langsung.

**Acceptance Criteria:**
- [ ] Route `/admin` hanya bisa diakses user dengan role `admin`
- [ ] Non-admin yang coba akses → redirect ke 403 page
- [ ] Admin login dengan email + password yang sama dengan user biasa
- [ ] Role `admin` hanya bisa di-set via DB langsung (tidak via UI)

**Definition of Done:**
- [ ] `middleware.AdminOnly()` cek `user.role == 'admin'`
- [ ] Test: akses `/admin` sebagai user, sebagai admin
- [ ] Response 403 untuk unauthorized

**Story Points:** 3

---

### US-021 — Buat Level Baru
`[ADMIN]`

**Story:** Sebagai admin, saya ingin membuat level/world baru melalui dashboard, supaya saya bisa menambah konten premium tanpa harus mengubah kode atau re-deploy.

**Acceptance Criteria:**
- [ ] Form create level: world_id, world_name, difficulty, required_tier
- [ ] Editor JSON untuk konten misi (textarea dengan syntax highlight)
- [ ] Validasi JSON sebelum submit
- [ ] Level baru tersimpan sebagai DRAFT (belum live)
- [ ] Preview sederhana konten misi
- [ ] Bisa upload thumbnail world (opsional Phase 3.5)

**Definition of Done:**
- [ ] `POST /v1/admin/levels` membuat record dengan `is_draft=true`
- [ ] Frontend JSON editor menggunakan `textarea` + JSON.parse validation
- [ ] Test: JSON valid, JSON invalid, field kosong

**Story Points:** 8

---

### US-022 — Edit & Publish Level
`[ADMIN]`

**Story:** Sebagai admin, saya ingin mengedit draft level dan mempublishnya ketika sudah siap, supaya perubahan konten bisa langsung live tanpa re-deploy.

**Acceptance Criteria:**
- [ ] Bisa edit konten level yang sudah ada
- [ ] Edit → status kembali jadi DRAFT
- [ ] Tombol "Publish" → level menjadi live dan muncul di game
- [ ] Konfirmasi dialog sebelum publish
- [ ] Setelah publish → cache `/v1/content/levels` otomatis invalid
- [ ] History versi tersimpan (bisa lihat versi sebelumnya)

**Definition of Done:**
- [ ] `PUT /v1/admin/levels/:id` mengupdate content dan set `is_draft=true`
- [ ] `POST /v1/admin/levels/:id/publish` membuat version record + set `is_draft=false`
- [ ] Cache Redis/memory di-clear setelah publish
- [ ] Test: edit → publish → cek di client level muncul

**Story Points:** 8

---

### US-023 — Hapus/Unpublish Level
`[ADMIN]`

**Story:** Sebagai admin, saya ingin bisa menarik/menghapus level yang sudah published, supaya saya bisa menghapus konten yang bermasalah.

**Acceptance Criteria:**
- [ ] Tombol "Unpublish" → level kembali ke draft, tidak terlihat di game
- [ ] Tombol "Hapus" → soft delete, data masih ada tapi tidak bisa diakses
- [ ] Konfirmasi dialog sebelum hapus
- [ ] Progress user yang sudah complete level tersebut tidak hilang
- [ ] User yang sedang main level saat di-unpublish → misi selesai, tidak bisa akses lagi setelahnya

**Definition of Done:**
- [ ] Soft delete: set `is_draft=true` bukan DELETE dari DB
- [ ] Cache di-invalidate setelah unpublish
- [ ] Test: unpublish level yang sedang dimainkan

**Story Points:** 5

---

### US-024 — Lihat Statistik
`[ADMIN]`

**Story:** Sebagai admin, saya ingin melihat statistik penggunaan aplikasi, supaya saya tahu konten apa yang populer dan berapa revenue yang masuk.

**Acceptance Criteria:**
- [ ] Dashboard menampilkan: total user, DAU, total subscriber premium
- [ ] Grafik: misi completion rate per world
- [ ] Revenue bulan ini (dari subscription aktif)
- [ ] Top 10 misi terpopuler
- [ ] Export data sebagai CSV (Phase 3.5)

**Definition of Done:**
- [ ] `GET /v1/admin/stats` mengembalikan aggregate data
- [ ] Dashboard menggunakan Chart.js atau Recharts
- [ ] Data di-cache 15 menit
- [ ] Test dengan data 0, sedikit, dan banyak

**Story Points:** 8

---

## Epic 6: UX & Aksesibilitas

### US-025 — Minta Izin Kamera dengan Baik
`[PLAYER]`

**Story:** Sebagai anak, saya ingin diberi tahu dengan cara yang menyenangkan kenapa aplikasi perlu kamera, supaya saya (atau orang tua) bisa dengan percaya diri mengizinkan akses kamera.

**Acceptance Criteria:**
- [ ] Sebelum request permission, muncul layar penjelasan bergambar
- [ ] Penjelasan singkat: "Tasaf Kids perlu kamera untuk melihat dunia AR"
- [ ] Tombol "Izinkan Kamera" → baru trigger browser permission
- [ ] Jika ditolak → instruksi cara enable di settings browser
- [ ] Tidak ada request permission langsung tanpa penjelasan
- [ ] Jika kamera tidak tersedia → fallback ke mode "virtual" (tanpa AR)

**Definition of Done:**
- [ ] Permission flow diimplementasi di `useARDetection.js`
- [ ] Fallback mode berfungsi untuk device tanpa kamera
- [ ] Test: izin diterima, izin ditolak, device tanpa kamera

**Story Points:** 5

---

### US-026 — Main Offline Setelah Install
`[PLAYER]`

**Story:** Sebagai anak, saya ingin tetap bisa bermain meski tidak ada WiFi, supaya saya bisa main di mana saja.

**Acceptance Criteria:**
- [ ] Semua asset (model 3D, audio, UI) ter-cache di service worker setelah install
- [ ] Free tier (World 1–3) bisa dimainkan full offline
- [ ] Saat offline, tidak ada error screen — hanya fitur sync yang tidak tersedia
- [ ] Indikator kecil "Offline" di status bar saat tidak ada internet
- [ ] Progress tetap tersimpan lokal saat offline

**Definition of Done:**
- [ ] Service Worker cache semua static assets pada install
- [ ] Workbox `precacheAndRoute` mengcover semua asset
- [ ] Test di airplane mode: load app, pilih misi, complete misi, check progress tersimpan

**Story Points:** 5

---

### US-027 — Feedback Suara yang Tepat
`[PLAYER]`

**Story:** Sebagai anak, saya ingin ada efek suara yang menyenangkan saat berhasil menangkap objek, supaya gameplay terasa lebih seru dan rewarding.

**Acceptance Criteria:**
- [ ] Suara "ting!" saat objek berhasil ditangkap
- [ ] Suara selebrasi saat misi complete
- [ ] Background musik yang ceria (loop, volume 30%)
- [ ] Suara countdown di 10 detik terakhir
- [ ] Setting mute/unmute di halaman settings
- [ ] Volume tidak terlalu keras untuk anak-anak (max dB terkontrol)
- [ ] Tidak ada suara agresif atau menakutkan

**Definition of Done:**
- [ ] `audio.js` Howler manager dengan semua SFX terdaftar
- [ ] Mute state tersimpan di Zustand + localStorage
- [ ] Semua audio file < 100KB (compress MP3)
- [ ] Test: mute, unmute, volume level, audio tidak overlap

**Story Points:** 5

---

## Story Point Summary

| Epic | Stories | Total SP | Phase |
|------|---------|----------|-------|
| Onboarding & Akses | US-001 – US-005 | 26 | Phase 1–2 |
| Gameplay Dasar | US-006 – US-012 | 53 | Phase 1 |
| Progress & Leaderboard | US-013 – US-016 | 21 | Phase 1–2 |
| Subscription & Premium | US-017 – US-019 | 23 | Phase 3 |
| Admin CMS | US-020 – US-024 | 32 | Phase 3 |
| UX & Aksesibilitas | US-025 – US-027 | 15 | Phase 1 |
| **Total** | **27 stories** | **170 SP** | |

*Estimasi: 1 SP ≈ 4 jam kerja. 170 SP ≈ 680 jam ≈ 10 minggu fulltime.*
*Dengan AI coding agent: estimasi 50% lebih cepat → ~5–6 minggu.*

---

## Backlog & Status Implementasi Seluruh Epic (Update 2026-12-09)

Seluruh **27 User Stories (Epic 1 s.d. Epic 6)** ditambah **Modul Baru Tasaf Logic Quest 3D** telah selesai diimplementasikan di `frontend/` dan `server/`:

- ✅ **Epic 1 (Onboarding, Auth & Profil Anak — US-001..US-005)**: Akses langsung tanpa login, install PWA, registrasi/login JWT + refresh + proteksi brute-force, serta pengelolaan multi-profil anak (Free 1 profil, Premium 3 profil).
- ✅ **Epic 2 (Gameplay AR Dasar — US-006..US-012)**: 6 World AR (18 misi: `color_hunt`, `ar_spawn`, `time_attack`), timer berwarna + tick, `RewardScreen` beranimasi, dan `GameOverScreen` ramah anak.
- ✅ **Epic 3 (Progress, Cloud Sync & Leaderboard — US-013..US-016)**: Simpan offline di IndexedDB (`Dexie`), antrean sinkronisasi otomatis ke server Go (`syncQueue`), Leaderboard Lokal Top 10, dan Global Leaderboard Top 100.
- ✅ **Epic 4 (Subscription & Premium — US-017..US-019)**: Gating World 4–6 & Unit 4–5 Logic Quest, modal `PremiumPrompt` Rp 14.000/bulan, transaksi Midtrans Snap + webhook SHA-512 + simulasi sandbox, bonus kode referral +14 hari, dan pengecekan masa aktif otomatis.
- ✅ **Epic 5 (Admin CMS — US-020..US-024)**: Proteksi role `admin`, dashboard statistik (user, DAU, subscriber, MRR IDR, top misi), buat/edit JSON level, publish/unpublish, dan rollback versi level.
- ✅ **Epic 6 (UX, Kamera, Offline & Audio — US-025..US-027)**: Layar izin kamera ramah anak + fallback Mode Virtual, indikator & precache offline Workbox, serta Web Audio synthesizer ramah anak dengan toggle mute.
- ✅ **Epic Tambahan (Tasaf Logic Quest 3D)**: Jalur belajar bertahap ala Duolingo (5 Unit, 20 Stage Mudah → Sulit untuk usia 5–10 tahun) dengan diorama pulau 3D gratis berbasis Three.js.

**Total Phase 1:** ~82 SP ≈ 4 minggu fulltime

---

*Tasaf Kids User Stories v1.0 | Dibuat berdasarkan Product & Technical Plan*
