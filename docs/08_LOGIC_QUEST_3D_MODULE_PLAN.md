# Tasaf Logic Quest 3D — Blueprint Modul Game Berpikir Logis Bergaya Duolingo (100% Gratis)

> **Status Implementasi (2026-12-09):** ✅ **SELESAI DIIMPLEMENTASIKAN & TERUJI!**
> Modul ini telah aktif di `frontend/src/modules/logic-quest/` lengkap dengan **5 Unit (20 Stage Mudah → Sulit)**, mesin simulasi deterministik (`gridSimulator.js`), peta jalur vertikal ala Duolingo (`SkillPathMap.jsx`), arena pulau 3D isometrik Three.js (`DioramaStage3D.jsx`), dan telah lulus verifikasi otomatis 20/20 stage di `tests/unit/logicQuestSimulator.test.js`.

---

## 1. Mengapa Modul Ini Sangat Sinergis dengan Tasaf Kids?

- **Melengkapi Sesi Bermain Anak**:
  - **Mode Eksplorasi AR** mengajak anak **aktif bergerak fisik** di luar/dalam rumah.
  - **Mode Logic Quest 3D** menjadi aktivitas tenang (*calm cognitive play*) saat hujan, malam hari, atau di perjalanan untuk melatih **otak logis & pemecahan masalah**.
- **Satu Ekosistem XP & Profil**:
  - Anak tetap memakai profil, avatar, tabungan XP, bintang, dan Leaderboard yang sama di Tasaf Kids.
- **Biaya Tambahan Rp 0**:
  - Memanfaatkan `Three.js` dan `@react-three/fiber` yang **sudah terpasang** di `frontend/`, berjalan langsung di browser PWA & *offline* tanpa lisensi game engine berbayar!

---

## 2. Desain UX & Kurikulum Bergaya Duolingo (Usia 5–10 Tahun, Mudah → Sulit)

### Prinsip Ramah Anak Usia 5–10 Tahun
1. **Minim Teks & Panduan Bertahap Otomatis (*Interactive Coach*)**:
   - Mode stage terbuka *full-screen* bebas distraksi.
   - Dilengkapi **Panah Arah Hadap 3D Kuning** di depan kaki robot, **Titik Jejak Rencana (*Live Path Preview*)** di atas ubin 3D setiap kartu ditambahkan, penunjuk animasi **`👆 Ketuk!`** & **`👆 Tekan!`**, tombol **`💡 Petunjuk`** instan, serta panduan visual **`❓ Cara Main`**.
2. **Bite-Sized Stages (2–4 Menit per Stage)**: Satu stage dapat diselesaikan cepat sehingga anak merasakan kepuasan (*micro-wins*) seperti menyelesaikan 1 pelajaran Duolingo.
3. **Belajar dari Kesalahan Tanpa Frustrasi**: Jika langkah karakter salah (misal terhalang batu), karakter 3D berhenti dengan pesan ramah dan anak dapat langsung menghapus/mengubah kartu atau menekan **`💡 Petunjuk`**.

### Struktur Peta Jalur (Duolingo-Style Path)

```text
          ( 🏁 Peti Hadiah Unit 1 )
                     ▲
               [ ⭐ Stage 1-5 ]  ← Tantangan Boss Mini (Gabungan)
                    ╱
          [ ⭐ Stage 1-4 ]       ← Belok Kiri & Kanan 3D
               ╲
               [ ⭐ Stage 1-3 ]  ← Hindari Rintangan Batu
                    ╱
          [ ⭐ Stage 1-2 ]       ← Maju 3 Langkah
               ╲
               [ ▶️ Stage 1-1 ]  ← Mulai! (1 Langkah ke Bintang)
```

### Kurikulum 5 Unit Bertahap (Mudah → Sulit)

