const labs = {
  28: [
    'GW1 · 01.03 UTC · sesi A7 ditolak\nAPP1 · 08.05 WIB · tiket T6 sesi A7 gagal\nCM1 · 07.58 WIB · perubahan aturan disetujui',
    'GW1 menolak A7 pada 08.03 WIB. APP1 mencatat keluhan dua menit kemudian. CM1 hanya menunjukkan persetujuan, pelaksanaan belum terbukti. Satu sesi diketahui gagal. Simpan ketiga rekaman asli, catat penguasaan dan cocokkan versi konfigurasi. Koordinasikan uji sesi sah serta uji penolakan sebelum menyatakan akses pulih.',
  ],
  72: [
    'INV · file W3 berisi kontak 40 warga, kebutuhan hanya total per wilayah\nACL · 09.00 WIB grup seluruh staf mendapat baca\nAUD · 09.15 WIB satu akses akun petugas resmi. Log baru tersedia sejak 09.10. Kemungkinan 3, dampak 2.',
    'ACL menunjukkan paparan W3 sejak 09.00. AUD belum mencakup sepuluh menit pertama. Belum ada bukti pengungkapan kepada pihak luar. Skor awal 6. Lindungi ekspor bukti, catat pemegang dan batasi akses W3 bersama pemilik. Ganti dengan agregat, uji izin dan nilai kembali kemungkinan. Jika turun ke 1 dan dampak tetap 2, skor residual 2.',
  ],
  86: [
    'INV · PC7 loket cetak, PC8 loket cadangan, FS1 penyimpanan bersama\nEDR7 · 08.11 WIB banyak perubahan berkas pada PC7\nT12 · 08.13 WIB pesan tuntutan, 7 pekerjaan gagal\nMON · 08.15 WIB PC8 sehat, FS1 belum diperiksa',
    'EDR7 dan T12 mendukung dugaan ransomware pada PC7, tujuh pekerjaan terhambat. MON belum menjelaskan kondisi FS1 atau pengungkapan data. Aktifkan tim respons, jaga log asli dengan digest dan serah terima, koordinasikan isolasi PC7 dan pemeriksaan FS1. Alihkan kerja hanya setelah jalur cadangan aman. Pulihkan dari sumber bersih, uji cetak dan pantau kejadian ulang.',
  ],
  87: [
    'OPS · 10.00 WIB layanan izin terhenti, 12 formulir manual\nBKP · titik pulih teruji 09.40 WIB\nUAT · 10.50 WIB transaksi pertama berhasil. Target RTO 60 menit, RPO 10 menit.',
    'OPS dan UAT menunjukkan gangguan 50 menit, memenuhi RTO. BKP menunjukkan celah 20 menit, melebihi RPO sepuluh menit. Simpan bukti uji serta daftar formulir dengan akses terbatas dan catatan serah terima. Tahan duplikasi, cocokkan 12 formulir dengan sistem dan telusuri celah data. Minta pemilik menyetujui peralihan setelah uji dan tinjau interval salinan.',
  ],
}
const rubric = [
  ['Identifikasi', 20, 'aset dan kejadian serta batas kepastian'],
  ['Bukti', 20, 'waktu dan sumber, hubungan dengan kesimpulan serta penjagaan bukti'],
  ['Prioritas', 20, 'dampak dan tindakan awal beserta alasan'],
  ['Pemulihan', 15, 'tindakan pemulihan serta kriteria uji'],
  ['Rekomendasi', 15, 'perbaikan dan penanggung jawab'],
  ['Laporan', 10, 'ringkasan, keputusan dan waktu pembaruan'],
]
function studio(l) {
  const lab = labs[l.day],
    r = rec('report', l.id)
  let html = ''
  if (lab) {
    const total = rubric.reduce((sum, _, i) => sum + Number(r.points?.[i] || 0), 0)
    html +=
      '<section class="learning-block" data-section="report"><h3>Praktik · Dinas Lazuardi</h3><p>Bukti sintetis\n' +
      esc(lab[0]) +
      '</p><p>Susun kronologi dan dampak. Bedakan fakta dari dugaan, jaga bukti asli dan catat serah terima. Urutkan respons, pengujian pemulihan serta rekomendasi. Sebutkan pemilik keputusan dan waktu pembaruan berikutnya.</p><textarea id="report" class="exercise-input" aria-label="Laporan praktik" placeholder="Draf tersimpan otomatis">' +
      esc(r.text) +
      '</textarea><button class="btn" id="report-send">' +
      (r.sent ? 'Perbarui laporan' : 'Kirim untuk penilaian mandiri') +
      '</button>'
    if (r.sent)
      html +=
        '<h3>Contoh laporan</h3><p>' +
        esc(lab[1]) +
        ' Koordinator layanan meninjau hasil dan melaporkan perkembangan dalam 30 menit.</p><h3>Rubrik mandiri · <output id="points">' +
        total +
        '</output>/100</h3><p>Nilai 0 bila tidak dibahas, setengah bila baru sebagian unsur disebut, penuh bila semua unsur dijelaskan dengan bukti kasus.</p>' +
        rubric
          .map(
            ([name, max, desc], i) =>
              '<label class="read-mark">' +
              name +
              ' · ' +
              desc +
              '<select data-points="' +
              i +
              '">' +
              [0, max / 2, max]
                .map((v) => '<option ' + (r.points?.[i] === v ? 'selected' : '') + '>' + v + '</option>')
                .join('') +
              '</select></label>',
          )
          .join('')
    html += '</section>'
  }
  if ([89, 90].includes(l.day)) {
    const ranked = state.data.lessons
      .map((x) => [x, rec('attempt', 'v3-' + x.id)])
      .filter(([, a]) => a.submitted)
      .sort((a, b) => a[1].score - b[1].score)
    html +=
      '<section class="learning-block"><h3>Ringkasan pribadi</h3><p>' +
      complete() +
      ' bab selesai dibaca · ' +
      ranked.length +
      ' latihan terkirim pada versi ini.</p><p>Prioritas perbaikan berdasarkan akurasi terakhir</p>' +
      (ranked
        .slice(0, 3)
        .map(([x, a]) => '<p><a href="#lesson/' + x.day + '">' + esc(x.title) + '</a> · ' + a.score + '%</p>')
        .join('') || 'Belum ada hasil terkirim.') +
      '<p>Tulis penyebab kesalahan, cara memeriksa jawaban dan target uji berikutnya di kolom refleksi.</p></section>'
  }
  if (l.day === 88)
    html +=
      '<label class="read-mark">Jumlah soal tryout<select id="limit" ' +
      (rec('attempt', 'v3-' + l.id).submitted ? 'disabled' : '') +
      '>' +
      [5, 14, 23]
        .map((n) => '<option ' + (n === limitFor(l) ? 'selected' : '') + '>' + n + '</option>')
        .join('') +
      '</select></label>'
  return html
}
function limitFor(l) {
  return l.day === 88 ? rec('settings', 'tryout').size || 23 : l.count
}
function itemsFor(l) {
  return state.data.questions.filter((q) => q.day === l.day).slice(0, limitFor(l))
}
function setupStudio(l) {
  const report = $('#report')
  if (report) {
    const save = (changes) => put('report', l.id, { ...rec('report', l.id), ...changes })
    report.oninput = () => save({ text: report.value })
    $('#report-send').onclick = () => {
      if (!report.value.trim()) return toast('Tulis laporan dahulu')
      save({ sent: true, text: report.value })
      remember(l, 'report')
      render()
    }
    view.querySelectorAll('[data-points]').forEach(
      (select) =>
        (select.onchange = () => {
          const points = [...view.querySelectorAll('[data-points]')].map((x) => Number(x.value))
          save({ points })
          $('#points').textContent = points.reduce((a, b) => a + b, 0)
        }),
    )
  }
  if ($('#limit')) $('#limit').onchange = (e) => put('settings', 'tryout', { size: Number(e.target.value) })
}

