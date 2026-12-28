/* Lesson presentation helpers. The block identifiers remain unchanged so saved reading positions still work. */
function lessonText(value) {
  const text = String(value || '')
  const paragraphs = text.split(/\n\s*\n/).flatMap(part => {
    const sentences = part.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ö])/)
    if (!sentences || sentences.length < 5) return [part]
    const result = []
    let group = ''
    for (const sentence of sentences) {
      group += (group ? " " : "") + sentence
      if (group.trim().length >= 240) {
        result.push(group.trim())
        group = ''
      }
    }
    if (group.trim()) result.push(group.trim())
    return result
  })
  return paragraphs.filter(p => p.trim()).map(p => '<p>' + esc(p.trim()) + '</p>').join('')
}
function chapterOutline(l, qs) {
  const targets = l.depth ? [...l.depth.flatMap((b, i) => b.kind === 'text' && b.title ? [[b.title, 'depth-' + i]] : []), ['Latihan soal', 'quiz-start'], ['Catatan pribadi', 'notes']] : l.introduction ? [
    ['Pengertian', 0],
    ...l.blocks.flatMap((b, i) => i && b.kind === 'overview' ? [[b.title, i]] : b.kind === 'overview-figure' ? [['Infografis · ' + b.title, i]] : []),
    ['Latihan soal', 'quiz-start'], ['Catatan pribadi', 'notes']
  ] : [
    ['Definisi dan penjelasan', 0],
    ['Infografis', l.blocks.findIndex(b => b.kind === 'diagram')],
    ['Contoh penerapan', l.blocks.findIndex(b => b.kind === 'case')],
    ['Latihan soal', qs.length ? 'quiz-start' : -1],
    ['Catatan pribadi', 'notes']
  ].filter(([, index]) => index !== -1)
  return '<nav class="chapter-outline" aria-label="Navigasi materi">' +
    targets.map(([label,index]) => '<button type="button" data-jump="' + index + '">' + esc(label) + '</button>').join('') +
    '</nav>'
}