| Unit | Target Usia Awal | Kemampuan Kognitif | Mekanik Gameplay 3D | Tingkat Kesulitan |
|------|------------------|--------------------|---------------------|-------------------|
| **Unit 1: Langkah Pertama** | 5–6 thn | **Sequencing & Spasial Dasar** (Urutan sebab-akibat) | Susun kartu panah (`⬆️ Maju`, `↩️ Belok Kiri`, `↪️ Belok Kanan`) lalu tekan **▶️ Jalan!** untuk mengantar karakter 3D ke Bintang di pulau 3×3 dan 4×4. | ⭐ Mudah |
| **Unit 2: Jembatan Pola** | 6–7 thn | **Pattern Recognition** (Mengenali pola warna/bentuk) | Jembatan pulau 3D memiliki batu loncatan berpola (`Merah → Biru → Merah → ?`). Anak memilih balok 3D yang tepat untuk menyambung jembatan sebelum menyeberang. | ⭐⭐ Mudah–Sedang |
| **Unit 3: Tombol & Gerbang** | 7–8 thn | **Dekomposisi Masalah** (Merencanakan sub-tujuan) | Pintu kristal tertutup! Anak harus mengarahkan karakter mendorong peti kayu 3D ke atas **Tombol Tekan** terlebih dahulu agar gerbang terbuka. | ⭐⭐⭐ Sedang |
| **Unit 4: Mantra Ulangi** | 8–9 thn | **Efisiensi & Loops** (Pengenalan perulangan) | Slot langkah dibatasi (misal maksimal 3 kartu untuk jalan 8 petak). Anak memakai kartu khusus **`🔁 Ulangi 4x [Maju + Lompat]`** untuk menang 3 bintang! | ⭐⭐⭐⭐ Sedang–Sulit |
| **Unit 5: Sensor Pintar** | 9–10 thn | **Logika Kondisional & Strategi** (*If-Else* & rintangan dinamis) | Ubin es licin & platform bergerak! Anak menyusun aturan logis: **`Jika [Ubin Biru] maka [Lompat]`**, memilih rute terpendek dari 2 cabang jalan. | ⭐⭐⭐⭐⭐ Sulit |

**Sistem Bintang 1–3 di Logic Quest:**
- **1 Bintang**: Berhasil mencapai tujuan.
- **2 Bintang**: Berhasil mencapai tujuan + mengambil bonus koin/bintang sampingan.
- **3 Bintang**: Berhasil mencapai tujuan dengan **jumlah langkah paling efisien (optimal)**!

---

## 3. Cara Membuat Tampilan 3D yang 100% GRATIS (`Rp 0`)

Tidak perlu membayar Unity, Unreal, Spline Pro, maupun membeli aset berbayar. Berikut tumpukan teknologi **100% gratis, legal komersial (MIT / CC0), dan super ringan**:

### A. Engine 3D: Diorama Isometrik di `Three.js` + `@react-three/fiber` (Gratis & Sudah Terpasang!)
- Gunakan kamera **Orthographic / Isometric 3D** yang menyorot **Pulau Melayang 3D (*Floating Diorama Island*)** berukuran 5×5 atau 7×7 petak.
- **Kenapa Isometrik Diorama 3D adalah pilihan terbaik?**
  1. Terlihat sangat estetik dan modern (seperti game *Monument Valley*, *Captain Toad*, atau *Crossy Road*).
  2. Anak usia 5–10 tahun dapat melihat seluruh arena puzzle dengan jelas tanpa pusing mengontrol kamera 360 derajat (cukup *swipe* ringan untuk menggeser sudut pandang kiri/kanan ±30°).
  3. Hanya merender ~30–60 balok low-poly di layar → dijamin **60 FPS mulus** bahkan di HP Android entry-level Rp 1 jutaan!

### B. 3 Sumber Aset 3D 100% Gratis & Bebas Royalti (Lisensi CC0)

