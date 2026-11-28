# Planner Semester 1

Halaman planner semester 1 yang berisi:

- **Jadwal**: jadwal kuliah per hari, dengan kelas yang sedang berlangsung dan kelas berikutnya.
- **Tugas**: daftar tugas dengan centang selesai dan progres otomatis.
- **Hitung Mundur**: jumlah hari menuju UTS, UAS, atau acara lain.
- **Catatan**: area catatan bebas.

Tampilan memakai tema abu-abu teknologi modern dengan dua mode: **Abu-abu Sedang** dan **Abu-abu Tua**. Tombol di pojok kanan atas untuk berpindah. Jika belum dipilih, halaman mengikuti pengaturan perangkat, dan pilihan Anda diingat di browser.

## Cara membuka

Buka `index.html` di browser, atau aktifkan GitHub Pages:

1. Buka repo di GitHub, lalu **Settings → Pages**.
2. Pada **Source**, pilih branch `main` dan folder `/ (root)`.
3. Simpan. Halaman akan tersedia di `https://<username>.github.io/<nama-repo>/`.

Data tugas, catatan, dan hitung mundur disimpan di browser masing-masing (localStorage), jadi tidak ikut terbawa ke perangkat lain.

## Data contoh

Saat pertama dibuka, halaman sudah berisi contoh tugas, contoh target hitung mundur ("Contoh: UTS"), dan contoh catatan. Data ini hanya tampil jika browser belum punya data tersimpan. Ubah atau hapus langsung dari halaman.

Untuk mengubah contoh di kode, edit `DEFAULT_TASKS`, `DEFAULT_COUNTDOWN`, dan `DEFAULT_NOTES` di `script.js`.

## Mengubah jadwal

Data jadwal ada di bagian `const COURSES` di `script.js`. Tambah, ubah, atau hapus objek di dalamnya.

## Struktur file

- `index.html`: struktur halaman.
- `style.css`: tampilan dan warna.
- `script.js`: jadwal, tugas, hitung mundur, dan catatan.
- `README.md`: dokumentasi ini.
