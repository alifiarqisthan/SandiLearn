# SandiLearn
Aplikasi belajar mandiri untuk SKB CAT dan kompetensi Sandiman. Tahap ini berjalan lokal dengan Express, SQLite, HTML, CSS, dan JavaScript tanpa framework antarmuka.

## Jalankan lokal

1. Pasang Node.js LTS.
2. Dari folder proyek jalankan `npm install` lalu `npm start`.
3. Buka `http://localhost:4173`.
4. Untuk menguji dua browser pada PC yang sama, buka alamat itu dengan profil browser berbeda. Untuk HP pada Wi-Fi yang sama, buka `http://ALAMAT-IP-PC:4173` dan izinkan koneksi pada firewall jaringan privat.

Data progres berada di `data/sandilearn.sqlite`. Cadangkan berkas itu saat server dihentikan. Ada juga tombol ekspor progres JSON di halaman Progres.

## Isi tahap pertama

Dashboard dan peta roadmap 90 hari tersedia. Materi dan latihan interaktif tujuh hari pertama sudah diisi. Sesi hari 8–90 terlihat sebagai jadwal, kontennya belum dibuat. Diagram pembelajaran vektor untuk bilangan biner, CIA, heksadesimal, serta hubungan CPU, RAM, dan penyimpanan dibuat khusus untuk proyek ini. Progres, catatan dan jawaban disimpan lokal lalu disinkronkan lewat server saat tersambung.

Belum ada akun atau enkripsi data pada disk. Gunakan PC dan jaringan pribadi pada tahap pengembangan lokal ini. Deployment dan akses aman dari jaringan luar dibahas terpisah.