function chapterReading(l) {
  if (l.depth) return depthReading(l)
  if (l.introduction) return l.blocks.map((b, i) => '<section class="chapter-reading intro-reading" data-section="' + i + '">' + (b.kind === 'overview-figure' ? flowVisual(b.title, b.steps, b.note) : '<h2>' + esc(b.title) + '</h2>' + lessonText(b.body)) + '</section>').join('')
  const definition = l.definition
  let examplePlaced = false
  const tutorial = l.blocks.find(b => b.kind === 'tutorial')
  const renderExample = () => {
    examplePlaced = true
    return '<section class="applied-example"><h2>Contoh penerapan</h2>' +
      '<h3>' + esc(tutorial.title) + '</h3>' + lessonText(tutorial.body) +
      '<div class="analogy"><strong>Analogi untuk memahami konsep</strong>' + lessonText(tutorial.analogy) + '</div></section>'
  }
  return l.blocks.map((b, i) => {
    let content
    if (b.kind === 'tutorial') {
      content = definition
        ? '<section class="definition-intro" aria-label="' + esc(definition.title) + '">' + lessonText(definition.body) + '</section>'
        : '<section class="definition-intro"><h2>Pengertian</h2>' + lessonText(b.concept) + '</section>'
      content += renderTutorial(b, Boolean(definition))
    } else if (b.kind === 'diagram') {
      content = '<h2>Visualisasi konsep</h2>' + topicInfographic(l.day) + board(b, l.day)
    } else if (b.kind === 'connection') {
      content = connection(b)
    } else if (b.kind === 'guide') {
      content = guide(b)
    } else if (b.kind === 'case') {
      content = '<section class="learning-block"><h2>Latihan penerapan</h2>' + lessonText(b.body) +
        '<details><summary>Lihat penyelesaian</summary>' + lessonText(b.solution) +
        '</details></section>' + transfer(b) + knowledgeChecks(b)
    } else {
      content = '<section class="learning-block"><h3>' + esc(b.title) + '</h3><div class="reading-copy">' +
        lessonText(b.body) + '</div></section>'
    }
    if (!examplePlaced && tutorial && (b.kind === 'example' || b.kind === 'case' || b.workshop || (i > l.blocks.findIndex(block => block.kind === 'diagram') && !b.kind))) {
      content = renderExample() + content
    }
    return '<div class="chapter-reading part-' + esc(b.kind || 'reading') + '" data-section="' + i + '">' + content + '</div>'
  }).join('') + (!examplePlaced && tutorial ? renderExample() : '')
}
function visualGrid(title, items, note) {
  return '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="visual-grid">' +
    items.map(([name, value, meaning]) => '<div class="visual-cell"><small>' + esc(name) + '</small><strong>' + esc(value) + '</strong><p>' + esc(meaning) + '</p></div>').join('') +
    '</div><p class="visual-note">' + esc(note) + '</p></figure>'
}
function flowVisual(title, steps, note) {
  return '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><ol class="visual-flow">' + steps.map(([name, meaning]) => '<li><strong>' + esc(name) + '</strong><span>' + esc(meaning) + '</span></li>').join('') + '</ol><p class="visual-note">' + esc(note) + '</p></figure>'
}
function binaryVisual() {
  const bits = '10010110'.split('')
  return '<figure class="infographic"><figcaption>Bedah alamat .150 dengan mask /26</figcaption><div class="bit-legend"><span>Bit jaringan</span><span>Bit host</span></div><div class="bit-grid">' +
    [ ['Bobot',[128,64,32,16,8,4,2,1]], ['IP',bits], ['Mask','11000000'.split('')], ['AND','10000000'.split('')] ].map(([label, values]) => '<div class="bit-line"><span>' + label + '</span>' + values.map((v,i) => '<b class="' + (i<2?'net-bit':'host-bit') +'">' + v + '</b>').join('') + '</div>').join('') +
    '</div><div class="number-line"><div>0–63</div><div>64–127</div><div class="current-block">128–191<br><b>150 ada di sini</b></div><div>192–255</div></div><div class="visual-grid subnet-results"><div><small>Network</small><strong>.128</strong></div><div><small>Host</small><strong>.129–.190</strong></div><div><small>Broadcast</small><strong>.191</strong></div></div><p class="visual-note">Mask meloloskan dua bit kiri. Enam bit kanan menjadi nol, sehingga hasil AND 128. Blok berikutnya mulai pada 192.</p></figure>'
}
const focusedVisuals = {
  2: () => visualGrid('Dari hitungan ke informasi', [['Kemarin','5 / 100','5% login gagal'],['Hari ini','12 / 600','2% login gagal'],['Perbandingan','−3 poin %','Proporsi turun meskipun jumlah naik']], 'Selalu cek penyebut, satuan, grup pengguna dan periode yang dibandingkan.'),
  3: () => visualGrid('Bobot bit pada 1101₂',[['Posisi keempat','8 × 1','8'],['Posisi ketiga','4 × 1','4'],['Posisi kedua','2 × 0','0'],['Posisi pertama','1 × 1','1']], 'Jumlah 8 + 4 + 0 + 1 = 13₁₀.'),
  4: () => visualGrid('Tiga sasaran perlindungan', [['Kerahasiaan','Siapa membaca?','Berwenang saja · kontrol akses'],['Integritas','Apa berubah?','Isi sah · hash atau tanda tangan sesuai kebutuhan'],['Ketersediaan','Kapan diakses?','Saat diperlukan · backup dan pemulihan']], 'Satu kejadian dapat melanggar beberapa sasaran sekaligus. Nilai setiap dampak secara terpisah.'),
  5: () => visualGrid('Satu nilai, tiga representasi',[['Biner','110101₂','Enam bit'],['Oktal','110 | 101','65₈'],['Heksadesimal','0011 | 0101','35₁₆']], 'Tambahkan nol di kiri untuk mengelompokkan bit. Ketiganya menyatakan nilai desimal 53.'),
  7: () => flowVisual('Perjalanan satu dokumen',[['SSD','Berkas tersimpan'],['RAM','Data aktif dimuat'],['CPU','Instruksi memproses data'],['SSD','Simpan perubahan kembali']], 'Perubahan yang hanya berada di RAM dapat hilang ketika daya terputus.'),
  15: () => flowVisual('Enkapsulasi komunikasi',[['Aplikasi','HTTP · isi permintaan'],['Transport','TCP · port dan urutan'],['Jaringan','IP · alamat lintas jaringan'],['Data link','Ethernet · frame dan MAC']], 'Penerima memproses lapisan dalam urutan sebaliknya.'),
  17: binaryVisual,
  18: () => visualGrid('Alokasi VLSM satu /24',[['50 host','/26 · .0–.63','62 host biasa'],['25 host','/27 · .64–.95','30 host biasa'],['10 host','/28 · .96–.111','14 host biasa']], 'Blok terbesar dialokasikan dahulu. Total 112 alamat, tanpa irisan.'),
  19: () => flowVisual('Pengiriman ke jaringan lain',[['Komputer A','IP tujuan akhir berada di subnet luar'],['Switch','Teruskan berdasarkan MAC gateway'],['Router','Pilih rute dan bentuk frame baru'],['Tujuan','Terima paket di jaringan tujuan']], 'Alamat MAC berlaku pada satu tautan. IP tujuan akhir tetap tanpa NAT.'),
  23: () => flowVisual('Urutan konfigurasi DHCPv4',[['Discover','Klien mencari server'],['Offer','Server menawarkan konfigurasi'],['Request','Klien meminta tawaran'],['ACK','Server mengonfirmasi sewa']], 'DNS, gateway dan mask dapat disampaikan bersama konfigurasi DHCP.'),
  35: () => flowVisual('Keputusan akses dokumen',[['Identitas','Akun petugas'],['Autentikasi','Buktikan penguasaan akun'],['Otorisasi','Boleh membaca dokumen ini?'],['Keputusan','Izinkan atau tolak lalu catat']], 'Login yang valid belum menjamin izin untuk setiap objek.'),
  37: () => visualGrid('Kategori faktor autentikasi',[['Pengetahuan','Sandi / PIN','Hal yang diketahui'],['Kepemilikan','Kunci fisik','Hal yang dikuasai'],['Inheren','Sidik jari','Ciri pengguna']], 'Dua password berbeda masih termasuk satu kategori faktor.'),
  47: () => visualGrid('XOR One-Time Pad · contoh empat bit',[['Pesan','1010','Plaintext'],['Pad','0110','Kunci acak contoh'],['XOR','1100','Ciphertext']], 'XOR dengan pad yang sama mengembalikan 1010. Dalam OTP kunci harus benar-benar acak, rahasia, sepanjang pesan dan sekali pakai.'),
  50: () => visualGrid('Mode block cipher dibandingkan',[['ECB','Blok mandiri','Pola blok berulang dapat terlihat'],['CBC','Rantai blok','IV tak terduga dan autentikasi terpisah'],['CTR','Counter → XOR','Keunikan counter penting; tanpa tag bawaan'],['GCM','Ciphertext + tag','Nonce unik dan verifikasi tag']], 'GCM mendukung data terkait (AAD). ECB, CBC dan CTR sendiri tidak menyediakan autentikasi pesan.'),
  51: () => flowVisual('Enkripsi hibrida',[['Pengirim','Buat kunci simetris sesi'],['Arsip','Enkripsi isi dengan mekanisme AEAD'],['Kunci publik penerima','Bungkus kunci sesi menggunakan RSA-OAEP'],['Penerima','Buka kunci sesi memakai kunci privat']], 'RSA-PSS untuk tanda tangan adalah mekanisme terpisah dari RSA-OAEP.'),
  53: () => visualGrid('Hash dan pemeriksaan isi',[['Data asli','Digest A','Hitung dari byte berkas'],['Data diubah','Digest B','Perubahan dapat menghasilkan digest berbeda'],['Pemeriksaan','A = B?','Bandingkan dengan acuan tepercaya']], 'Hash tanpa autentikasi tidak membuktikan siapa pengirimnya.'),
  56: () => flowVisual('Menandatangani dan memverifikasi',[['Dokumen','Isi yang disahkan'],['Tanda tangan','Gunakan kunci privat penanda tangan'],['Verifikasi','Gunakan kunci publik terverifikasi'],['Keputusan','Periksa identitas dan kewenangan']], 'Tanda tangan tidak menyembunyikan isi dokumen.'),
  57: () => flowVisual('Rantai kepercayaan PKI',[['Root CA','Titik kepercayaan lokal'],['CA perantara','Diberi kewenangan menerbitkan'],['Sertifikat layanan','Mengikat nama layanan dan kunci publik']], 'Periksa rantai, nama layanan, masa berlaku, pembatasan penggunaan dan status.'),
  58: () => flowVisual('TLS 1.3 · alur ringkas',[['ClientHello','Parameter dan key share'],['ServerHello dan autentikasi','Negosiasi serta bukti identitas'],['Finished','Konfirmasi transkrip handshake'],['Application data','Kunci trafik melindungi komunikasi']], 'Diagram menampilkan alur konseptual sesi dengan sertifikat, bukan seluruh kemungkinan handshake.'),
  65: () => '<figure class="infographic"><figcaption>Matriks risiko 3 × 3</figcaption><div class="risk-matrix"><span></span><b>Dampak 1</b><b>Dampak 2</b><b>Dampak 3</b>' + [1,2,3].map(r=>'<b>Kemungkinan '+r+'</b>'+[1,2,3].map(c=>'<span class="'+(r*c<=2?'risk-low':r*c<=4?'risk-med':'risk-high')+'">'+r*c+'</span>').join('')).join('')+'</div><p class="visual-note">Contoh skor ordinal = kemungkinan × dampak. Ambang penerimaan mengikuti kebijakan organisasi.</p></figure>',
  73: () => flowVisual('Alur penanganan insiden',[['Persiapan','Tetapkan peran dan prosedur'],['Deteksi dan analisis','Identifikasi fakta dan dampak'],['Kendalikan dan pulihkan','Batasi dampak, hapus penyebab dan uji layanan'],['Evaluasi','Dokumentasikan pelajaran dan perbaikan']], 'Lindungi bukti dan koordinasikan tindakan sesuai kewenangan di setiap tahap.'),
  80: () => visualGrid('Bedakan target pemulihan',[['RPO','09.40 → 10.00','Celah data 20 menit'],['RTO','10.00 → 10.50','Gangguan 50 menit'],['Target contoh','10 / 60 menit','RPO tidak tercapai, RTO tercapai']], 'RPO mengukur kehilangan data yang dapat ditoleransi. RTO mengukur waktu pemulihan layanan.'),
}
function bindChapterOutline() {
  view.querySelectorAll('[data-jump]').forEach(button => {
    button.onclick = () => {
      const target = [...view.querySelectorAll('[data-section]')].find(el => el.dataset.section === button.dataset.jump)
      if (target) target.scrollIntoView({ block: 'start' })
    }
  })
}
/* Topic-specific explanatory figures. Each row is a sequence or comparison with its own lesson. */
const topicVisuals = {
  1: ['flow','Siklus belajar mandiri',[['Diagnostik','Jawab tanpa melihat materi'],['Koreksi','Temukan konsep yang salah atau masih ditebak'],['Belajar','Pelajari konsep yang belum kuat'],['Uji ulang','Gunakan soal berbeda']], 'Pemetaan kemampuan menjadi dasar prioritas belajar pribadi.'],
  6: ['flow','Permintaan cetak dari aplikasi',[['Editor','Membuat pekerjaan cetak'],['Sistem operasi','Mengelola antrean dan izin'],['Driver','Menerjemahkan permintaan perangkat'],['Printer','Mencetak dokumen']], 'Telusuri satu tahap pada satu waktu untuk menemukan letak masalah.'],
  8: ['grid','Kapasitas dan waktu transfer',[['Isi','40 MB','320 megabit'],['Kapasitas','20 Mbps','20 megabit per detik'],['Waktu ideal','16 detik','320 ÷ 20']], 'Waktu nyata juga bergantung pada overhead, antrean dan latensi.'],
  9: ['grid','Dua lingkungan sistem operasi',[['Windows','Services','Periksa layanan dan akun pelaksana'],['Linux','systemd','Periksa unit dan pengguna proses'],['Keduanya','Log','Cocokkan pesan gagal dengan waktu boot']], 'Nama alat berbeda, tetapi diagnosis mengikuti fungsi dan bukti yang sama.'],
  10: ['flow','Tekanan memori dan gejala',[['Proses aktif','Memerlukan halaman memori'],['RAM penuh','Halaman tertentu dipindahkan ke disk'],['Akses kembali','Halaman dipanggil lagi'],['Gejala','Aktivitas disk tinggi dan waktu respons memanjang']], 'Konfirmasi dengan metrik paging dan penggunaan memori per proses.'],
  11: ['grid','Ukuran logis dan alokasi',[['Ukuran blok','4 KiB','Unit alokasi ilustratif'],['Isi berkas','5 KiB','Ukuran logis'],['Ruang alokasi','8 KiB','Dua blok pada model sederhana']], 'Metadata dan teknik kompresi dapat membuat angka nyata berbeda.'],
  12: ['grid','Izin berkas 640',[['Pemilik','6 = 4 + 2','Baca dan tulis'],['Grup','4','Baca'],['Lainnya','0','Tanpa hak']], 'Bit 4, 2 dan 1 menyatakan baca, tulis, eksekusi. Hak efektif dapat dipengaruhi ACL dan izin direktori.'],
  13: ['grid','Isolasi beban kerja',[['Host','Satu mesin fisik','CPU, RAM dan disk'],['Mesin virtual','Kernel tamu','Lingkungan OS tersendiri'],['Kontainer','Kernel bersama','Isolasi proses dan dependensi']], 'Kegagalan host dapat memengaruhi semua lingkungan yang berjalan di atasnya.'],
  14: ['flow','Hardening terukur',[['Inventaris','Kenali layanan, akun dan port'],['Baseline','Tentukan konfigurasi yang diperlukan'],['Perubahan','Uji pembatasan secara terkendali'],['Verifikasi','Pastikan layanan tetap bekerja dan catat hasil']], 'Sediakan konfigurasi cadangan dan cara memulihkan perubahan.'],
  16: ['grid','Membaca panjang alamat',[['IPv4','32 bit','4 oktet desimal'],['IPv6','128 bit','8 grup heksadesimal'],['/64','64 bit','Empat grup IPv6 pertama adalah prefiks']], 'Bentuk singkat IPv6 dapat menggantikan deretan grup nol dengan :: satu kali.'],
  20: ['flow','Dua arah proses persandian',[['Plaintext','Pesan asli'],['Enkripsi','Algoritma menggunakan kunci'],['Ciphertext','Pesan dalam bentuk tersandi'],['Dekripsi','Kunci dan algoritma yang sesuai mengembalikan pesan']], 'Kerahasiaan, autentikasi dan integritas merupakan sasaran yang harus diperiksa.'],
  21: ['grid','Aritmetika modular seperti jam',[['Mulai','21.00','Posisi awal'],['Tambah 8','29','Hitung pada garis angka'],['Modulo 24','5','29 − 24 = 5']], 'Hasil 05.00 berada pada hari berikutnya.'],
  22: ['flow','Arus lintas VLAN',[['VLAN tamu','Segmen logis terpisah'],['Router','Meneruskan antarjaringan'],['Firewall','Memeriksa izin trafik'],['VLAN aplikasi','Hanya layanan yang disetujui']], 'VLAN memisahkan broadcast. Firewall dan kebijakan routing mengendalikan komunikasi.'],
  24: ['grid','Layanan dan port umum',[['HTTP / HTTPS','80 / 443','Web biasa dan web melalui TLS'],['SSH','22','Administrasi aman dan SFTP'],['FTP','21','Kanal kontrol FTP'],['SMTP','25','Relay surat']], 'Port hanya petunjuk. Identifikasi protokol dan konfigurasi sebenarnya.'],
  25: ['grid','Tiga jenis kendali jaringan',[['Firewall','Saring','Atur lalu lintas berdasarkan aturan'],['Proxy','Perantara','Mewakili klien atau layanan'],['VPN','Terowongan','Lindungi komunikasi antar titik']], 'VPN tidak secara otomatis memberi pengguna izin membaca setiap aplikasi.'],
  26: ['grid','Deteksi dan pencegahan',[['IDS','Amati','Memberi peringatan'],['IPS','Di jalur trafik','Dapat memblokir'],['Positif palsu','Aktivitas sah','Terdeteksi sebagai ancaman']], 'Tinjau dampak kontrol sebelum menyetel aturan.'],
  27: ['flow','Membaca uraian Jabatan Fungsional',[['Sumber resmi','Temukan peraturan dan perubahan'],['Jenjang','Cari ketentuan yang berlaku'],['Tugas','Pisahkan pelaksana, tindakan dan objek'],['Hasil kerja','Catat keluaran dan dasar pasal']], 'Verifikasi nomenklatur serta ketentuan aktual melalui JDIH.'],
  28: ['flow','Kronologi jaringan sintetis',[['07.58 WIB','Persetujuan perubahan dicatat'],['08.03 WIB','Gateway menolak sesi'],['08.05 WIB','Aplikasi mencatat keluhan']], 'Persetujuan tidak membuktikan perubahan diterapkan. Cocokkan konfigurasi dan waktu.'],
  29: ['flow','Ketentuan menjadi bukti',[['Layanan SPBE','Tentukan lingkup dan pengelola'],['Sumber BSSN','Periksa versi ketentuan'],['Kontrol','Tetapkan pelaksanaan dan pemilik'],['Bukti','Uji konfigurasi dan tinjau catatan']], 'Pemetaan klaim kepatuhan membutuhkan persyaratan dan bukti yang bisa diperiksa.'],
  30: ['grid','Kepercayaan Wi-Fi',[['SSID','Nama jaringan','Tidak membuktikan identitas'],['Personal','Rahasia bersama','Pencabutan per pengguna terbatas'],['Enterprise','Identitas individual','Validasi profil dan sertifikat sesuai metode']], 'Ikuti konfigurasi resmi organisasi.'],
  31: ['grid','Identitas satu aliran',[['Sumber','IP + port','Pengirim'],['Tujuan','IP + port','Penerima'],['Transport','TCP / UDP','Jenis protokol']], 'Lima unsur ini membantu mengelompokkan komunikasi. Cocokkan arah dan waktu.'],
  32: ['flow','Tiga lapisan aplikasi',[['Presentasi','Terima permintaan pengguna'],['Logika bisnis','Validasi izin dan aturan'],['Data','Baca atau tulis transaksi']], 'Kontrol akses harus berlaku pada layanan yang memproses permintaan.'],
  33: ['flow','SDLC',[['Kebutuhan','Tentukan fungsi dan kriteria keamanan'],['Desain','Rancang aliran data dan kontrol'],['Implementasi dan uji','Bangun serta periksa kasus sah dan ditolak'],['Rilis dan pemeliharaan','Pantau dan evaluasi perubahan']], 'Setiap kebutuhan perlu jejak sampai bukti pengujian.'],
  34: ['grid','Menghitung hasil JOIN',[['Permohonan','1 baris','ID permohonan unik'],['Lampiran','3 baris','Tiga lampiran terkait'],['Hasil JOIN','3 baris','COUNT(*) = 3; COUNT(DISTINCT id_permohonan) = 1']], 'Tentukan unit yang dihitung sebelum agregasi.'],
  36: ['flow','Siklus identitas dan peran',[['Masuk','Buat akun sesuai tugas'],['Penempatan','Tambahkan peran minimum'],['Pindah jabatan','Tinjau dan cabut peran lama'],['Keluar','Cabut akses dan tinjau sesi']], 'Pemisahan tugas mencegah akumulasi hak yang bertentangan.'],
  38: ['grid','Tiga batas aplikasi web',[['Masukan','Validasi','Periksa nilai dan format'],['Basis data','Parameter','Pisahkan SQL dari data'],['Akses objek','Otorisasi','Periksa izin tiap permintaan']], 'Kontrol injeksi tidak menggantikan pemeriksaan otorisasi.'],
  39: ['flow','Layanan digital terpadu',[['Permohonan','Warga memasukkan data yang diperlukan'],['Sumber resmi','Unit pemilik memvalidasi data'],['Integrasi','Bagikan atribut sesuai kewenangan'],['Keputusan','Catat hasil dan koreksi']], 'Perhatikan dasar pertukaran data, pemilik dan prosedur saat integrasi terhenti.'],
  40: ['grid','Mencocokkan naskah UU ITE',[['Tanggal peristiwa','Konteks','Kapan tindakan terjadi'],['Naskah dan perubahan','Versi','Ketentuan yang berlaku saat itu'],['Unsur dan bukti','Analisis','Cocokkan subjek, tindakan dan objek']], 'Gunakan naskah resmi dan hindari kesimpulan hukum tanpa dasar yang cukup.'],
  41: ['flow','Euclidean untuk FPB 48 dan 18',[['48 ÷ 18','Sisa 12'],['18 ÷ 12','Sisa 6'],['12 ÷ 6','Sisa 0'],['Hasil','FPB = 6']], 'Sisa terakhir yang tidak nol adalah FPB.'],
  42: ['grid','Bedah hasil latihan',[['Benar','12 / 20','60%'],['Salah','8 soal','6 konsep dan 2 salah baca'],['Prioritas','75%','6 dari 8 kesalahan terkait konsep']], 'Perbaiki pemahaman dominan, kemudian uji dengan contoh baru.'],
  43: ['grid','Panjang dan ruang kunci',[['4 bit','16','2⁴ pola'],['8 bit','256','2⁸ pola'],['16 bit','65.536','2¹⁶ pola']], 'Dua kali panjang bit berarti pertumbuhan eksponensial, tetapi entropi bergantung pada cara pembuatan kunci.'],
  44: ['flow','Contoh Affine untuk satu huruf',[['E','Indeks 4 dengan A = 0'],['5×4+8','Hasil 28'],['28 mod 26','Sisa 2'],['C','Indeks 2']], 'Ini contoh pendidikan dengan parameter kecil. FPB 5 dan 26 adalah 1.'],
  45: ['grid','Bandingkan dua transformasi',[['Plaintext','AAA','Pesan contoh'],['Vigenère','BCA','Kunci BCA memberi shift 1,2,0'],['Transposisi','AAA','Permutasi mempertahankan simbol']], 'Substitusi mengubah simbol, transposisi memindahkan posisinya.'],
  46: ['flow','Contoh Hill cipher',[['BA','Vektor (1,0)'],['Matriks','Baris (3,3) dan (2,5)'],['Perkalian','(3,2), lalu mod 26'],['DC','Indeks 3 dan 2']], 'Determinan 9 koprima dengan 26. Skema klasik untuk belajar matematika kriptografi.'],
  48: ['grid','Primitif blok dan aliran',[['Block cipher','Blok tetap','AES memproses 128 bit'],['Stream cipher','Keystream','Data dipadukan dengan aliran'],['AEAD','Tag','Perlindungan kerahasiaan dan autentikasi']], 'Mode CTR memakai primitif blok untuk menghasilkan keystream.'],
  49: ['grid','Perbedaan block cipher',[['DES','64 bit','Blok; kunci efektif 56 bit'],['3DES','64 bit','Blok tetap 64 bit'],['AES','128 bit','Blok; kunci 128/192/256 bit']], 'Ukuran blok AES tetap sama meskipun panjang kunci berubah. DES dan 3DES bersifat historis.'],
  52: ['flow','ECDH dengan autentikasi',[['A dan B','Buat nilai pertukaran sesuai protokol'],['Pertukaran','Terima nilai publik pihak lain'],['Autentikasi','Periksa identitas dan transkrip'],['KDF','Turunkan kunci sesi dari rahasia bersama']], 'Kesepakatan kunci dasar membutuhkan mekanisme autentikasi untuk mengikat identitas.'],
  54: ['grid','Dua fungsi dengan panjang digest sama',[['SHA-256','256 bit','Keluarga SHA-2'],['SHA3-256','256 bit','Konstruksi sponge'],['Tampilan heksa','64 digit','4 bit per digit']], 'Ukuran digest saja tidak menentukan algoritmanya.'],
  55: ['flow','Membuat dan memeriksa HMAC',[['Pengirim','Pesan + rahasia bersama'],['HMAC','Hitung tag dengan hash'],['Penerima','Hitung ulang dan bandingkan tag'],['Keputusan','Terima hanya jika verifikasi sesuai']], 'Cegah pengulangan pesan dengan mekanisme nomor urut atau nonce sesuai protokol.'],
  59: ['flow','Siklus hidup satu kunci',[['Buat dan distribusikan','Pilih sumber entropi dan kanal yang sesuai'],['Aktif','Gunakan sesuai tujuan dan izin'],['Rotasi','Gunakan versi baru'],['Pensiun','Cabut atau musnahkan sesuai kebutuhan pemulihan']], 'Inventarisasi versi dan periksa arsip lama sebelum pemusnahan.'],
  60: ['grid','Dokumen yang dapat dipercaya',[['Keaslian','Asal','Verifikasi pihak yang diklaim'],['Integritas','Isi','Periksa versi yang disahkan'],['Nirpenyangkalan','Bukti tindakan','Identitas, penguasaan kunci dan waktu']], 'Validitas tanda tangan tidak otomatis menetapkan kewenangan administratif.'],
  61: ['flow','Siklus ISMS',[['Konteks','Tentukan lingkup dan kebutuhan'],['Risiko','Identifikasi dan pilih penanganan'],['Operasi','Jalankan kontrol'],['Evaluasi','Ukur, audit dan perbaiki']], 'Keamanan dikelola sebagai proses organisasi yang terus menerus.'],
  62: ['flow','Data pribadi sepanjang proses',[['Pengumpulan','Tentukan tujuan dan dasar pemrosesan'],['Penggunaan','Batasi akses dan data'],['Penyimpanan','Tentukan perlindungan dan retensi'],['Pengakhiran','Tangani penghapusan sesuai ketentuan']], 'Periksa kewajiban dan hak subjek pada UU PDP serta aturan yang berlaku.'],
  63: ['flow','Menangani pesan mencurigakan',[['Kenali','Perhatikan permintaan mendesak dan tautan'],['Verifikasi','Hubungi melalui kanal resmi terpisah'],['Laporkan','Simpan bukti sesuai prosedur'],['Lindungi','Tinjau akses bila informasi terlanjur diberikan']], 'Jangan mengandalkan nama pengirim yang tampak meyakinkan.'],
  64: ['grid','Lima unsur risiko',[['Aset','Dokumen perkara','Nilai yang dilindungi'],['Ancaman','Penyalahgunaan akses','Potensi kejadian merugikan'],['Kerentanan','Hak berlebih','Kelemahan yang dimanfaatkan'],['Risiko','Pengungkapan','Kemungkinan dan dampak'],['Kontrol','Review akses','Mengelola risiko']], 'Tulis skenario risiko dengan hubungan antarelemen dan akibatnya.'],
  66: ['flow','Defense in depth',[['Identitas','MFA dan hak minimum'],['Jaringan','Segmentasi serta filter'],['Endpoint','Hardening dan monitoring'],['Data','Enkripsi, backup dan audit']], 'Lapisan berbeda membantu membatasi akibat ketika satu kontrol gagal.'],
  67: ['flow','Akses berbasis konteks',[['Identitas','Periksa pengguna dan perangkat'],['Konteks','Evaluasi risiko sesi'],['Kebijakan','Izin minimum untuk objek'],['Pemantauan','Tinjau akses dan cabut bila perlu']], 'Lokasi jaringan saja tidak membuktikan kepercayaan.'],
  68: ['grid','Kontrol endpoint dan server',[['Pencegahan','Patch dan konfigurasi','Kurangi kelemahan'],['Deteksi','Log dan EDR','Amati kejadian'],['Pemulihan','Backup teruji','Pulihkan layanan']], 'Periksa pemilik kontrol, status dan bukti efektivitas.'],
  69: ['grid','Dua standar ISO/IEC',[['27001','Persyaratan ISMS','Menetapkan sistem manajemen keamanan informasi'],['27002','Panduan kontrol','Membantu memahami penerapan kontrol']], 'Cocokkan edisi resmi dan ruang lingkup organisasi.'],
  70: ['grid','Lokasi perlindungan data',[['Tersimpan','Enkripsi penyimpanan','Lindungi data pada media'],['Transmisi','TLS','Lindungi kanal komunikasi'],['Sedang diproses','Kontrol akses','Batasi pihak dan proses yang dapat menggunakan data']], 'Setiap keadaan data memiliki kebutuhan pengamanan berbeda.'],
  71: ['flow','Memeriksa temuan keamanan',[['Temuan','Catat kondisi dan bukti'],['Konteks','Periksa aset serta dampak'],['Perbaikan','Tentukan kontrol dan pemilik'],['Validasi','Uji ulang dan dokumentasikan hasil']], 'Status ditutup memerlukan bukti bahwa kondisi telah ditangani.'],
  72: ['grid','Risiko sebelum dan sesudah kontrol',[['Awal','3 × 2 = 6','Kemungkinan 3; dampak 2'],['Kontrol','Akses dibatasi','Tinjau kebutuhan dan gunakan agregat'],['Residual','1 × 2 = 2','Asumsi kemungkinan turun']], 'Validasi asumsi residual dengan uji akses dan tinjauan bukti.'],
  74: ['flow','Menangani risiko informasi',[['Lingkup','Tetapkan kriteria risiko'],['Penilaian','Identifikasi, analisis dan evaluasi'],['Penanganan','Pilih tindakan dan kontrol'],['Tinjauan','Catat risiko sisa dan pantau']], 'ISO/IEC 27005 membantu mengarahkan proses manajemen risiko informasi.'],
  75: ['flow','Dari rekaman ke peringatan',[['Sumber log','Simpan waktu dan sumber'],['Normalisasi','Samakan format dan zona waktu'],['Korelasi','Hubungkan peristiwa yang relevan'],['Triage','Periksa konteks dan prioritas']], 'SIEM membantu analisis. Peringatan perlu divalidasi sebelum menyimpulkan insiden.'],
  76: ['grid','Indikasi dan dampak malware',[['Indikasi','Perubahan berkas','Aktivitas di luar kebiasaan'],['Dampak','Layanan terganggu','Pekerjaan gagal atau data tidak tersedia'],['Tindak lanjut','Respons terkoordinasi','Jaga bukti dan batasi dampak']], 'Gejala belum membuktikan pelaku atau pengungkapan data.'],
  77: ['flow','Penanganan bukti digital',[['Identifikasi','Tentukan sumber dan relevansi'],['Preservasi','Lindungi asli dan buat salinan sesuai prosedur'],['Pemeriksaan','Analisis salinan serta catat metode'],['Pelaporan','Jelaskan temuan dan rantai penguasaan']], 'Catat setiap perpindahan bukti, waktu, pemegang dan pemeriksaan integritas.'],
  78: ['flow','Dari containment menuju recovery',[['Containment','Batasi penyebaran dan dampak'],['Eradication','Tangani penyebab yang teridentifikasi'],['Recovery','Pulihkan layanan dan uji kontrol'],['Monitoring','Periksa tanda kejadian ulang']], 'Jaga bukti dan laksanakan tindakan berdasarkan kewenangan serta risiko.'],
  79: ['flow','Backup yang dapat digunakan',[['Salin','Simpan versi data yang diperlukan'],['Pisahkan','Lindungi salinan dari kegagalan yang sama'],['Restore','Pulihkan dalam lingkungan uji'],['Verifikasi','Periksa kelengkapan, integritas dan fungsi']], 'Keberhasilan pencadangan perlu dibuktikan dengan pengujian pemulihan.'],
  81: ['grid','Keamanan fisik dan informasi',[['Dokumen','Klasifikasi','Batasi penanganan sesuai sensitivitas'],['Fasilitas','Akses fisik','Periksa siapa dapat masuk'],['Personel','Hak minimum','Tinjau dan cabut izin saat berubah']], 'Gabungkan pengamanan personel, media, fasilitas dan proses kerja.'],
  82: ['flow','Fungsi NIST CSF 2.0',[['Govern','Arah dan tanggung jawab'],['Identify dan Protect','Pahami risiko serta lindungi aset'],['Detect dan Respond','Kenali dan tangani kejadian'],['Recover','Pulihkan layanan']], 'Fungsi saling mendukung dan tidak harus dijalankan sebagai urutan waktu yang kaku.'],
  83: ['flow','Menelaah perlindungan IIV',[['Layanan','Identifikasi fungsi yang penting'],['Ketentuan','Periksa naskah dan penetapan resmi'],['Ketergantungan','Petakan aset, penyedia dan dampak'],['Kesiapan','Dokumentasikan mitigasi dan pemulihan']], 'Ruang lingkup dan kewajiban diperiksa berdasarkan sumber hukum yang berlaku.'],
  84: ['flow','Evaluasi lintas bidang',[['Kerjakan','Jawab tanpa bantuan'],['Nilai','Periksa hasil dan alasan'],['Kelompokkan','Catat kelemahan per bidang'],['Ulangi','Gunakan kasus baru setelah belajar']], 'Pilih materi perbaikan berdasarkan kesalahan yang sebenarnya.'],
  85: ['grid','BCP dan DRP',[['BCP','Kelangsungan bisnis','Orang, proses dan layanan alternatif'],['DRP','Pemulihan TI','Sistem, data dan infrastruktur'],['Uji','Skenario gangguan','Pastikan target pemulihan dan jalur alternatif']], 'DRP mendukung kesinambungan operasional yang lebih luas.'],
  86: ['flow','Linimasa insiden sintetis',[['08.11','Banyak perubahan berkas PC7'],['08.13','Pesan tuntutan dan pekerjaan gagal'],['08.15','PC8 sehat; FS1 belum diketahui']], 'Buktikan ruang lingkup sebelum menyatakan perangkat lain aman atau data bocor.'],
  87: ['grid','Pelaporan pemulihan',[['RTO','50 dari 60 menit','Target waktu terpenuhi'],['RPO','20 dari 10 menit','Celah data melewati target'],['Operasional','12 formulir manual','Rekonsiliasi untuk mencegah kehilangan atau duplikasi']], 'Laporkan kondisi dan tindakan lanjutan kepada pemilik layanan.'],
  88: ['flow','Simulasi latihan mandiri',[['Pilih paket','Tetapkan jumlah soal'],['Kerjakan','Jawab sesuai kondisi latihan'],['Kirim','Lihat nilai dan pembahasan'],['Review','Identifikasi konsep yang perlu diperkuat']], 'Parameter latihan pribadi ini mengikuti stok soal yang tersedia.'],
  89: ['flow','Rencana perbaikan tiga topik',[['Ukur','Lihat akurasi terakhir dan jumlah soal'],['Pilih','Prioritaskan kesalahan berulang'],['Pelajari','Tinjau konsep dan contoh yang relevan'],['Buktikan','Kerjakan soal baru']], 'Jangan menganggap satu hasil kecil cukup untuk menilai seluruh bidang.'],
  90: ['flow','Penutup program belajar',[['Evaluasi','Bandingkan kemampuan awal dan akhir'],['Tinjau','Periksa catatan dan kesalahan berulang'],['Prioritas','Tentukan topik yang masih membutuhkan latihan'],['Lanjutkan','Gunakan rencana ulasan pribadi']], 'Gunakan hasil sebagai indikator kesiapan pribadi.']
}
function topicInfographic(day) {
  if (focusedVisuals[day]) return focusedVisuals[day]()
  const definition = topicVisuals[day]
  if (!definition) return ''
  const [kind, title, rows, note] = definition
  return kind === 'flow' ? flowVisual(title, rows, note) : visualGrid(title, rows, note)
}