function connection(b) {
  return (
    '<section class="learning-block">' +
    (b.context ? '<h3>Hubungkan dengan kasus lain</h3><p>' + esc(b.context) + '</p>' : '') +
    '<details class="related"><summary>' +
    esc(b.title) +
    '</summary><p class="micro">' +
    esc(b.topic) +
    '</p><p>' +
    esc(b.body) +
    '</p></details></section>'
  )
}

function renderTutorial(b) {
  const panels = b.tables
    .map(
      ({ title, rows, body }, i) =>
        '<h3 data-section="table-' +
        i +
        '">' +
        esc(title) +
        '</h3><table class="compare" aria-label="' +
        esc(title) +
        '"><thead><tr><th>Istilah</th><th>Makna</th><th>Dalam praktik</th></tr></thead><tbody>' +
        rows
          .map(
            ([name, meaning, example]) =>
              '<tr><th scope="row">' +
              esc(name) +
              '</th><td>' +
              esc(meaning) +
              '</td><td>' +
              esc(example) +
              '</td></tr>',
          )
          .join('') +
        '</tbody></table>' +
        (body ? '<p>' + esc(body) + '</p>' : ''),
    )
    .join('')
  return (
    '<section class="learning-block tutor"><span class="micro">Simulasi fiktif · Kejaksaan</span><h3>' +
    esc(b.title) +
    '</h3><p>' +
    esc(b.body) +
    '</p><p>' +
    esc(b.concept) +
    '</p>' +
    panels +
    '<p class="block-example">' +
    esc(b.analogy) +
    '</p></section>'
  )
}
function transfer(b) {
  return b.transfer
    ? '<section class="learning-block"><h3>Terapkan pada perkara lain</h3><p>' +
        esc(b.transfer.prompt) +
        '</p><details><summary>Buka pembahasan kasus</summary><p>' +
        esc(b.transfer.solution) +
        '</p></details></section>'
    : ''
}

