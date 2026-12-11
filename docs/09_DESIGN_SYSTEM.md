# Tasaf Kids — Design System & Visual Guidelines

> **Tema Identitas Visual:** *"Bright Cosmic Explorer"* — Langit Biru Muda Cerah, Ekspedisi Planet Hidup, & Kartu Kaca Kosmik (*Frosted Sky-Blue Glass*).
> Dokumen ini adalah acuan wajib untuk menjaga konsistensi UI/UX di seluruh halaman, misi AR, maupun modul **Petualangan Logika 3D** ke depannya.

---

## 1. Filosofi Desain (Ramah Anak Usia 5–12 Tahun)

1. **Cerah, Segar, & Hidup (Bukan Ungu Gelap Monoton)**:
   - Latar utama menggunakan gradasi **biru muda langit kosmik (`Sky 300 → Sky 500 → Blue 600`)**, bukan ungu tua polos.
   - Atmosfer diperkaya dengan **objek langit yang terus bergerak halus** (planet bercincin, planet es aqua, bulan kecil, bintang berkelip, komet melintas, dan siluet awan berlapis di ufuk bawah) untuk memicu rasa ingin tahu anak tanpa mengganggu fokus membaca.
2. **Hierarki Kartu Kaca Biru (*Frosted Deep-Sky Glass*) + Ilustrasi Kotak Kiri**:
   - Menggantikan kartu putih kaku dengan permukaan kaca biru transparan (`bg-sky-900/45 backdrop-blur-md border border-sky-200/35`) sehingga pergerakan bintang & planet tetap terasa menyatu di belakang UI, sambil menjaga kontras teks putih tetap tajam.
   - Setiap kartu dunia/misi wajib memiliki **Thumbnail Ilustrasi Kotak (`rounded-2xl`) di sisi kiri** agar anak usia dini (5–7 tahun) dapat mengenali tema hanya lewat visual sebelum membaca teks.
3. **Aksen Oranye-Amber Hangat untuk Fokus Utama (CTA & Progres)**:
   - Di atas dominasi biru muda & biru tua, warna **Amber–Oranye (`from-amber-400 to-orange-500`)** dipakai secara spesifik untuk kartu target utama (*Hero Progress Banner*), lencana XP/Bintang, dan tombol sorotan penting sehingga mata anak langsung tertuju ke aksi utama.

---

## 2. Palet Warna & Design Tokens Resmi

Konfigurasi token warna terdaftar di `frontend/tailwind.config.js`:

### A. Latar Langit & Permukaan (`cosmic`)

| Token / Class Tailwind | Kode Hex / Nilai | Penggunaan Utama |
|------------------------|------------------|------------------|
| `from-sky-300 via-sky-500 to-blue-600` | `#7DD3FC → #0EA5E9 → #2563EB` | Varian utama `day-sky` pada `<CosmicBackground />` (Home, WorldMap, Loading, Diorama 3D) |
| `from-sky-500 via-sky-600 to-blue-700` | `#0EA5E9 → #0284C7 → #1D4ED8` | Varian `deep-sky` pada layar izin kamera & Mode Virtual AR |
| `bg-sky-900/45 backdrop-blur-md` | `rgba(12, 74, 110, 0.45)` | Permukaan kartu utama (*World Card*, *Mission Card*, *Leaderboard Row*) |
| `border-sky-200/35` | `rgba(186, 230, 253, 0.35)` | Garis tepi kilau kaca (*glass highlight border*) pada kartu & pill |
| `bg-sky-900/85 backdrop-blur-lg` | `rgba(12, 74, 110, 0.85)` | Bar Navigasi Bawah (*Bottom Nav*) agar menyatu dengan tema langit |
| **PWA `theme_color`** | `#0EA5E9` (`cosmic-500`) | Warna status bar mobile (`index.html`, `manifest.json`, `vite.config.js`) |

### B. Aksen, Tombol & Status Semantik

