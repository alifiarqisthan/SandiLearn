# Uji penerimaan · belum dijalankan pada aplikasi

Siapkan database sementara, dua dua profil browser A dan B dengan penyimpanan terpisah terhadap server lokal yang sama. Verifikasi PC dan HP di jaringan yang sama sesudah deployment dibahas. Catat versi, perangkat, waktu, hasil aktual dan bukti tanpa rahasia.

| ID | Tindakan | Hasil wajib |
|---|---|---|
| U01 | Buka API dari C, masuk A dan B, keluar A, coba lagi | C dan A setelah keluar ditolak, B tetap aktif, tidak ada registrasi publik |
| U02 | Selesaikan D02 di A, tarik di B, buat catatan di B lalu tarik di A | Status, nilai, catatan dan sesi selanjutnya sama. Uji pembaruan otomatis ≤2 detik setelah commit. Buka satu sesi pada browser PC dan satu pada browser HP yang mengakses server lokal sama. Periksa sesi terakhir termasuk nomor soal dan draf tanpa refresh manual |
| U03 | Putus jaringan B saat sesi aktif, jawab lalu muat ulang. Sambung kembali. Simulasikan hilangnya respons push sesudah commit dan kirim ulang | Jawaban lokal bertahan, antrean habis setelah konfirmasi, satu percobaan dan satu perubahan logis |
| U04 | Edit satu catatan berbeda di kedua profil saat offline. Sambungkan bergantian. Ulang dengan hapus lawan edit, lalu sesi kedaluwarsa | Kedua versi tersedia, pilihan resolusi bertahan sesudah reload, login ulang tidak membuang antrean |
| U05 | Uji mulai besok, hari ke-3 dan ke-91, buka ulang D02 serta D08 yang belum terisi | Tidak ada hari negatif, tunggakan dapat dibuka, tidak ada penyelesaian ganda atau halaman kosong |
| U06 | Kirim 3 soal dengan 2 benar dan 1 kosong, ulang semua benar | 66,7% lalu 100%, dua riwayat, sampel tetap tiga, pembahasan tiap opsi tersedia |
| U07 | Salah lalu benar pada empat ulasan terjadwal dengan jam uji | Tenggat +1, +3, +7, +14 hari, kemudian arsip. Salah di tengah mengulang +1 |
| U08 | Ekspor, impor ke profil uji, coba JSON rusak dan versi tak dikenal, pulihkan backup server ke database sementara | Jumlah dan isi sama tanpa duplikat, file invalid ditolak tanpa mengubah data, tidak ada rahasia dalam ekspor |
| U09 | Uji lebar 360 dan 1440 px, keyboard, mode gelap, cache kosong, penyimpanan penuh | Tidak ada konten terpotong, fokus terlihat, ukur transfer inti ≤150 KiB, kegagalan simpan terlihat dan teks dapat disalin |
| U10 | Mulai CAT A, lanjut B setelah sinkron, muat ulang saat waktu habis, kirim serentak | Deadline sama, satu hasil utama, tidak ada tambahan waktu, salinan berbeda terlindungi |
| U11 | Tulis draf A, lanjut B, kirim dan nilai mandiri tanpa AI | Isi utuh, total maksimum 100, jawaban ideal baru terbuka setelah submit, revisi menjadi percobaan baru |
| U12 | Validasi semua ID, dependensi, cakupan hari, soal dan rubrik | 90 hari dapat diselesaikan, 12 ulasan, satu opsi benar per soal, total rubrik 100, sumber regulasi diperiksa |
| U13 | Unduh modul, aktifkan mode pesawat, buka ulang, jawab, perbarui versi aplikasi dan sambungkan | Modul tersedia, cache lama diperbarui tanpa menghapus progres, perubahan terkirim sekali |
| U14 | Periksa lalu lintas sebelum persetujuan, saat evaluasi, timeout dan skor di luar batas | Nol panggilan AI pada CAT atau sebelum persetujuan. Kesalahan tidak menghapus jawaban atau menghasilkan nilai palsu |

Kegagalan akses privat, kehilangan data, penghitungan ganda atau sinkronisasi dua perangkat menahan rilis penggunaan pribadi. Tandai pengujian tanpa perangkat sebagai belum diuji.

## Verifikasi alur belajar terpadu · 90 bab

- Jalankan `npm run content:build`, `node scripts/check-content.js` dan `node scripts/check-progress.js`. Pemeriksaan meliputi cakupan bab, ilustrasi, kasus, sumber, keunikan soal, lima opsi, satu kunci, alasan yang diajarkan, posisi, akurasi dan kompatibilitas nilai v2.
- Pada salinan aplikasi dengan database kosong, buka server yang sama dalam dua profil terpisah. Di profil pertama buka tryout pribadi, pilih lima soal, centang satu bagian dan jawab satu soal. Setelah sinkronisasi, buka Beranda di profil kedua dan pilih Lanjutkan. Pastikan bab, posisi soal, centang serta pilihan kembali. Muat ulang profil pertama, lengkapi jawaban dan periksa hasil. Gunakan Coba lagi lalu lihat riwayat.
- Pada kasus insiden, isi laporan lalu kirim untuk membuka contoh. Pilih nilai 20 untuk identifikasi dan biarkan kriteria lain nol. Pastikan total 20/100. Pastikan nilai itu tidak menambah akurasi pilihan ganda.
- Hasil uji lokal pada dua konteks Chrome terisolasi terhadap server Express dan SQLite uji yang sama memenuhi langkah di atas. Pada lebar 390 piksel seluruh 90 halaman menampilkan tiga kartu dan sedikitnya lima soal tanpa halaman melebar. Sampel versi lama dua benar dari tiga tampil 67%. Pengujian ini belum mencakup perangkat HP fisik, penyuntingan bersamaan pada rekaman sama, seluruh skenario U01–U14 atau telaah ahli terhadap isi.
