# 3D Models (`.glb`)

Pada Stage 1, objek 3D (`cloud`, `star`, `ball`, `treasure`, `crystal`) dirender menggunakan **geometri 3D prosedural ringan** di `src/components/ar/ARObject.jsx` agar waktu muat awal super cepat (`< 3 detik`) dan langsung bekerja 100% offline.

## Menambahkan Model `.glb` Kustom (Stage 2+ / Modul Logic Quest 3D)

1. Unduh aset low-poly gratis berlisensi **CC0 (Public Domain)** dari:
   - **Kenney.nl 3D Assets** (https://kenney.nl/assets/category:3D)
   - **Quaternius** (https://quaternius.com)
   - **Poly Pizza** (https://poly.pizza)
2. Optimalkan ukuran file `< 300 KB` per model `.glb` menggunakan Blender atau `gltf-transform`.
3. Simpan file `.glb` di folder ini dan muat menggunakan `useGLTF('/models3d/nama-file.glb')` dari `@react-three/drei`.
