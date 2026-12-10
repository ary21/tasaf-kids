# Audio Assets

Stage 1 menggunakan **Web Audio API Synthesizer** bawaan di `src/utils/audio.js` sehingga seluruh efek suara (`tap`, `success`, `levelUp`, `tick`, `gameOver`) langsung aktif secara *offline* dengan ukuran bundle **0 KB** tambahan dan volume yang aman untuk anak-anak.

## Menambahkan File Audio Kustom (Opsional Stage 2+)

Jika ingin menambahkan musik latar (BGM) atau efek suara rekaman `.mp3`, simpan file di folder ini:

- `tap.mp3` — Suara saat mengetuk/menangkap objek (~200–500ms)
- `success.mp3` — Suara saat misi selesai (~1s)
- `levelup.mp3` — Suara saat membuka dunia baru (~2s)
- `gameover.mp3` — Suara lembut saat waktu habis (~1.5s)

## Sumber Audio Gratis (CC0 / Bebas Royalti)

- **Kenney.nl Audio Packs** (https://kenney.nl/assets/category:Audio) — Lisensi CC0 Public Domain
- **Freesound** (https://freesound.org) — Filter lisensi CC0