function depthReading(l) {
  return l.depth.map((block, i) => {
    const { kind, title, fields } = block
    let content
    if (kind === 'text') {
      content = (title ? '<h2>' + esc(title) + '</h2>' : '') + lessonText(block.body)
    } else if (kind === 'table') {
      const cells = row => row.map(v => '<td>' + esc(v) + '</td>').join('')
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="depth-table"><table><thead><tr>' +
        block.headers.map(v => '<th scope="col">' + esc(v) + '</th>').join('') + '</tr></thead><tbody>' +
        block.rows.map(row => '<tr>' + cells(row) + '</tr>').join('') + '</tbody></table></div></figure>'
    } else if (kind === '%') {
      content = flowVisual(title, fields[0].split(';').map(step => step.split('~')), fields[1])
    } else if (kind === '!') {
      content = '<figure class="formula-card"><figcaption>' + esc(title) + '</figcaption><div class="math-expression">' + esc(fields[0]) + '</div><p>' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'B') {
      const bits = fields[0].split('')
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="weight-strip">' +
        bits.map((bit, index) => {
          const power = bits.length - index - 1, weight = 2 ** power
          return '<div class="weight-cell ' + (bit === '1' ? 'active' : '') + '"><small>2<sup>' + power + '</sup> = ' + weight + '</small><strong>' + bit + '</strong><span>' + (Number(bit) * weight) + '</span></div>'
        }).join('') + '</div><div class="visual-note">' + esc(fields[2]) + '</div></figure>'
    } else if (kind === 'G') {
      const size = Number(fields[1]), bits = fields[0].padStart(Math.ceil(fields[0].length / size) * size, '0')
      const groups = Array.from({length: bits.length / size}, (_, j) => bits.slice(j * size, (j + 1) * size))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="group-strip">' +
        groups.map(group => '<div><div class="group-bits">' + group.split('').map(bit => '<b>' + bit + '</b>').join('') + '</div><span aria-hidden="true">↓</span><strong>' + parseInt(group, 2).toString(size === 3 ? 8 : 16).toUpperCase() + '</strong></div>').join('') +
        '</div><div class="math-expression">' + esc(fields[2]) + '</div><p class="visual-note">' + esc(fields[3]) + '</p></figure>'
    } else if (kind === 'K') {
      const units = fields[0].split(';').map(row => row.split('~'))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="encapsulation-stack">' +
        units.map(([layer], i) => '<div><span>' + esc(layer) + '</span><div class="encapsulation-parts">' +
          units.slice(0,i+1).reverse().map(([name, description], j) => '<b class="encap-' + (i-j) + '">' + esc(i-j === 3 ? 'MAC' : description) + '</b>').join('') +
          (i === 3 ? '<b class="encap-3">FCS</b>' : '') + '</div></div>').join('') + '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'O') {
      const rows = fields[0].split(';').map(row => row.split('~'))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="osi-stack">' +
        rows.map(([number, name, pdu, examples, purpose]) => '<div class="osi-layer"><b>' + esc(number) + '</b><div><strong>' + esc(name) + '</strong><span>' + esc(purpose) + '</span><small>' + esc(examples) + '</small></div><em>' + esc(pdu) + '</em></div>').join('') +
        '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'E') {
      const steps = fields[0].split(';').map(row => row.split('~'))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="packet-flow">' +
        steps.map(([name, detail], index) => '<div><span class="packet-step">' + (index + 1) + '</span><div><strong>' + esc(name) + '</strong><p>' + esc(detail) + '</p></div></div>').join('') +
        '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'P') {
      const octets = fields.slice(0, 4), prefix = Number(fields[4])
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="ip-octets">' +
        octets.map((octet, j) => '<div><strong>' + esc(octet) + '</strong><div class="ip-bit-row">' + Number(octet).toString(2).padStart(8, '0').split('').map((bit, i) => '<b class="' + (j * 8 + i < prefix ? 'prefix-bit' : 'suffix-bit') + '">' + bit + '</b>').join('') + '</div></div>').join('') +
        '</div><div class="ip-legend"><span>Prefix jaringan</span><span>Bagian host</span></div><p class="visual-note">' + esc(fields[5]) + '</p></figure>'
    } else if (kind === 'A') {
      const rows = [['IP', fields[0]], ['AND mask', fields[1]], ['Network', fields[2]]]
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="ip-and-grid">' +
        rows.map(([label, bits]) => '<div><span>' + label + '</span>' + bits.split('').map((bit, i) => '<b class="' + (fields[1][i] === '1' ? 'prefix-bit' : 'suffix-bit') + '">' + bit + '</b>').join('') + '</div>').join('') +
        '</div><div class="math-expression">Hasil: ' + esc(fields[3]) + '</div><p class="visual-note">' + esc(fields[4]) + '</p></figure>'
    } else if (kind === 'R') {
      const segments = fields[0].split(';').map(step => step.split('~'))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="subnet-map">' +
        segments.map(([name, size], index) => '<div class="subnet-segment subnet-color-' + index % 4 + '" style="flex:' + Number(size) + '" title="' + esc(name) + ' · ' + esc(size) + ' alamat"><span>' + esc(name) + '</span></div>').join('') +
        '</div><div class="subnet-key">' + segments.map(([name, size, range], i) => '<div><i class="subnet-color-' + i % 4 + '"></i><span>' + esc(name) + ' · ' + esc(range) + '</span><b>' + esc(size) + ' alamat</b></div>').join('') +
        '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'Q') {
      const events = fields[0].split(';').map(row => row.split('~'))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="sequence-diagram"><div class="sequence-head"><strong>Client</strong><strong>' + (title.includes('WPA2') ? 'Access point' : 'Server') + '</strong></div>' +
        events.map(([sender, message]) => '<div class="sequence-event ' + (sender === 'Client' ? 'to-server' : 'to-client') + '"><span>' + esc(message) + '</span><div aria-hidden="true"></div></div>').join('') +
        '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'N') {
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="topology-grid">' + fields[0].split(';').map(row => {
        const [name, description] = row.split('~')
        return '<div class="topology-card"><strong>' + esc(name) + '</strong>' + topologyDrawing(name) + '<span>' + esc(description) + '</span></div>'
      }).join('') + '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'T') {
      const segments = fields[0].split(';').map(step => step.split('~'))
      let time = 0
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="cpu-timeline">' +
        segments.map(([process, duration]) => {
          const start = time
          time += Number(duration)
          return '<div class="cpu-segment process-' + esc(process) + '" style="flex:' + Number(duration) + '"><strong>' + esc(process) + '</strong><span>' + start + '–' + time + '</span></div>'
        }).join('') + '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    } else if (kind === 'M') {
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="address-mapping"><small>Alamat virtual</small><div class="address-pair"><strong>' + esc(fields[0]) + '</strong><span>' + esc(fields[1]) + '</span></div><div class="address-arrow">↓ MMU / Page table</div><small>Alamat fisik</small><div class="address-pair"><strong>' + esc(fields[2]) + '</strong><span>' + esc(fields[3]) + '</span></div></div><p class="visual-note">' + esc(fields[4]) + '</p></figure>'
    } else if (kind === 'S') {
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="signal-diagram" role="img" aria-label="Sinyal logika rendah pada bit 0, tinggi pada bit 1, tinggi pada bit 1, kemudian rendah pada bit 0"><div class="signal-labels"><span>HIGH</span><span>LOW</span></div><div class="signal-wave"><div class="low"><i></i><b>0</b></div><div class="high rise"><i></i><b>1</b></div><div class="high"><i></i><b>1</b></div><div class="low fall"><i></i><b>0</b></div></div></div><p class="visual-note">Empat interval waktu membawa pola 0110. Level tinggi dan rendah dibaca sesuai batas tegangan teknologi rangkaian. Diagram ideal ini menyederhanakan transisi fisik.</p></figure>'
    } else if (kind === 'H') {
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="nibble-grid">' +
        Array.from({length: 16}, (_, n) => '<div><strong>' + n.toString(16).toUpperCase() + '</strong><span>' + n.toString(2).padStart(4, '0') + '</span></div>').join('') + '</div></figure>'
    } else if (kind === '~') {
      const bars = fields[0].split(';').map(bar => bar.split('~'))
      const max = Math.max(...bars.map(bar => Number(bar[2])))
      content = '<figure class="infographic"><figcaption>' + esc(title) + '</figcaption><div class="depth-bars">' +
        bars.map(([name, label, value]) => '<div><span>' + esc(name) + '</span><div class="bar-track"><i style="width:' + Number(value) / max * 100 + '%"></i></div><b>' + esc(label) + '</b></div>').join('') + '</div><p class="visual-note">' + esc(fields[1]) + '</p></figure>'
    }
    return '<section class="chapter-reading depth-reading" data-section="depth-' + i + '">' + content + '</section>'
  }).join('') + depthPractice(l)
}

