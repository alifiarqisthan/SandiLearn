# Mulai di sini · SandiLearn

Paket ini adalah spesifikasi, bukan kode aplikasi. Baca PRD.md, ARSITEKTUR.md, roadmap.csv dan UJI.md. Gunakan folder ini sebagai akar proyek atau salin ke repositori tujuan. Pertahankan dokumen dan catat keputusan baru. Prioritas terbaru pengguna adalah mulai berjalan lokal dengan teknologi ringan. Sinkronisasi diuji di dua browser terhadap server lokal yang sama. Deployment cloud dibahas kemudian. AI hanya untuk penilaian praktik di akhir.

## Instruksi siap pakai untuk agen implementasi

> Bangun MVP SandiLearn sesuai AGENTS.md, PRD.md dan ARSITEKTUR.md. Kerjakan B01–B05 secara berurutan sampai alur tujuh hari berjalan di dua sesi browser dengan server yang sama. Gunakan konten nyata berbahasa Indonesia untuk minggu pertama. Jalankan U01–U09, laporkan bukti, ukuran transfer, langkah startup dan pengujian yang belum dapat dilakukan. Jangan aktifkan layanan AI, menerbitkan situs, membeli hosting atau meminta API key. Jangan menandai sinkronisasi perangkat nyata lulus hanya berdasarkan mock.

## Backlog berurutan

| Tiket | Bergantung pada | Hasil yang harus bisa diperiksa |
|---|---|---|
| B01 | — | Struktur web dan server, migrasi SQLite, CLI pemilik, login, logout, session, contoh konfigurasi tanpa rahasia, U01 |
| B02 | B01 | IndexedDB, outbox, push/pull, status dan resolusi konflik. Buktikan catatan lintas dua profil sebelum memperluas UI. U02–U04 |
| B03 | B02 | F01–F03, F12, cache sesi aktif, dashboard dan roadmap lengkap dengan konten D01–D07. U05 |
| B04 | B03 | F04–F05, riwayat, antrean ulasan dan diagnostik awal singkat opsional. U06–U07 |
| B05 | B04 | F06, uji pemulihan, aksesibilitas, anggaran ukuran dan panduan koneksi HP. U08–U09. Gerbang MVP |
| B06 | B05 | F07, kartu, diagnostik lengkap dan CAT dengan timer. U10 |
| B07 | B05 | F08, kasus pertama, autosimpan, rubrik, riwayat. U11 |
| B08 | B06, B07 | Lengkapi D08–D90 per minggu, validasi isi, lakukan 12 ulasan mingguan, tambahkan F09. U12 |
| B09 | B08 | F10, unduhan pilihan, pembaruan cache, PWA dan bila dibutuhkan APK. U13 |
| B10 | B09 | F11 hanya setelah pemilihan penyedia dan persetujuan pengguna. U14 |

Setiap tiket menyertakan tes otomatis logika inti, langkah reproduksi, daftar perubahan dan batasan. Dokumentasikan cara membuat akun, menjalankan dua profil, memasang HTTPS, backup dan restore. Pisahkan status “berfungsi lokal” dari “dapat diakses PC dan HP melalui internet”.

## Kontrak konten

roadmap.csv memakai UTF-8, pemisah koma, hari unik 1–90. Gunakan parser CSV saat persiapan konten dan hasilkan indeks JSON ringan. ID hari D01–D90. M01 TIK, M02 sistem komputer, M03 jaringan, M04 sistem informasi, M05 kriptografi, M06 budaya keamanan, M07 insiden, M08 penerapan keamanan, M09 standar dan regulasi. Dari 80 sesi bidang, jumlahnya 4/8/12/8/20/4/8/8/8 sesuai bobot bila waktu sama. Sepuluh MIX di luar bobot. Setiap hari kelipatan tujuh menambahkan ulasan singkat dalam alokasi hari itu. MIX menggunakan fitur sesuai jenis tugas. Hari pertama boleh selesai dengan refleksi tujuan jika diagnostik dilewati.

- Pelajaran memiliki id, version, dayId, moduleId, title, objectives[], prerequisites[], blocks[], summary, sources[], status. Blok bertipe paragraph, example, figure dengan alt, atau exercise. Status draft, reviewed atau published. Prasyarat berupa ID yang ada dan tidak membentuk siklus.
- Sumber memiliki label, title, url bila tersedia, version, checkedAt dan reviewer. Bedakan silabus pengguna, materi penulis, sumber resmi terverifikasi dan prediksi. Jangan buat referensi fiktif. Jangan terbitkan materi hukum yang belum diperiksa.
- Soal memiliki id, version, lessonId, stem, options[{id,text,reason}], correctId, difficulty. Pertahankan ID ketika urutan diacak. Contoh D03 “Nilai desimal 1010₂?” Jawaban 10 dari 8 + 2. Pengecoh 8 mengabaikan bit kedua dari kanan, 2 mengabaikan bit paling kiri, 5 membaca urutan bit terbalik.
- MVP D01 menyediakan penilaian awal singkat dan refleksi. D02–D07 masing-masing minimal satu pelajaran, satu contoh, satu tugas dan tiga soal unik dengan alasan tiap opsi. Jangan menampilkan grafik palsu. Hari yang belum tersedia harus terlihat jelas.
- Kasus memiliki id, version, scenario, syntheticAttachments[], prompts[], rubric[], modelAnswer, linkedLessons[]. Kasus pertama menggunakan laporan kegagalan akses, log fiktif dan inventaris aset. Minta kronologi, dampak, penjagaan bukti, respons dan laporan. Rubrik identifikasi 20, bukti 20, prioritas 20, pemulihan 15, rekomendasi 15 dan laporan 10. Setiap kriteria memuat indikator nol, sebagian dan penuh. Contoh bukti mendapat 0 bila tidak disebut, 10 bila hanya menyebut log, 20 bila menghubungkan waktu dan sumber dengan kesimpulan serta menjelaskan penjagaan bukti. Buka contoh jawaban setelah kirim.
- Cakupan praktik minimal mencakup respons insiden, risiko, log, keamanan jaringan, forensik, pengenalan dampak malware, perlindungan data, pemulihan dan penulisan laporan. Gunakan simulasi defensif dan materi sintetis.