function knowledgeChecks(b) {
  if (!b.checks?.length) return ''
  const draft = rec('check', 'D04')
  return (
    '<section class="learning-block"><h3>Uji singkat · risiko dan kontrol</h3><p>Pilih satu jawaban untuk melihat alasannya. Latihan ini tidak masuk nilai utama.</p>' +
    b.checks
      .map(
        (q, i) =>
          '<section data-section="risk-' +
          i +
          '"><h4>' +
          esc(q.prompt) +
          '</h4>' +
          q.options
            .map(
              ([name], j) =>
                '<button class="answer mini-check" data-case="' +
                i +
                '" data-index="' +
                j +
                '" aria-pressed="' +
                (draft[i] === j) +
                '">' +
                'ABCDE'[j] +
                '. ' +
                esc(name) +
                '</button>',
            )
            .join('') +
          '<p id="why-' +
          i +
          '" aria-live="polite">' +
          esc(checkReason(q, draft[i])) +
          '</p></section>',
      )
      .join('') +
    '</section>'
  )
}
function checkReason(q, j) {
  if (!q.options[j]) return ''
  return (
    (j === q.key
      ? 'Tepat. '
      : 'Pilihanmu berarti “' +
        q.options[j][1] +
        '”. Jawaban yang sesuai adalah ' +
        q.options[q.key][0] +
        '. ') + q.solution
  )
}
function bindChecks(l) {
  const checks = l.blocks.find((x) => x.kind === 'case').checks
  view.querySelectorAll('[data-case]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const i = Number(btn.dataset.case),
          j = Number(btn.dataset.index)
        put('check', l.id, { ...rec('check', l.id), [i]: j })
        view
          .querySelectorAll('[data-case="' + i + '"]')
          .forEach((el) => el.setAttribute('aria-pressed', String(el === btn)))
        $('#why-' + i).textContent = checkReason(checks[i], j)
        remember(l, 'risk-' + i)
      }),
  )
}