function depthPractice(l) {
  const example = l.blocks.find(b => b.kind === 'case')
  if (!example) return ''
  return '<section class="chapter-reading depth-reading" data-section="depth-practice"><h2>Latihan penerapan</h2>' +
    lessonText(example.body) + '<details><summary>Lihat penyelesaian</summary>' + lessonText(example.solution) +
    '</details>' + transfer(example) + knowledgeChecks(example) + '</section>'
}
function topologyDrawing(name) {
  const layouts = {
    Star: { nodes: [[50,50],[15,15],[85,15],[15,85],[85,85]], edges: [[0,1],[0,2],[0,3],[0,4]] },
    Bus: { nodes: [[15,20],[38,20],[62,80],[85,80]], edges: [], bus: true },
    Ring: { nodes: [[50,10],[90,50],[50,90],[10,50]], edges: [[0,1],[1,2],[2,3],[3,0]] },
    Mesh: { nodes: [[15,15],[85,15],[15,85],[85,85]], edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]] }
  }
  const layout = layouts[name]
  if (!layout) return ''
  const drawing = layout.edges.map(([a, b]) => {
    const [x, y] = layout.nodes[a], [endX, endY] = layout.nodes[b]
    const distance = Math.hypot(endX-x, endY-y), angle = Math.atan2(endY-y, endX-x) * 180 / Math.PI
    return '<i style="left:' + x + '%;top:' + y + '%;width:' + distance + '%;transform:rotate(' + angle + 'deg)"></i>'
  }).join('')
  const bus = layout.bus ? '<i style="left:10%;top:50%;width:80%"></i>' + layout.nodes.map(([x,y]) => '<i style="left:' + x + '%;top:' + y + '%;width:30%;transform:rotate(' + (y < 50 ? 90 : -90) + 'deg)"></i>').join('') : ''
  return '<div class="topology-drawing" aria-hidden="true">' + drawing + bus + layout.nodes.map(([x,y], i) => '<b class="' + (name === 'Star' && i === 0 ? 'switch-node' : '') + '" style="left:' + x + '%;top:' + y + '%"></b>').join('') + '</div>'
}