| Peran Visual | Class Tailwind Standar | Keterangan |
|--------------|------------------------|------------|
| **Hero Progress Banner** | `bg-gradient-to-r from-amber-400 via-orange-400 to-orange-500 text-slate-950` | Banner ajakan misi di atas daftar dunia lengkap dengan *progress bar* `bg-yellow-200` |
| **Primary Action Button (Blue)** | `bg-gradient-to-r from-sky-400 to-blue-500 text-white border border-sky-200/50` | Tombol `"▶️ Mulai Misi"` pada kartu misi & tombol simpan profil |
| **Execute / Confirm Button (Green)** | `bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950` | Tombol eksekusi gameplay seperti `"▶️ Jalan!"` di Logic Quest 3D |
| **XP / Star / Pro Badge** | `bg-amber-400 text-slate-950` atau `bg-amber-400/25 text-amber-200` | Indikator koin bintang `★ XP`, mahkota `👑 PRO`, & petunjuk `💡` |
| **Status Kesulitan** | Mudah: `emerald` · Sedang: `amber` · Sulit: `rose` | Gunakan latar transparan `/25` + border `/40` di atas kartu biru |

---

## 3. Arsitektur Background Animasi (`CosmicBackground.jsx`)

Seluruh layar non-kamera **wajib** memakai komponen `src/components/ui/CosmicBackground.jsx` daripada menulis class gradasi manual.

### Elemen Langit yang Bergerak Kontinu
1. **Planet Bercincin (Kanan Atas)**: Animasi `animate-planet-slow` (`14s ease-in-out infinite`) — melayang lembut secara diagonal dengan sedikit rotasi.
2. **Planet Es Aqua & Bulan Kecil (Kiri Tengah)**: Animasi `animate-planet-medium` (`10s ease-in-out infinite`) — mengorbit perlahan dengan efek napas halus (`scale 1 → 1.05`).
3. **Planet Gelembung Biru Muda (Kanan Bawah)**: Animasi `animate-planet-slow` dengan `animation-delay: 2.5s` agar gerakan antar-planet tidak kaku bersamaan.
4. **Garis Orbit Putus-putus**: Animasi `animate-planet-spin` (`36s linear infinite`).
5. **10 Bintang Kilau 4-Sudut**: Animasi `animate-star-twinkle` (`3.2s ease-in-out infinite`) dengan `delay` bertingkat (`0s` s.d. `2.7s`).
6. **Komet Melintas**: Animasi `animate-comet` (`9s ease-in-out infinite`) yang meluncur lembut melintasi langit setiap beberapa detik.
7. **Dua Lapis Siluet Awan Horizon**: Animasi `animate-cloud-drift` (`22s ease-in-out infinite`) di bagian bawah layar untuk memberi kedalaman lanskap seperti buku cerita bergambar.

### Aturan Performa & Aksesibilitas Animasi
- **60 FPS Mobile-Safe**: Hanya animasikan properti komposit GPU (`transform: translate3d`, `rotate`, `scale`, dan `opacity`). **Dilarang** menganimasikan `top`, `left`, `width`, `height`, atau `filter: blur()`.
- **Zero Asset Bloat (`0 KB`)**: Semua planet, bintang, dan awan digambar dengan inline SVG ringan sehingga langsung tampil `0ms` secara *offline*.
- **Non-Blocking**: Container utama `<CosmicBackground />` wajib memiliki `pointer-events-none` dan `aria-hidden="true"`.
- **Reduced Motion**: Semua elemen bergerak wajib menyertakan class `cosmic-animated` yang otomatis mematikan animasi jika perangkat pengguna mengaktifkan `prefers-reduced-motion: reduce`.
- **Integrasi Kanvas 3D**: Pada komponen Three.js (`DioramaStage3D.jsx`), gunakan `<Canvas gl={{ alpha: true }}>` di atas `<CosmicBackground />` agar pulau puzzle 3D melayang langsung di langit berplanet!