| Opsi Aset 3D | Biaya & Lisensi | Ukuran File | Kapan Dipakai? |
|--------------|-----------------|-------------|----------------|
| **1. Procedural Toy-Blocks Three.js** (`RoundedBox` + warna pastel) | **Rp 0** (Kode sendiri, MIT) | **0 KB** aset eksternal! | **Fase MVP Modul**: Balok rumput, air, peti kayu, tombol tekan, gerbang, dan robot karakter dibuat langsung dari bentuk dasar 3D bersudut membulat (*toy/LEGO look*). Langsung jalan offline! |
| **2. Kenney.nl 3D Asset Packs** ([kenney.nl/assets/category:3D](https://kenney.nl/assets/category:3D)) | **Rp 0** (**CC0 Public Domain** — bebas komersial tanpa syarat) | **15–50 KB** per file `.glb` | Paket *Platformer Kit*, *Nature Kit*, *Mini Dungeon*, & *Blocky Characters* punya ratusan ubin pulau, pohon, jembatan, peti harta, dan karakter siap pakai! |
| **3. Quaternius 3D** ([quaternius.com](https://quaternius.com)) & **Poly.pizza** | **Rp 0** (**CC0 Public Domain**) | **80–250 KB** per file `.glb` | Karakter hewan lucu yang sudah dilengkapi *rigging* & animasi (`Idle`, `Walk`, `Jump`, `Wave`, `Win`) siap diputar di `@react-three/drei` (`useAnimations`)! |

### C. Pipeline Optimasi 3D Gratis (Jika Memakai File `.glb`)
1. **Blender** (100% Gratis & Open Source) — untuk menggabungkan atau mewarnai model jika diperlukan.
2. **`@gltf-transform/cli`** (CLI NPM Gratis) — mengompresi file `.glb` hingga 70–85% lebih kecil dengan satu perintah:
   ```bash
   npx @gltf-transform/cli optimize karakter.glb karakter-mini.glb --compress meshopt
   ```

### D. Tanpa Engine Fisika Berat = Cepat, Bebas Bug, & Gratis
Jangan memakai engine fisika 3D berat (seperti Ammo.js / Rapier WASM 2MB) untuk game puzzle logika grid!
- Gunakan **Grid Simulator Murni di JavaScript** (~150 baris kode):
  - Mengevaluasi langkah demi langkah (`step 0 -> step 1 -> step 2`) di atas matriks koordinat `(x, z)`.
  - `Three.js` cukup menganimasikan perpindahan karakter antar-koordinat secara mulus (interpolasi lompatan parabola `Math.sin` di `useFrame`).
  - **Hasilnya**: Ukuran aplikasi tetap super kecil, tidak akan pernah ada bug karakter tersangkut di sela dinding 3D, dan logika setiap level bisa diuji 100% otomatis dengan **Vitest**!

---

## 4. Desain Level Berbasis JSON (Mudah Ditambah Ratusan Stage Tanpa Coding!)

Setiap stage disimpan dalam file JSON ringan sehingga kamu (atau kontributor guru/orang tua) bisa membuat puluhan stage baru hanya dengan menulis peta teks sederhana:

```json
{
  "unitId": "unit_1",
  "unitTitle": "Langkah Pertama",
  "stages": [
    {
      "id": "lq_1_1",
      "title": "Menuju Bintang!",
      "difficulty": "easy",
      "optimalSteps": 2,
      "maxSlots": 4,
      "allowedBlocks": ["MOVE_FORWARD", "TURN_LEFT", "TURN_RIGHT"],
      "grid": [
        ["WATER", "WATER", "WATER", "WATER"],
        ["WATER", "GRASS", "GRASS", "GRASS"],
        ["WATER", "WATER", "WATER", "WATER"]
      ],
      "start": { "x": 1, "z": 1, "dir": "EAST" },
      "goal": { "x": 3, "z": 1 },
      "collectibles": [{ "x": 2, "z": 1, "type": "coin" }],
      "obstacles": [],
      "hintSequence": ["MOVE_FORWARD", "MOVE_FORWARD"]
    }
  ]
}
```

---

## 5. Rencana Integrasi ke Arsitektur `frontend/` Tasaf Kids

Saat semua plan utama selesai dan modul ini siap dieksekusi, struktur foldernya cukup ditambahkan secara modular tanpa mengganggu fitur AR yang sudah stabil:

```text
frontend/src/
├── modules/
│   └── logic-quest/
│       ├── data/
│       │   └── logicUnits.json          # Daftar Unit 1–5 & konfigurasi grid stage
│       ├── engine/
│       │   └── gridSimulator.js         # Mesin eksekusi blok perintah (Maju, Belok, Loop, If)
│       ├── components/
│       │   ├── SkillPathMap.jsx         # Peta jalur stage vertikal ala Duolingo
│       │   ├── DioramaStage3D.jsx       # Arena pulau 3D isometrik (@react-three/fiber)
│       │   ├── Tile3D.jsx               # Balok rumput, air, jembatan, tombol, pintu 3D
│       │   ├── HeroCharacter3D.jsx      # Karakter 3D anak/robot dengan animasi lompat
│       │   └── CommandTray.jsx          # Barisan kartu panah/loop visual ramah anak (tap/drag)
│       └── LogicQuestPage.jsx           # Halaman utama modul Logic Quest
```

Integrasi pada navigasi bawah (`Home.jsx`):
- `🗺️ Dunia AR` (Gerak Fisik)
- `🧠 Logika 3D` (Jalur Stage ala Duolingo)
- `🏆 Peringkat`
- `⚙️ Profil`

---

## 6. Estimasi Tahapan Pembuatan Modul Logic Quest 3D (Nanti Saat Dimulai)

1. **Minggu 1 — Core Engine & Diorama 3D Procedural**:
   - Buat `gridSimulator.js` + unit tests (`MOVE`, `TURN`, `PUSH`, `LOOP`, `IF`).
   - Buat `DioramaStage3D.jsx` dengan balok mainan 3D procedural (0 KB download) + `CommandTray.jsx` visual tanpa teks.
2. **Minggu 2 — Duolingo Skill Path & 15 Stage Pertama (Unit 1–3)**:
   - Buat `SkillPathMap.jsx` bergaya jalur node Duolingo + sistem *ghost hint* ramah anak.
   - Rancang 15 stage bertahap (Usia 5–8 tahun).
3. **Minggu 3 — Loops, Conditionals & Polish Model CC0 (Unit 4–5)**:
   - Tambahkan kartu `🔁 Ulangi` & `⚡ Sensor Warna` + 10 stage lanjutan (Usia 8–10 tahun).
   - Opsional: pasang karakter `.glb` beranimasi gratis dari Kenney / Quaternius.
