# SandiLearn · Arahan penulis materi

Tujuannya agar pembaca S-1 Informatika yang lama tidak menyentuh topik bisa belajar langsung dari LMS hingga mampu menyelesaikan kasus baru. Ilustrasi sudah disetujui. Pertahankan papan interaktif, simulasi, palet, navigasi sembilan judul dan progres lama.

## Urutan kerja

1. Mulai dengan D17 subnetting dan D50 mode operasi sebagai contoh kedalaman untuk topik hitungan dan konseptual. Masukkan keduanya ke aplikasi lalu teruskan seluruh cakupan berikut tanpa menunggu persetujuan baru.
2. Kerjakan D01–14, D15–28, D29–42, D43–60, D61–72, D73–85 lalu D86–90, lewati contoh yang sudah selesai. Aktifkan seluruh D01–90 setelah diisi. Lengkapi semua bidang hingga materi terakhir. Sertakan bukti sintetis, contoh laporan, rubrik mandiri, tryout dan evaluasi akhir. Angka ini hanya ID internal.
3. Simpan bab terpisah per ID di sumber konten. Integrasikan melalui scripts/build-content.js dan renderer public/app.js. public/content.json merupakan hasil build. Periksa bahwa materi panjang tidak membuat halaman awal berat. Muat isi per bab saat dibuka bila perlu.
4. Laporkan per kelompok ID yang selesai, tautan lokal, kekurangan serta sumber. Commit dan push perubahan konten ke main sesuai izin pemilik. Hindari memasukkan database atau data belajar.

## Alur belajar terpadu

Sediakan semua penjelasan yang diperlukan di dalam aplikasi. Tautan luar hanya untuk pendalaman. Gabungkan bacaan, contoh, latihan langsung dan pembahasan dalam bab yang sama. Simpan posisi terakhir, bagian yang diselesaikan dan draf jawaban. Tombol Lanjutkan membuka kembali posisi tersebut. Bedakan progres baca dari akurasi. Pertahankan data lama.

## Standar editorial

- Gunakan bahasa Indonesia langsung dan bertahap. Sebagai panduan, 600–1.000 kata penjelasan untuk bab inti dan lebih panjang bila konsep membutuhkan. Hindari pengulangan untuk mengejar angka. Diagnostik dan evaluasi boleh lebih singkat dengan tugas nyata.
- Mulai dari masalah yang akan bisa dipecahkan dan dua atau tiga tujuan terukur. Jelaskan istilah, prasyarat, mekanisme, alasan setiap langkah, batas pemakaian dan cara memeriksa hasil.
- Masukkan ilustrasi tepat di bagian konsep yang dijelaskan. Beri instruksi pengamatan dan jelaskan hasilnya. Buat dua contoh berbeda yang dituntaskan langkah demi langkah, satu kasus instansi fiktif dan pembahasan miskonsepsi.
- Akhiri dengan rangkuman, pertanyaan ingatan aktif, latihan mandiri dan solusi yang bisa dibuka. Sediakan setidaknya lima soal unik per submateri dengan opsi A–E sejenis, satu kunci, alasan spesifik tiap opsi, dan variasi penerapan. Jangan menanyakan ulang definisi melalui salinan persis kalimat materi.
- Gunakan sumber primer yang benar-benar dibaca. Cantumkan tautan dan bagian relevan. Periksa versi dan status regulasi melalui JDIH. Tandai yang belum pasti. Jangan mengarang kisi-kisi, batas nilai atau prediksi sebagai fakta resmi.
- Gunakan data sintetis dan praktik defensif. Untuk kriptografi fokus pada fungsi, parameter, penggunaan pustaka, verifikasi dan pengelolaan kunci. Batasi kriptanalisis pada pengertian.
- Pastikan soal hanya memerlukan pengetahuan yang diajarkan. Periksa kompatibilitas skor, ID, jumlah pilihan, tabel di layar kecil, dan keberadaan sumber. Bedakan materi selesai dari draf.

## Contoh penggalan bab D17 · Mengapa alamatnya dimulai dari 128?

Kamu menerima alamat 192.0.2.150/26 untuk sebuah komputer arsip. Rekanmu mengusulkan gateway 192.0.2.193. Keduanya diawali 192.0.2. Apakah itu cukup untuk menyatakan keduanya satu subnet?

IPv4 memiliki 32 bit. Tanda /26 menetapkan 26 bit pertama sebagai bagian jaringan. Tiga oktet pertama sudah mengisi 24 bit. Artinya, dua bit paling kiri pada oktet terakhir juga menjadi bagian jaringan. Enam sisanya dapat berubah. Karena tiap bit memiliki dua kemungkinan, ada 2⁶ atau 64 alamat dalam setiap blok.

Coba geser simulasi dari /24 ke /26. Setiap kenaikan satu angka mengambil satu bit host. Ukuran blok berubah dari 256 menjadi 128, lalu 64. Itulah sebabnya prefiks yang lebih panjang menghasilkan jaringan yang lebih kecil.

Blok 64 alamat dimulai pada 0, 64, 128 dan 192. Angka 150 masuk ke blok 128–191. Alamat .128 menandai jaringan, .191 adalah broadcast, dan .129 hingga .190 dapat digunakan host biasa. Alamat .193 berada di blok berikutnya. Pada konfigurasi LAN biasa, usulan gateway tadi berada di luar subnet. Untuk memilih gateway, periksa alamat router yang benar-benar dikonfigurasi dalam blok lokal. Alamat pertama yang tersedia belum tentu milik router.

Periksa hasil dengan cara kedua. Mask /26 berakhir dengan 11000000₂ atau 192. Oktet 150 adalah 10010110₂. Operasi AND mempertahankan dua bit pertama dan menolkan sisanya, menghasilkan 10000000₂ atau 128. Kedua metode memberi alamat jaringan yang sama.

Latihan transfer. Bagaimana jika alamat host berubah menjadi .190 lalu .192 dengan prefiks yang sama? Coba jawab sebelum membuka solusi. Angka .190 masih host terakhir di blok yang sama. Angka .192 menandai jaringan blok baru. Melewati batas blok mengubah peran alamat.
