# SandiLearn
LMS lokal pribadi untuk persiapan SKB Sandiman. Frontend memakai HTML, CSS dan JavaScript tanpa framework antarmuka. Backend Express menyimpan progres di SQLite.

## Menjalankan di PC

1. Pasang Node.js LTS.
2. Jalankan `npm install` dan `npm start` dari folder repo.
3. Buka `http://localhost:4173`.
4. Untuk uji dua browser, gunakan profil browser berbeda. Untuk HP pada Wi-Fi yang sama, buka `http://ALAMAT-IP-PC:4173` dan izinkan Node.js pada firewall jaringan privat jika diminta.

Progres aplikasi berada di `data/sandilearn.sqlite`. Folder `data` dan database tidak ikut di Git. Halaman Progres menyediakan ekspor JSON.

## Cakupan saat ini

- Roadmap 90 hari dibagi fase, minggu dan sesi.
- Materi hari 1–60 aktif, termasuk seluruh sesi kriptografi hingga hari 60.
- Setiap sesi aktif memuat tujuan, konsep, ilustrasi SVG orisinal, contoh, penerapan, latihan aktif dan ringkasan.
- Setiap sesi aktif memiliki tiga soal pilihan ganda dengan penjelasan pilihan.
- Materi hari 61–90 tampil sebagai rencana tahap berikutnya dan belum aktif.
- Regulasi dan standar diberi pengingat untuk memeriksa nomor, versi, status serta sumber resmi sebelum dipakai sebagai rujukan ujian.

## Batas pengembangan lokal

Sinkronisasi bekerja ketika perangkat terhubung ke server PC yang sama. Untuk penggunaan di luar jaringan lokal, hosting dan keamanan deployment perlu dibahas lebih dahulu. Data lokal SQLite belum terenkripsi pada disk. Gunakan komputer dan jaringan pribadi.
