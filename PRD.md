# SandiLearn · Dokumen kebutuhan produk v0.1

**Tujuan** Membantu satu peserta persiapan Sandiman di Kejaksaan menjawab tiga pertanyaan setiap hari. Apa yang perlu dipelajari hari ini? Bagian mana yang masih sering salah? Bisakah saya menerapkannya dalam kasus kerja?

**Keputusan produk terbaru** Alur lokal meliputi 90 bab aktif di bawah sembilan bidang dan evaluasi terpadu. ID urutan bersifat internal. Navigasi mengikuti topik dan posisi belajar terakhir tanpa pembagian kalender. Setiap bab memadukan bacaan, papan, contoh, solusi, lima soal A–E dan catatan. Sumber untuk pendalaman bersifat opsional. Status baca per bagian, draf soal, akurasi kiriman dan rubrik mandiri merupakan ukuran terpisah. Evaluasi akhir memuat prioritas perbaikan berdasarkan percobaan terkirim. Keputusan ini menggantikan batas kalender dan cakupan MVP pada spesifikasi historis berikut.

**Status** Berjalan lokal, materi dalam tinjauan editorial. Nama produk sementara. Sumber cakupan adalah silabus dan prediksi praktik dari pengguna. Nama resmi jabatan, tahun seleksi, kisi-kisi, waktu, jumlah soal dan skema nilai belum diverifikasi. Jangan tampilkan atribut tersebut sebagai ketentuan resmi.

## Keputusan dan batas produk

| Sudah diminta pengguna | Usulan awal yang dapat diganti |
|---|---|
| Belajar mandiri sekitar tiga bulan, berurutan dari dasar | 90 sesi harian, 60 menit per sesi, bisa disetel |
| SKB CAT dan Tes Keahlian | Kuis dengan pembahasan, simulasi berwaktu dan studi kasus |
| Aplikasi lokal dahulu, server PC dan sinkronisasi browser PC–HP pada jaringan yang sama | Web responsif dahulu, PWA lalu uji kebutuhan APK |
| AI belakangan, khusus evaluasi praktik dengan API pengguna | Rubrik mandiri lebih dulu, penyedia belum dipilih |
| Sembilan bidang dengan perhatian khusus pada kriptografi | Gunakan bobot rekomendasi sebagai anggaran belajar |

Tidak ada kelas publik, papan peringkat, pembayaran, tutor AI, prediksi kelulusan atau pendaftaran publik. Jangan menganggap latar belakang informatika sebagai bukti penguasaan. Mulai hari pertama walau tes diagnostik dilewati.

Gunakan web ringan tanpa framework antarmuka, penyimpanan lokal dan layanan sinkronisasi minimal sesuai ARSITEKTUR.md. Sesi yang sedang dibuka diunduh untuk digunakan saat koneksi putus sejak MVP.

## Pengalaman inti

Pada kunjungan pertama peserta memilih tanggal mulai dan waktu belajar. Login pribadi dan sinkronisasi pusat dapat ditambahkan saat deployment. Beranda menunjukkan satu tombol utama **Mulai hari 1**, tujuan, estimasi, dan ulasan yang jatuh tempo. Setelah membaca contoh, peserta menjawab kuis, melihat alasan tiap opsi, lalu menandai sesi selesai. Besok peserta melanjutkan dari posisi terakhir. Pada minggu praktik peserta membaca bukti sintetis, menyusun laporan, dan menilai dengan rubrik yang sama pada setiap percobaan.

Di ponsel gunakan navigasi bawah Hari ini, Roadmap, Latihan, Progres. Pengaturan tersedia di header. Di desktop gunakan navigasi samping. Saat ujian, sembunyikan navigasi belajar, tampilkan waktu tersisa, nomor soal dan tombol tinjau. Sediakan konfirmasi keluar serta lanjutkan sesi. Gunakan bahasa Indonesia, definisikan singkatan saat pertama muncul. Diagram harus memiliki uraian teks.

## Kebutuhan dan kriteria penerimaan

