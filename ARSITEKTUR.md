# Arsitektur ringan dan kontrak sinkronisasi

## Keputusan teknis yang diusulkan

Tahap sekarang berjalan lokal. Server Node.js LTS menyajikan aplikasi statis dan API JSON. SQLite berada di berkas lokal persisten. Tidak perlu akun hosting atau layanan database cloud. Browser pada PC dan HP dapat digunakan melalui browser di jaringan lokal yang sama selama server PC aktif. Versi pertama memverifikasi sinkronisasi melalui dua profil browser lokal. Untuk memakai satu database dari jaringan luar, deployment dan perlindungan HTTPS dibahas setelah aplikasi lokal berfungsi.

Frontend HTML semantik, CSS responsif, JavaScript ES modules, History hash, IndexedDB, fetch, manifest dan service worker. Tanpa bundler wajib, framework UI, font eksternal, SDK analitik, WebSocket atau pustaka grafik besar. Gunakan SVG dan tabel. Konten JSON per sesi dengan blok teks terstruktur, tanpa HTML bebas. Muat materi, gambar dan lab saat diminta. Target awal transfer dingin terkompresi HTML + CSS + JS inti ≤150 KiB. Ukur terpisah dari konten. Target tampilan 360–1440 px tanpa gulir horizontal halaman, kontrol sentuh ≥44 px, fokus jelas, mode gelap mengikuti sistem.

Struktur usulan
```
public/index.html   public/app.js   public/sw.js   public/styles.css
public/features/    public/data/    public/icons/
server/auth.js      server/sync.js  server/main.js
db/migrations/      content/        tests/         scripts/
```
Simpan database, berkas cadangan dan rahasia di luar public. Konten pribadi disajikan melalui rute terautentikasi. Gunakan satu kode web di Android. Uji PWA lebih dulu. Jika dibutuhkan APK, kemas WebView terbatas ke origin aplikasi, tanpa jembatan native yang tidak diperlukan. Uji sesi, unduhan, tombol kembali dan pemulihan jaringan. Jangan asumsikan penyimpanan browser dibagi dengan APK.

## Akses pribadi

- Satu akun pemilik dibuat lewat CLI di server. Tanpa endpoint pendaftaran. Gunakan pustaka autentikasi teruji atau scrypt bawaan dengan salt acak, sesi acak yang dapat dicabut dan kedaluwarsa, cookie HttpOnly Secure SameSite, validasi Origin dan proteksi CSRF, pembatasan percobaan masuk. Server mengambil owner dari sesi pada setiap operasi.
- POST /api/login, GET /api/session, POST /api/logout. Respons privat no-store. Jangan simpan sandi, token sesi atau kunci AI di web storage. Terapkan CSP dan render jawaban sebagai teks. Batasi ukuran dan validasi skema semua payload. Jangan catat jawaban atau rahasia di log.
- Login awal harus online. Mode offline hanya pada perangkat pribadi yang disetujui, dengan data lokal yang sudah tersedia. Bila 401 hentikan sync, pertahankan antrean terisolasi sampai pemilik yang sama masuk kembali. Saat keluar, peringatkan bila ada perubahan tertunda, tawarkan sinkronisasi atau ekspor sebelum menghapus cache pribadi. Jelaskan bahwa menghapus data situs dapat menghilangkan perubahan yang belum terkirim.

## Data

| Entitas | Identitas dan isi |
|---|---|
| settings | satu record per preferensi, tanggal mulai, menit, tema |
| progress | dayId, lessonId, posisi, completedAt, versi materi |
| note / bookmark | UUID catatan atau lessonId penanda, teks, deleted |
| attempt | UUID, jenis, versi soal, urutan soal dan opsi, jawaban, startedAt, deadlineAt, status, skor, submittedAt |
| review | questionId atau cardId, tahap, dueDate, sumber jawaban |
| practice | UUID, caseId, versi, draf teks, status, final, rubricVersion, penilaian mandiri |
| evaluation | UUID, practiceId, versi rubrik, sumber AI, skor per kriteria, umpan balik |
| localOnly | deviceId, posisi navigasi, status unduhan, outbox, cursor, salinan konflik |

Server memakai records(owner, kind, id, rev, body, deleted) dengan kunci gabungan, changes(seq naik, owner, kind, id, rev, snapshot), receipts(owner, opId unik per pemilik, result) dan sessions. Gunakan transaksi dan parameter SQL. MVP mempertahankan riwayat perubahan serta tombstone agar perangkat lama tidak menghidupkan data terhapus. Hitung statistik dari data final unik. Simpan versi konten lama untuk meninjau hasil. Cadangkan SQLite secara konsisten dan uji restore sebelum rilis.

## Protokol sinkronisasi

