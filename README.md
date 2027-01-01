# Dear Jessica — Website Ulang Tahun

Website statis untuk merayakan ulang tahun Jessica Nanda Syafitri. Tidak perlu backend atau proses build.

## Menjalankan secara lokal

1. Buka folder proyek ini di VS Code.
2. Jalankan `index.html` dengan ekstensi **Live Server**.

Kamu juga bisa membuka `index.html` langsung di browser. Koneksi internet diperlukan untuk memuat font dari Google Fonts.

## Struktur proyek

- `index.html` — isi halaman dan struktur bagian website.
- `style.css` — tampilan, tema, responsivitas, dan animasi.
- `script.js` — navigasi, galeri, kue interaktif, surat, tema, konfeti, dan musik.
- `assets/images/memories/` — 14 foto WebP yang dipakai galeri; berkas JPEG asli juga tersedia sebagai sumber.
- `assets/images/og-cover.jpg` — gambar pratinjau saat tautan dibagikan.
- `assets/music/lagu.mp3` — musik latar.

## Mengganti foto galeri

Ganti berkas WebP di `assets/images/memories/` dengan nama yang sama, atau ubah `src` foto terkait pada bagian `id="memoryGrid"` di `index.html`. Pertahankan teks `alt` yang menjelaskan isi foto.

## Publikasi

Website dapat dipublikasikan di layanan hosting statis seperti GitHub Pages. Pastikan `index.html`, `style.css`, `script.js`, dan folder `assets/` ikut dipublikasikan.

## Privasi

Jika website dipublikasikan, foto keluarga dan isi surat dapat dilihat siapa pun yang memiliki tautannya. Perlindungan salin di browser tidak mencegah tangkapan layar atau pengunduhan aset.
