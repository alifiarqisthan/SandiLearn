# SandiLearn
LMS lokal pribadi untuk persiapan SKB Sandiman. Frontend memakai HTML, CSS dan JavaScript tanpa framework antarmuka. Backend Express menyimpan progres di SQLite.

## Menjalankan di PC

1. Pasang Node.js LTS.
2. Jalankan `npm install` dan `npm start` dari folder repo.
3. Buka `http://localhost:4173`.
4. Untuk uji dua browser, gunakan profil browser berbeda. Untuk HP pada Wi-Fi yang sama, buka `http://ALAMAT-IP-PC:4173` dan izinkan Node.js pada firewall jaringan privat jika diminta.

Progres aplikasi berada di `data/sandilearn.sqlite`. Folder `data` dan database tidak ikut di Git. Halaman Progres menyediakan ekspor JSON.

## Cakupan saat ini

Sembilan bidang dan evaluasi terpadu mencakup 90 bab aktif. Mulai dari [diagnostik](http://localhost:4173/#lesson/1), [subnetting](http://localhost:4173/#lesson/17) atau [mode operasi](http://localhost:4173/#lesson/50). Isi dan soal diambil per bab. Gunakan Lanjutkan di beranda untuk kembali ke bagian yang terakhir dibaca. Centang bagian atau tandai seluruh bacaan selesai. Nilai dihitung dari jawaban yang dikirim secara terpisah.

- Setiap bab mempunyai lima soal A–E. Tryout dan tes akhir memakai kembali 36 soal lintas topik, sehingga tersedia 450 soal dasar dan 486 penempatan. [Tryout pribadi](http://localhost:4173/#lesson/88) menyediakan pilihan 5, 14 atau 23 soal.
- [Log](http://localhost:4173/#lesson/28), [risiko](http://localhost:4173/#lesson/72), [insiden](http://localhost:4173/#lesson/86) dan [pemulihan](http://localhost:4173/#lesson/87) memuat bukti sintetis, editor laporan serta rubrik mandiri. Contoh laporan muncul setelah pengiriman lokal. [Evaluasi akhir](http://localhost:4173/#lesson/90) merangkum hasil versi baru.
- Coba lagi mengarsipkan hasil sebelumnya dalam riwayat bab. Catatan dan status baca lama tetap dipakai. Jawaban versi lama disimpan dengan ID v2. Bank baru memakai v3 agar perubahan kunci tidak mengubah skor lama. Akurasi keseluruhan mengambil hasil terkirim versi baru atau hasil lama bila belum ada kiriman baru.
- Materi merupakan latihan penulis. Kedalaman bacaan bervariasi dan belum mendapat tinjauan ahli. Contoh aturan menggunakan sumber publik, dengan batas verifikasi dicantumkan di bab. Nilai dan skenario latihan bersifat pribadi.

## Menyunting dan memeriksa

Sumber tambahan berada di `scripts/chapters/Dxx.txt`. Pisahkan paragraf memakai dua garis tegak, lalu tulis lima kelompok pilihan, pembahasan dan pertanyaan menggunakan pola `|pilihan=alasan=soal`. Setiap baris berikutnya memuat judul dan paragraf contoh terbimbing yang dipisahkan dengan garis tegak. connections.txt memilih dua contoh lintas topik yang ikut dimuat di dalam setiap bab inti. Pembaca tidak perlu berpindah halaman. Pemeriksaan 600 kata menghitung bacaan, pembahasan kasus, panduan pilihan dan kedua contoh terkait, termasuk teks yang bisa dibuka. Papan dan contoh awal tetap memakai atlas dan reading. Kasus lanjutan berada di cases.txt dan referensi di sources.json. Jalankan `npm run content:build`, `node scripts/check-content.js` dan `node scripts/check-progress.js`. Versikan hasil public/content.json beserta public/chapters.

## Batas pengembangan lokal

Sinkronisasi bekerja ketika perangkat terhubung ke server PC yang sama. Untuk penggunaan di luar jaringan lokal, hosting dan keamanan deployment perlu dibahas lebih dahulu. Data lokal SQLite belum terenkripsi pada disk. Gunakan komputer dan jaringan pribadi.