| ID | Tahap | Perilaku yang dapat diuji |
|---|---|---|
| F01 | MVP | Simpan tanggal lokal dan durasi positif. Tampilkan hari kalender serta sesi tertunda terlama. Jika mulai besok, tawarkan pratinjau. Lewat hari ke-90 tetap bisa menyelesaikan tunggakan. |
| F02 | MVP | Roadmap memuat 90 hari dan filter modul. Tandai tersedia, belum tersedia, berlangsung atau selesai. Peserta boleh membuka ulang atau melompati sesi tanpa menghapus hasil. |
| F03 | MVP | Modul memuat tujuan, prasyarat, penjelasan bertingkat, contoh, latihan, ringkasan dan asal materi. Simpan posisi, catatan pribadi dan penanda per pelajaran. |
| F04 | MVP | Kuis satu jawaban benar. Simpan pilihan, minta konfirmasi untuk jawaban kosong, tampilkan skor dan alasan semua opsi setelah kirim. Ulang membuat percobaan baru. |
| F05 | MVP | Simpan kesalahan sebagai antrean ulasan. Beranda menampilkan jumlah ulasan dan tautan ke topik. Progres membedakan penyelesaian dan akurasi. |
| F06 | MVP | Ekspor dan pulihkan data lokal melalui JSON berversi. Pratinjau jumlah data dan konfirmasi sebelum mengganti. Berkas rusak tidak mengubah data. |
| F12 | MVP | Satu keadaan belajar bersama di server lokal saat tersambung. Perbarui otomatis tanpa refresh, target ≤2 detik saat kedua browser terhubung ke server yang sama. Simpan posisi terakhir dan progres, pengaturan, catatan, penanda, kartu, percobaan dan draf PC–HP. Tampilkan status tersimpan lokal, menunggu, tersinkron, konflik atau gagal. Sediakan tombol Sinkronkan. |
| F07 | CAT | Diagnostik opsional per bidang, flashcard, latihan campuran dan tryout. Peserta memilih durasi dan jumlah sesuai stok. Timer bertahan saat muat ulang dan pengiriman hanya sekali. |
| F08 | Praktik | Skenario, lampiran sintetis, editor autosimpan, kirim, rubrik mandiri, contoh jawaban dan perbandingan percobaan. Simpan draf terpisah dari jawaban final. |
| F09 | Lab | Mulai dari konversi bilangan, matriks risiko dan linimasa log sintetis. Setiap lab punya satu tugas, validasi, umpan balik dan tombol ulang. |
| F10 | Distribusi | Materi yang diunduh dan kuis lokal tetap terbuka saat offline. Tampilkan status unduhan. Uji APK terpisah sebelum menjanjikan dukungan Android. |
| F11 | AI terakhir | Hanya tombol evaluasi pada praktik yang sudah dikirim dapat memanggil backend setelah persetujuan. Gagal atau tanpa kunci tetap bisa menilai mandiri. |

## Aturan pembelajaran

- Hari kalender dihitung dari selisih tanggal lokal + 1. Jangan menutup akses karena jadwal. Durasi mengubah rekomendasi pembagian sesi, tanpa memotong isi. Contoh 60 menit dibagi menjadi 10 menit ulasan, 30 menit materi dan 20 menit latihan. Pada hari simulasi gunakan durasi simulasi yang dipilih.
- Selesai apabila tugas wajib dikirim dan peserta menekan Selesai. Hitung hari unik selesai dibagi 90. Tampilkan juga cakupan materi tersedia. Jangan memperlakukan sesi kosong sebagai selesai.
- Skor latihan = 100 × benar / jumlah soal, termasuk kosong sebagai salah. Akurasi modul memakai jawaban terbaru per ID soal, tampilkan ukuran sampel. Nol soal berarti “Belum ada data”. Rekomendasikan modul terendah setelah minimal lima soal unik per modul, selain itu tawarkan latihan tambahan. Skor praktik tampil terpisah.
- Jawaban salah atau kosong dijadwalkan ulang besok. Berikutnya gunakan interval 3, 7 dan 14 hari setelah benar berturut-turut, lalu arsipkan setelah ulasan terakhir berhasil. Salah mengulang dari awal. Flashcard memakai pilihan Ingat dan Ulang.
- Target mutu awal adalah peserta dapat menuntaskan satu minggu tanpa API AI, kehilangan progres atau bantuan teknis. Setelah seluruh materi tersedia, bandingkan diagnostik dan tes akhir setara per topik, waktu per soal dan perubahan skor rubrik. Semua metrik bersifat pribadi.

## Cakupan konten dan risiko

MVP menyediakan tujuh hari lengkap dan indeks untuk sisa program. Ini adalah rilis percobaan. Sebelum dipakai sebagai program penuh, setiap hari harus memiliki tugas yang bisa diselesaikan. Prioritaskan kelengkapan 90 hari sebelum memperbesar bank soal. Sasaran jangka panjang dari diskusi awal adalah 120–150 submodul, 1.500–2.000 soal, 500 kartu, 30 kasus, 10 paket dan 15 lab. Angka tersebut masih usulan.

Peraturan dan standar memerlukan sumber primer, nomor, versi, status, tanggal pemeriksaan dan pemeriksa sebelum terbit. Tandai prediksi praktik secara jelas. Jangan mengunggah dokumen dinas atau data pribadi nyata. Gunakan contoh defensif dan data buatan. Batasi kriptanalisis pada definisi dan konteks. Gunakan ilustrasi kriptografi untuk memahami fungsi, penggunaan kunci yang diberikan dan verifikasi.

## Keputusan yang bisa ditunda

Sebelum rilis penuh, konfirmasi waktu belajar nyata dan jadwal ujian bila ada. Sinkronisasi wajib sejak MVP. Tentukan hosting sebelum pengujian daring. Sebelum APK, cek tipe perangkat dan kebutuhan instalasi. Sebelum AI, pilih penyedia, batas biaya dan kebijakan data. Tidak ada satu pun yang menghalangi pengembangan lokal.