---

## 4. Pola Tata Letak Layar (3 Pola Standar)

### Pola 1 — Layar Menu Utama (`Home.jsx` + `WorldMap.jsx`)
- **Header**: Lingkaran Avatar berbingkai putih transparan (`44×44px`) di kiri + sapaan nama anak; Pill XP gelap transparan (`bg-sky-900/45`) dengan ikon bintang emas bulat di kanan.
- **Konten**: Judul bagian putih tebal (`font-extrabold drop-shadow-sm`), diikuti *Hero Banner Oranye*, diikuti daftar kartu *Frosted Sky-Blue* dengan *thumbnail* kotak berilustrasi di kiri.
- **Bottom Nav**: Bar biru tua transparan (`bg-sky-900/85`), tab aktif ditandai kapsul `bg-sky-400/30 border border-sky-200/40`.

### Pola 2 — Layar Daftar Misi (`LevelSelect.jsx` + `MissionCard.jsx`)
- Tombol kembali bulat (`w-10 h-10 rounded-full bg-sky-900/45`) di kiri judul planet/dunia.
- Setiap `MissionCard` menampilkan kotak ilustrasi tipe misi (`56×56px`, `rounded-2xl`) di kiri, judul & deskripsi singkat, deretan bintang di kanan atas, deretan *badge* informasi (kesulitan, waktu, target, `+XP`), serta tombol biru cerah selebar kartu (`min-h-[48px]`).

### Pola 3 — Layar Bermain Full-Screen (`Game.jsx` & `LogicStagePlayer.jsx`)
- **Wajib Full-Screen (`fixed inset-0 z-40`)**: Saat misi AR atau stage Logika 3D dimulai, layar permainan **wajib menutup Header dan Bottom Nav utama** agar tidak ada tombol permainan di bawah yang tertutup oleh navigasi utama!
- **Wajib Ada Pemandu Kontekstual (*Coach Banner*)**: Tampilkan pita instruksi singkat 1 kalimat di bagian atas dan penunjuk visual (`👆`) untuk aksi pertama sehingga anak tidak pernah bingung harus melakukan apa setelah menekan tombol Mulai.

---

## 5. Tipografi, Ukuran Sentuh & Checklist Konsistensi

- **Ketebalan Huruf**: Gunakan `font-extrabold` untuk judul halaman, judul kartu, angka skor/XP, dan label tombol agar mudah terbaca oleh anak-anak di luar ruangan.
- **Ukuran Sentuh Minimum (*Touch Target*)**: Seluruh tombol interaktif wajib memiliki tinggi minimal **`44px`–`48px`** (`min-h-[44px]` atau `min-h-[48px]`) dan efek tekan `active:scale-95`.
- **Sudut Membulat Ramah Anak**: Gunakan `rounded-2xl` (`16px`) untuk kartu & tombol besar, serta `rounded-3xl` (`24px`) untuk modal popup (`RewardScreen`, `GameOverScreen`, `PremiumPrompt`, `AuthModal`).

### Checklist Sebelum Menambah Halaman / Komponen Baru
- [ ] Apakah latar sudah memakai `<CosmicBackground />` (bukan gradasi ungu lama)?
- [ ] Apakah kartu di atas latar langit menggunakan gaya *Frosted Sky-Blue* (`bg-sky-900/45 border-sky-200/35`) dengan kontras teks putih/`sky-100` yang jelas?
- [ ] Jika layar berupa gameplay aktif, apakah sudah memakai `fixed inset-0 z-40` agar tidak tertutup Bottom Nav?
- [ ] Apakah semua tombol memiliki `min-h-[44px]` / `min-h-[48px]` dan petunjuk langkah yang jelas untuk anak usia 5–10 tahun?
- [ ] Jika menambah animasi dekoratif baru, apakah sudah memakai class `cosmic-animated` dan hanya menganimasikan `transform`/`opacity`?
