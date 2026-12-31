# Dear Mbak Sisi — Website Ulang Tahun

Website statis untuk ulang tahun Jessica Nanda Syafitri. Tidak memerlukan server backend atau proses build.

## Isi folder

- `index.html` — konten dan struktur halaman.
- `style.css` — tampilan, tema, responsivitas, dan animasi.
- `script.js` — interaksi galeri, kue, amplop, navigasi, tema, konfeti, dan musik.
- `assets/images/memories/` — 14 foto kenangan format WebP yang tampil di galeri (file JPEG asli disimpan sebagai cadangan).
- `assets/images/og-cover.jpg` — gambar cover Open Graph (`1200×630`) untuk preview saat tautan dibagikan.
- `assets/music/lagu.mp3` — musik latar yang diputar melalui tombol musik.

## Menjalankan untuk uji coba

Buka `index.html` di browser, atau buka folder ini melalui VS Code dan jalankan dengan ekstensi Live Server. Uji juga di ponsel untuk memeriksa navigasi, galeri foto, ukuran teks, serta tombol musik.

## Mengubah galeri

Foto galeri berada di `assets/images/memories/`. Untuk mengganti foto, pertahankan nama file atau ubah nilai `src` foto terkait di bagian `id="memoryGrid"` pada `index.html`. Setiap foto sebaiknya memiliki `alt` singkat yang menjelaskan isinya. Foto dioptimalkan untuk web dan dimuat bertahap.

## Publikasi

Project dapat dipublikasikan sebagai situs statis, misalnya melalui GitHub Pages. Letakkan isi folder ini langsung di root repository agar `index.html`, `style.css`, `script.js`, dan `assets/` berada pada tingkat yang sama.

Font berasal dari Google Fonts, sehingga koneksi internet diperlukan untuk memuat font pilihan. Jika layanan tidak tersedia, browser memakai font cadangan.

## Privasi

Situs ini tidak memiliki login atau pembatas akses. Siapa pun yang dapat membuka URL publik dapat melihat foto keluarga dan isi surat. Pastikan semua orang yang tampil di foto nyaman jika foto tersebut dipublikasikan. Pencegahan salin di browser hanya membatasi interaksi biasa dan tidak dapat mencegah tangkapan layar atau pengambilan aset dari situs.