1. Setiap pilihan jawaban disimpan langsung. Draf teks disimpan setelah jeda 500 ms serta saat blur. Dalam satu transaksi IndexedDB tulis data dan outbox. Tampilkan “Tersimpan di perangkat” hanya setelah sukses. Bila kuota habis, pertahankan editor dan tawarkan ekspor.
2. Jalankan satu proses sync per profil saat masuk, kembali aktif, jaringan pulih, tombol manual dan setelah perubahan. Setelah commit, server mengirim sinyal perubahan berisi seq melalui GET /api/events (Server-Sent Events, satu arah, autentikasi sesi, tanpa isi pribadi). Klien aktif segera melakukan pull. Cegah buffering pada proxy, hentikan stream saat sesi dicabut. Saat stream putus gunakan polling tiap 10 detik sambil menyambung kembali. Setelah reconnect selalu pull dari cursor lokal. Jika gagal, ulang dengan jeda meningkat hingga 60 detik. Jangan bergantung pada sinkronisasi latar belakang Android.
3. POST /api/sync/push mengirim operasi berurutan. Untuk satu record, gabungkan perubahan yang belum dikirim, bekukan operasi dalam penerbangan dan pakai rev hasilnya untuk perubahan lanjutan. Contoh satu operasi
```json
{"opId":"c8d3bf45-bbe0-4259-b223-385078cfa297","kind":"progress","id":"D02","baseRev":0,"body":{"dayId":"D02","lessonId":"D02-L1","position":3,"completedAt":null,"version":1}}
```
4. Dalam transaksi, cek receipt dahulu. Permintaan ulang identik memperoleh hasil sama. Tolak penggunaan opId untuk isi berbeda. Jika baseRev cocok, tulis record, naikkan rev, catat change dan receipt. Balas per operasi dengan opId, status applied dan rev, atau conflict beserta versi server. Hapus dari antrean hanya setelah konfirmasi, pindahkan konflik ke penyimpanan khusus. Perubahan yang diselesaikan memakai opId baru.
5. GET /api/sync/pull?after=0&limit=100 mengembalikan changes, nextCursor dan hasMore berdasarkan seq server. Terapkan halaman dan cursor secara atomik. Abaikan rev lama, lindungi edit lokal tertunda, lanjutkan hingga habis. Jangan memajukan cursor dari hasil push. Jangan memakai jam HP untuk menentukan pemenang konflik.
6. Saat pindah perangkat, tampilkan waktu sinkron terakhir dan tombol “Lanjutkan” setelah pull. Target perubahan terlihat ≤2 detik setelah commit saat kedua klien tersambung ke server lokal yang sama. Jika server PC mati atau HP berada di jaringan lain, perangkat menyimpan antrean lokal dan menyinkronkan setelah koneksi pulih.

## Konflik dan integritas

- Progres selesai tetap selesai. Gabungkan posisi terjauh dalam versi materi yang sama. Preferensi berbeda memakai record terpisah. Jika nilai yang sama diedit bersamaan, tampilkan pilihan lokal atau server.
- Dua draf atau catatan berbeda, termasuk hapus lawan edit, harus disimpan keduanya. Tampilkan perbandingan teks dan pilihan gabungkan atau simpan sebagai salinan. Jangan timpa laporan final. Ulasan konflik memakai jadwal terdekat dan tahap lebih rendah.
- Percobaan berbeda digabung berdasarkan UUID. Untuk ID yang sama, final pertama yang diterima server menjadi hasil utama. Draf atau final lain yang berbeda ditawarkan sebagai salinan tanpa menghitung dua kali. Penilaian akhir dan status final ditulis atomik.
- Timer memakai deadline absolut yang sama di kedua perangkat, dengan acuan waktu server ketika tersedia. Muat ulang menghitung sisa waktu lagi. Setelah kedaluwarsa kunci input dan finalisasi satu kali, termasuk saat aplikasi dibuka kembali. Ini latihan pribadi, tanpa jaminan anti-kecurangan.
- Impor cadangan membandingkan data dengan server dan menampilkan pratinjau konflik. Jangan memulihkan sesi, cursor, deviceId atau opId lama. Pemulihan massal memerlukan konfirmasi dan cadangan keadaan sebelumnya.

## AI khusus praktik, tahap terakhir

POST /api/practice/{id}/evaluate menerima persetujuan eksplisit dan ID permintaan unik. Server mengambil jawaban final, lampiran sintetis dan rubrik sesuai versi. Tampilkan dulu apa yang akan dikirim. Tidak ada pengiriman otomatis. Kunci dari konfigurasi rahasia server. Batasi biaya, panjang input dan waktu tunggu. Perlakukan isi jawaban sebagai data, tanpa akses alat. Validasi semua ID kriteria, rentang poin dan bukti kutipan. Hitung total di server. Simpan hasil terpisah dengan label simulasi, versi model dan rubrik. Jika respons tidak valid, jangan berikan skor nol. Pertahankan jawaban dan sediakan penilaian mandiri.


## Satu pemilik, satu keadaan belajar

Server lokal menjadi acuan bersama saat aktif. Tidak ada profil belajar terpisah per browser atau mode tamu dengan riwayat terpisah. Pada tahap lokal, PC dan HP pada jaringan yang sama dapat terhubung ke server melalui alamat LAN PC. Akses dari jaringan luar belum tersedia sebelum deployment. Pada perangkat baru, setelah login tarik seluruh halaman data dan hitung ulang statistik sebelum menyatakan data terkini. Jangan unggah nilai default yang dapat menimpa pengaturan lama. Saat kembali ke tab, cek perubahan sebelum menawarkan Lanjutkan. Sinkronkan juga sesi terakhir, posisi blok materi, nomor soal aktif dan jawaban yang belum dikirim sebagai bagian dari draf. Gunakan revisi server untuk sesi terakhir, jangan biarkan tab lama yang pasif mengubah posisi. Hanya tindakan pengguna yang menulis perubahan. Jangan paksa pindah halaman saat perangkat lain berpindah. Cache unduhan dan navigasi tampilan saat ini tetap lokal. Jika offline, tunjukkan waktu sinkron terakhir dan antrean. Perubahan yang belum mencapai server tidak bisa muncul di perangkat lain. Status terkini memerlukan antrean kosong, tanpa konflik dan pull berhasil.
