const $ = (s) => document.querySelector(s),
  view = $('#view'),
  state = {
    data: null,
    records: new Map(),
    cursor: 0,
    filter: 'ALL',
    roadmapModule: 'M01',
    timer: 0,
    source: 'local',
    inflight: new Set(),
  }
const order = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'MIX']
const esc = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const mod = (id) => state.data.modules[id]?.name || id
const rec = (k, id) => state.records.get(k + ':' + id)?.body || {}
const day = (n) => 'D' + String(n).padStart(2, '0')
function toast(s) {
  const t = $('#toast')
  t.textContent = s
  t.classList.add('show')
  clearTimeout(state.timer)
  state.timer = setTimeout(() => t.classList.remove('show'), 2200)
}
function setSync(a, b) {
  $('#sync-title').textContent = a
  $('#sync-subtitle').textContent = b
}
function complete() {
  return state.data.lessons.filter((x) => rec('progress', x.id).completedAt).length
}
function todayIndex() {
  const d = rec('settings', 'main').startDate
  if (!d) return 1
  const a = new Date(d + 'T12:00:00'),
    b = new Date()
  b.setHours(12, 0, 0, 0)
  return Math.max(1, Math.min(90, Math.floor((b - a) / 864e5) + 1))
}
function next() {
  const last = rec('bookmark', 'last').day
  if (last && state.data.lessons[last - 1]?.available) return state.data.lessons[last - 1]
  return (
    state.data.lessons.find((x) => x.day >= todayIndex() && !rec('progress', x.id).completedAt) ||
    state.data.lessons.find((x) => !rec('progress', x.id).completedAt) ||
    state.data.lessons[0]
  )
}
function put(k, id, body) {
  const item = {
    kind: k,
    id,
    body,
    rev: (state.records.get(k + ':' + id)?.rev || 0) + 1,
    updated_at: new Date().toISOString(),
  }
  state.records.set(k + ':' + id, item)
  localStorage.setItem('sl:item:' + k + ':' + id, JSON.stringify(item))
  if (!['note', 'reading', 'bookmark', 'report', 'attempt', 'history', 'check'].includes(k)) render()
  flush(item)
}
async function flush(item) {
  const key = item.kind + ':' + item.id
  if (state.inflight.has(key)) return
  state.inflight.add(key)
  try {
    while (true) {
      const raw = localStorage.getItem('sl:item:' + key)
      if (!raw) break
      const q = JSON.parse(raw),
        r = await fetch('/api/records/' + encodeURIComponent(q.kind) + '/' + encodeURIComponent(q.id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(q.body),
        })
      if (!r.ok) throw Error()
      const x = await r.json()
      const latest = JSON.parse(localStorage.getItem('sl:item:' + key) || 'null')
      if (latest && latest.rev === q.rev) {
        localStorage.removeItem('sl:item:' + key)
        state.records.delete(key)
        merge(x.change)
      } else if (latest && latest.rev > q.rev) continue
      else break
    }
    status()
  } catch {
    setSync('Menunggu koneksi', 'Perubahan tersimpan di perangkat')
  } finally {
    state.inflight.delete(key)
  }
}
function merge(x) {
  const key = x.kind + ':' + x.id,
    old = state.records.get(key),
    pending = localStorage.getItem('sl:item:' + key)
  if (pending) return false
  if (old && old.rev >= x.rev && !pending) return false
  const it = { kind: x.kind, id: x.id, rev: x.rev, body: x.body, updated_at: x.updated_at }
  state.records.set(key, it)
  localStorage.setItem('sl:server:' + key, JSON.stringify(it))
  return true
}
async function pull() {
  const r = await fetch('/api/state?after=' + state.cursor)
  if (!r.ok) throw Error()
  const d = await r.json()
  let changed = false
  for (const x of d.changes) changed = merge(x) || changed
  state.cursor = Math.max(state.cursor, d.cursor)
  localStorage.setItem('sl:cursor', String(state.cursor))
  state.source = 'online'
  status()
  if (changed && !location.hash.startsWith('#lesson/') && document.activeElement?.id !== 'note') render()
  if (d.hasMore) await pull()
}
async function sync() {
  setSync('Menyinkronkan', 'Memeriksa server lokal')
  await pull()
  for (const key of Object.keys(localStorage).filter((k) => k.startsWith('sl:item:'))) {
    try {
      await flush(JSON.parse(localStorage.getItem(key)))
    } catch {}
  }
  status()
}
function status() {
  setSync(
    'Tersinkron',
    state.source === 'online' ? 'Server lokal aktif · sinkronisasi langsung' : 'Server lokal tersambung',
  )
}
function connect() {
  const s = new EventSource('/api/events')
  s.onopen = () => {
    state.source = 'online'
    status()
  }
  s.addEventListener('change', () => pull().catch(() => {}))
  s.onerror = () => setSync('Menyambungkan', 'Mencoba kembali otomatis')
  window.addEventListener('storage', (e) => {
    if (e.key === 'sl:cursor') sync().catch(() => {})
    if (e.newValue && e.key?.startsWith('sl:item:')) {
      try {
        flush(JSON.parse(e.newValue))
      } catch {}
    }
  })
}
function home() {
  const n = next(),
    pct = Math.round((complete() / 90) * 100),
    date = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(
      new Date(),
    ),
    ids = order.filter((i) => state.data.lessons.some((l) => l.moduleId === i))
  $('#today').textContent = date
  return (
    '<section class="hero"><div><div class="eyebrow">Ruang kendali belajar</div><h1>Selamat datang kembali.</h1><p>Bangun kemampuan sedikit demi sedikit, dari bacaan sampai latihan.</p></div><div class="date-chip">BELAJAR MANDIRI</div></section><div class="grid stats"><div class="stat"><div class="stat-label">Progres baca</div><div class="stat-value stat-accent">' +
    pct +
    '<em>% selesai</em></div></div><div class="stat"><div class="stat-label">Bab dibaca</div><div class="stat-value">' +
    complete() +
    '<em>/ 90 bab</em></div></div><div class="stat"><div class="stat-label">Bidang aktif</div><div class="stat-value">' +
    new Set(state.data.lessons.filter((l) => rec('progress', l.id).completedAt).map((l) => l.moduleId)).size +
    '<em>modul</em></div></div><div class="stat"><div class="stat-label">Soal tersedia</div><div class="stat-value">' +
    state.data.lessons.reduce((a, l) => a + (l.count || 0), 0) +
    '<em>soal</em></div></div></div><div class="grid dashboard-grid"><section class="card"><div class="card-head"><h2>Perjalanan 90 bab</h2><a class="subtle" href="#roadmap">Lihat roadmap →</a></div><div class="progress-bar"><span style="width:' +
    pct +
    '%"></span></div><div class="progress-copy"><span>' +
    complete() +
    ' sesi selesai</span><span>Target 90 bab</span></div><div class="lesson-card"><div class="lesson-top"><span class="pill">' +
    esc(mod(n.moduleId)) +
    '</span><span class="pill gray">Bacaan terakhir</span></div><h3>' +
    esc(n.title) +
    '</h3><p>' +
    esc(n.task) +
    '</p><div class="lesson-foot"><span class="micro">' +
    readCount(n) +
    ' / ' +
    n.sections +
    ' bagian dibaca · ' +
    draftStatus(n) +
    '</span><button class="btn" data-open="' +
    n.day +
    '">Lanjutkan →</button></div></div><h2 class="section-title">Mulai dari fondasi</h2><div class="week-list">' +
    state.data.lessons
      .slice(0, 7)
      .map(
        (l) =>
          '<div class="week-item"><span class="week-num">' +
          String(l.day).padStart(2, '0') +
          '</span><div><b>' +
          esc(l.title) +
          '</b><small>' +
          esc(mod(l.moduleId)) +
          '</small></div><span class="status ' +
          (rec('progress', l.id).completedAt ? 'done' : '') +
          '">' +
          (rec('progress', l.id).completedAt ? '✓ Selesai' : l.day === n.day ? 'Berikutnya' : 'Terjadwal') +
          '</span></div>',
      )
      .join('') +
    '</div></section><aside class="card"><div class="card-head"><h2>Bidang belajar</h2><span class="subtle">SILABUS</span></div><div class="module-list">' +
    ids
      .map((id) => {
        const a = state.data.lessons.filter((l) => l.moduleId === id),
          d = a.filter((l) => rec('progress', l.id).completedAt).length
        return (
          '<div class="module-row"><div class="module-icon">' +
          id.slice(1) +
          '</div><div><div class="module-name">' +
          esc(mod(id)) +
          '</div><div class="module-meta">' +
          d +
          ' dari ' +
          a.length +
          ' sesi selesai</div></div><span class="module-count">' +
          a.length +
          ' sesi</span></div>'
        )
      })
      .join('') +
    '</div><div style="margin-top:18px;border-top:1px solid var(--line);padding-top:13px"><span class="subtle">FOKUS</span><p class="focus-copy">Selesaikan konsep inti dan satu latihan sebelum menandai sesi selesai.</p></div></aside></div>'
  )
}
function roadmap() {
  const ids = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09']
  const active = state.roadmapModule || 'M01'
  const lessons = state.data.lessons.filter((l) => l.moduleId === active)
  const activeCount = lessons.filter((l) => l.available).length
  return (
    '<section class="hero"><div><div class="eyebrow">Peta materi</div><h1>Roadmap pembelajaran.</h1><p>Pilih materi utama untuk melihat submateri dan fokus yang perlu dipelajari.</p></div></section><nav class="main-topic-list" aria-label="Materi utama">' +
    ids
      .map(
        (id) =>
          '<button class="main-topic ' +
          (active === id ? 'active' : '') +
          '" data-main-topic="' +
          id +
          '"><span>' +
          id +
          '</span><b>' +
          esc(mod(id)) +
          '</b><small>' +
          state.data.lessons.filter((l) => l.moduleId === id).length +
          ' submateri</small></button>',
      )
      .join('') +
    '</nav><section class="card topic-detail"><div class="topic-detail-head"><div><div class="eyebrow">MATERI UTAMA · ' +
    active +
    '</div><h2>' +
    esc(mod(active)) +
    '</h2><p>' +
    activeCount +
    ' dari ' +
    lessons.length +
    ' submateri sudah memiliki materi belajar dan soal.</p></div><div class="topic-progress"><b>' +
    lessons.filter((l) => rec('progress', l.id).completedAt).length +
    '</b><span>selesai</span></div></div><div class="subtopic-list">' +
    lessons
      .map(
        (l) =>
          '<article class="subtopic ' +
          (l.available ? 'ready' : 'locked') +
          '"><div class="subtopic-main"><h3>' +
          esc(l.title) +
          '</h3><p><b>Yang dipelajari</b> · ' +
          esc(l.task) +
          '</p><small>' +
          (!l.available
            ? 'Materi belum aktif'
            : readCount(l) +
              ' / ' +
              l.sections +
              ' bagian dibaca · ' +
              draftStatus(l) +
              (l.weeklyReview ? ' · sesi ulasan' : '')) +
          '</small></div>' +
          (l.available
            ? '<button class="btn ' +
              (rec('progress', l.id).completedAt ? 'secondary' : '') +
              '" data-open="' +
              l.day +
              '">' +
              (rec('progress', l.id).completedAt ? 'Buka materi' : 'Pelajari') +
              ' →</button>'
            : '<span class="status">Segera</span>') +
          '</article>',
      )
      .join('') +
    '</div></section><section class="card"><h2>Evaluasi lintas bidang</h2>' +
    state.data.lessons
      .filter((l) => l.moduleId === 'MIX')
      .map((l) => '<p><a href="#lesson/' + l.day + '">' + esc(l.title) + '</a></p>')
      .join('') +
    '</section>'
  )
}
function lesson(n) {
  const l = state.data.lessons.find((x) => x.day === n)
  if (l && l.moduleId !== 'MIX') state.roadmapModule = l.moduleId
  if (!l || !l.available)
    return '<div class="card empty">Materi ini belum tersedia. Materi akan ditambahkan bertahap.</div>'
  const p = rec('progress', l.id),
    note = rec('note', l.id),
    att = rec('attempt', 'v3-' + l.id),
    qs = itemsFor(l)
  return (
    '<section class="hero"><div><a class="subtle" href="#roadmap">← Kembali ke roadmap</a><div class="eyebrow" style="margin-top:13px">' +
    esc(mod(l.moduleId)) +
    ' </div><h1>' +
    esc(l.title) +
    '</h1><p>' +
    esc(l.task) +
    '</p></div><div class="date-chip">' +
    (p.completedAt ? 'SELESAI' : 'SESI BELAJAR') +
    '</div></section><div class="lesson-layout"><article class="card lesson-main">' +
    l.blocks
      .map(
        (b, i) =>
          '<div class="chapter-part" data-section="' +
          i +
          '">' +
          (b.kind === 'tutorial'
            ? renderTutorial(b)
            : b.kind === 'connection'
              ? connection(b)
              : b.kind === 'guide'
                ? guide(b)
                : b.kind === 'diagram'
                  ? board(b, n)
                  : b.kind === 'case'
                    ? '<section class="learning-block"><h3>' +
                      esc(b.title) +
                      '</h3><p>' +
                      esc(b.body) +
                      '</p><details><summary>Lihat penyelesaian</summary><p>' +
                      esc(b.solution) +
                      '</p></details></section>' +
                      transfer(b) +
                      knowledgeChecks(b)
                    : '<section class="learning-block"><h3>' +
                      esc(b.title) +
                      '</h3><p class="' +
                      (b.kind === 'example' ? 'block-example' : '') +
                      '">' +
                      esc(b.body) +
                      '</p></section>') +
          mark(l, i) +
          '</div>',
      )
      .join('') +
    extras(l) +
    studio(l) +
    (qs.length
      ? '<section class="learning-block"><h3>Latihan pemahaman</h3><p>' +
        (att.submitted
          ? 'Hasil · ' + att.correct + ' dari ' + att.total + ' benar (' + att.score + '%)'
          : 'Pilih jawaban lalu kirim untuk melihat skor dan pembahasan setiap opsi.') +
        '</p>' +
        qs
          .map(
            (q) =>
              '<div class="quiz-question" data-section="' +
              q.id +
              '"><h3>' +
              esc(q.prompt) +
              '</h3>' +
              (q.help
                ? '<details><summary>Bekal soal</summary>' +
                  guide({ title: 'Konsep terkait', cards: q.help }) +
                  '</details>'
                : '') +
              q.options
                .map(
                  (o) =>
                    '<label class="answer ' +
                    (att.submitted
                      ? o[0] === q.answer
                        ? 'correct'
                        : att.answers?.[q.id] === o[0]
                          ? 'wrong'
                          : ''
                      : '') +
                    '"><input type="radio" name="' +
                    q.id +
                    '" value="' +
                    o[0] +
                    '" ' +
                    (att.answers?.[q.id] === o[0] ? 'checked' : '') +
                    ' ' +
                    (att.submitted ? 'disabled' : '') +
                    '><span>' +
                    o[0].toUpperCase() +
                    '. ' +
                    esc(o[1]) +
                    '</span>' +
                    '</label>' +
                    (att.submitted
                      ? '<p class="explanation">' +
                        (o[0] === q.answer
                          ? 'Jawaban tepat. '
                          : att.answers?.[q.id] === o[0]
                            ? 'Pilihanmu kurang tepat. '
                            : '') +
                        esc(o[2]) +
                        '</p>'
                      : ''),
                )
                .join('') +
              '</div>',
          )
          .join('') +
        (att.submitted
          ? '<div class="metric-row"><span>Hasil latihan</span><b>' +
            att.score +
            '% · ' +
            att.correct +
            '/' +
            att.total +
            ' benar</b></div><button class="btn secondary" data-retry="' +
            n +
            '">Coba lagi</button>'
          : '<button class="btn" data-submit="' + n + '">Periksa jawaban</button>') +
        '</section>'
      : '') +
    '<section class="learning-block" data-section="notes"><h3>Catatan dan refleksi</h3><p>Catatan tersimpan otomatis.</p><textarea class="exercise-input" id="note" data-note="' +
    l.id +
    '" placeholder="Tulis catatan pribadi…">' +
    esc(note.text || '') +
    '</textarea></section><div class="lesson-foot"><span class="micro">' +
    (p.completedAt ? 'Seluruh bacaan sudah ditandai' : 'Status baca terpisah dari nilai') +
    '</span><button class="btn" data-complete="' +
    n +
    '">' +
    (p.completedAt ? 'Selesai ✓' : 'Selesai membaca') +
    '</button></div></article><aside class="card"><div class="card-head"><h2>Target sesi</h2></div><div class="metric-row"><span>Modul</span><b>' +
    esc(mod(l.moduleId)) +
    '</b></div><div class="metric-row"><span>Bagian dibaca</span><b id="read-count">' +
    readCount(l) +
    ' / ' +
    l.sections +
    '</b></div><div class="metric-row"><span>Materi</span><b>' +
    l.blocks.length +
    ' bagian</b></div><div class="metric-row"><span>Latihan</span><b>' +
    qs.length +
    ' soal</b></div><p class="subtle" style="line-height:1.6;margin-top:14px">Pahami konsep, kerjakan latihan, lalu tulis refleksi singkat.</p></aside></div>'
  )
}
function practice() {
  const active = state.data.lessons.filter((l) => l.available),
    total = active.reduce((a, l) => a + l.count, 0),
    uncovered = active.filter((l) => !l.count)
  return (
    '<section class="hero"><div><div class="eyebrow">Bank latihan pribadi</div><h1>Latihan pemahaman.</h1><p>Soal dibuat per sesi agar konsep, hitungan, dan penerapannya bisa dilatih bertahap.</p></div><div class="date-chip">' +
    total +
    ' SOAL AKTIF</div></section><section class="practice-summary"><div><b>' +
    active.length +
    '</b><span>bab aktif</span></div><div><b>' +
    total +
    '</b><span>soal dengan pembahasan</span></div><div><b>' +
    uncovered.length +
    '</b><span>sesi perlu soal tambahan</span></div></section><section class="card"><div class="card-head"><div><h2>Soal per sesi</h2><p class="card-description">Buka satu sesi untuk mengerjakan seluruh soalnya dan melihat alasan setiap opsi.</p></div><span class="pill">' +
    total +
    ' SOAL</span></div><div class="exercise-groups">' +
    active
      .map((l) => {
        const qs = { length: l.count },
          attempt = rec('attempt', 'v3-' + l.id),
          score = attempt.submitted ? attempt.score : null
        return (
          '<article class="exercise-row"><div class="exercise-day">' +
          String(l.day).padStart(2, '0') +
          '</div><div class="exercise-info"><b>' +
          esc(l.title) +
          '</b><small>' +
          esc(mod(l.moduleId)) +
          ' · ' +
          qs.length +
          ' soal' +
          (l.weeklyReview ? ' · ulasan' : '') +
          '</small></div><div class="exercise-result">' +
          (score !== null
            ? '<b>' + score + '%</b><small>' + attempt.correct + '/' + attempt.total + ' benar</small>'
            : attempt.answers && Object.keys(attempt.answers).length
              ? '<span>Draf · ' + Object.keys(attempt.answers).length + '</span>'
              : rec('attempt', 'v2-' + l.id).submitted
                ? '<span>Versi lama · ' + esc(rec('attempt', 'v2-' + l.id).score) + '%</span>'
                : '<span>Belum dicoba</span>') +
          '</div><button class="btn ' +
          (qs.length ? 'secondary' : 'ghost') +
          '" data-open="' +
          l.day +
          '" ' +
          (!qs.length ? 'disabled' : '') +
          '>' +
          (qs.length
            ? score !== null
              ? 'Tinjau'
              : Object.keys(attempt.answers || {}).length
                ? 'Lanjutkan'
                : 'Mulai'
            : 'Soal segera') +
          ' →</button></article>'
        )
      })
      .join('') +
    '</div></section><section class="card practice-next"><h2>Latihan praktik kerja</h2><p><a href="#lesson/28">Log</a> · <a href="#lesson/72">Risiko</a> · <a href="#lesson/86">Insiden</a> · <a href="#lesson/87">Pemulihan</a></p></section>'
  )
}
function progress() {
  const attempts = state.data.lessons
      .map((l) => ({
        body: [rec('attempt', 'v3-' + l.id), rec('attempt', 'v2-' + l.id)].find((a) => a.submitted),
      }))
      .filter((x) => x.body),
    correct = attempts.reduce((n, x) => n + (x.body.correct || 0), 0),
    count = attempts.reduce((n, x) => n + (x.body.total || 0), 0)
  return (
    '<section class="hero"><div><div class="eyebrow">Ringkasan belajar</div><h1>Progres dan penguasaan.</h1><p>Ringkasan berdasarkan sesi dan jawaban yang tersimpan di server lokal.</p></div></section><div class="grid stats"><div class="stat"><div class="stat-label">Bab selesai</div><div class="stat-value stat-accent">' +
      complete() +
      '<em>/ 90</em></div></div><div class="stat"><div class="stat-label">Materi tersedia</div><div class="stat-value">' +
      state.data.lessons.filter((x) => x.available).length +
      '<em>/ 90 bab</em></div></div><div class="stat"><div class="stat-label">Soal dijawab</div><div class="stat-value">' +
      count +
      '<em>total</em></div></div><div class="stat"><div class="stat-label">Akurasi latihan</div><div class="stat-value">' +
      (count ? Math.round((100 * correct) / count) : '—') +
      '<em>' +
      (count ? '%' : 'belum ada data') +
      '</em></div></div></div><section class="card"><div class="card-head"><h2>Progres baca per bidang</h2><span class="subtle">SESI SELESAI</span></div>' +
      order
        .filter((id) => state.data.lessons.some((l) => l.moduleId === id))
        .map((id) => {
          const ls = state.data.lessons.filter((l) => l.moduleId === id),
            d = ls.filter((l) => rec('progress', l.id).completedAt).length,
            p = Math.round((d / ls.length) * 100)
          return (
            '<div style="margin:16px 0"><div class="progress-copy" style="margin:0 0 7px"><span>' +
            esc(mod(id)) +
            ' · ' +
            d +
            '/' +
            ls.length +
            ' sesi</span><b>' +
            p +
            '%</b></div><div class="progress-bar"><span style="width:' +
            p +
            '%"></span></div></div>'
          )
        })
        .join('') +
      '</section><section class="card" style="margin-top:14px"><div class="card-head"><h2>Aktivitas selesai</h2><button class="btn ghost" id="export">Ekspor progres JSON</button></div><div class="week-list">' +
      state.data.lessons
        .filter((l) => rec('progress', l.id).completedAt)
        .slice()
        .reverse()
        .map(
          (l) =>
            '<div class="week-item"><span class="week-num">✓</span><div><b>' +
            esc(l.title) +
            '</b><small>' +
            esc(rec('progress', l.id).completedAt) +
            '</small></div><a class="subtle" href="#lesson/' +
            l.day +
            '">Buka</a></div>',
        )
        .join('') ||
    '<div class="empty">Belum ada sesi selesai. Mulai dari beranda.</div>' + '</div></section>'
  )
}
function render() {
  const parts = (location.hash.slice(1) || 'home').split('/'),
    where = parts[0]
  let html, label
  if (where === 'roadmap') {
    html = roadmap()
    label = 'Roadmap'
  } else if (where === 'lesson') {
    const l = state.data.lessons[Number(parts[1]) - 1]
    if (l?.available && !l.blocks) return loadChapter(l)
    html = lesson(Number(parts[1]))
    label = 'Materi'
  } else if (where === 'practice') {
    html = practice()
    label = 'Latihan'
  } else if (where === 'progress') {
    html = progress()
    label = 'Progres'
  } else {
    html = home()
    label = 'Beranda'
  }
  view.innerHTML = html
  $('#crumb').textContent = label
  document
    .querySelectorAll('[data-nav]')
    .forEach((a) =>
      a.classList.toggle(
        'active',
        a.dataset.nav === where || (where === 'lesson' && a.dataset.nav === 'roadmap'),
      ),
    )
  wire()
  restoreReading(parts)
}
function wire() {
  setupBoard()
  view
    .querySelectorAll('[data-open]')
    .forEach((b) => (b.onclick = () => (location.hash = '#lesson/' + b.dataset.open)))
  view.querySelectorAll('[data-filter]').forEach(
    (b) =>
      (b.onclick = () => {
        state.filter = b.dataset.filter
        render()
      }),
  )
  view.querySelectorAll('[data-main-topic]').forEach(
    (b) =>
      (b.onclick = () => {
        state.roadmapModule = b.dataset.mainTopic
        render()
      }),
  )
  view.querySelectorAll('[data-complete]').forEach(
    (b) =>
      (b.onclick = () => {
        const l = state.data.lessons.find((x) => x.day === Number(b.dataset.complete))
        put('reading', l.id, { ...rec('reading', l.id), done: l.blocks.map((_, i) => i) })
        put('progress', l.id, {
          completedAt: new Date().toISOString(),
          position: l.blocks.length,
          version: 1,
        })
        toast('Bacaan selesai')
      }),
  )
  view.querySelectorAll('[data-retry]').forEach(
    (b) =>
      (b.onclick = () => {
        const l = state.data.lessons.find((x) => x.day === Number(b.dataset.retry))
        const previous = rec('attempt', 'v3-' + l.id)
        if (previous.submitted) put('history', 'v3-' + l.id + '-' + Date.now(), previous)
        put('attempt', 'v3-' + l.id, {
          answers: {},
          submitted: false,
          score: null,
          correct: 0,
          total: l.count,
        })
        render()
      }),
  )
  view.querySelectorAll('input[type=radio]').forEach(
    (i) =>
      (i.onchange = () => {
        const n = Number(location.hash.split('/')[1]),
          l = state.data.lessons.find((x) => x.day === n),
          a = rec('attempt', 'v3-' + l.id)
        put('attempt', 'v3-' + l.id, {
          ...a,
          answers: { ...(a.answers || {}), [i.name]: i.value },
          submitted: false,
        })
        remember(l, i.name)
      }),
  )
  view.querySelectorAll('[data-submit]').forEach(
    (b) =>
      (b.onclick = () => {
        const l = state.data.lessons.find((x) => x.day === Number(b.dataset.submit)),
          qs = itemsFor(l),
          a = rec('attempt', 'v3-' + l.id)
        const missing = qs.find((q) => !a.answers?.[q.id])
        if (missing) {
          view.querySelector('[data-section="' + missing.id + '"]').scrollIntoView()
          return toast('Lengkapi jawaban ini dahulu')
        }
        const right = qs.filter((q) => a.answers[q.id] === q.answer).length
        remember(l, qs[0].id)
        put('attempt', 'v3-' + l.id, {
          ...a,
          submitted: true,
          correct: right,
          total: qs.length,
          score: Math.round((right / qs.length) * 100),
        })
        render()
      }),
  )
  const note = $('#note')
  if (note) {
    let t
    note.oninput = () => {
      clearTimeout(t)
      t = setTimeout(() => put('note', note.dataset.note, { text: note.value }), 450)
    }
    note.onblur = () => put('note', note.dataset.note, { text: note.value })
  }
  const ex = $('#export')
  if (ex)
    ex.onclick = () => {
      const blob = new Blob([JSON.stringify({ version: 1, records: [...state.records.values()] }, null, 2)], {
          type: 'application/json',
        }),
        a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'sandilearn-progress.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }
}
async function boot() {
  try {
    state.data = await fetch('/content.json').then((r) => r.json())
    state.cursor = Number(localStorage.getItem('sl:cursor') || 0)
    for (const [k, v] of Object.entries(localStorage))
      if (k.startsWith('sl:server:') || k.startsWith('sl:item:'))
        try {
          const x = JSON.parse(v),
            key = x.kind + ':' + x.id,
            old = state.records.get(key)
          if (
            !old ||
            k.startsWith('sl:item:') ||
            (!localStorage.getItem('sl:item:' + key) && x.rev > old.rev)
          )
            state.records.set(key, x)
        } catch {}
    await sync()
    connect()
  } catch (e) {
    setSync('Server lokal belum siap', 'Jalankan npm start')
    console.error(e)
  }
  render()
}
$('#refresh-btn').onclick = () =>
  sync()
    .then(() => toast('Progres sudah disinkronkan'))
    .catch(() => toast('Belum terhubung ke server lokal'))
window.addEventListener('hashchange', () => {
  clearTimeout(positionTimer)
  render()
  if (!location.hash.startsWith('#lesson/')) window.scrollTo(0, 0)
})
window.addEventListener('online', () => sync().catch(() => {}))
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sync().catch(() => {})
})

async function loadChapter(l) {
  view.innerHTML = '<p>Memuat bacaan…</p>'
  try {
    const response = await fetch('/chapters/' + l.id + '.json')
    const { qs, blocks, sources } = await response.json()
    Object.assign(l, { blocks, sources, parts: blocks.find((b) => b.kind === 'diagram').parts })
    state.data.questions = state.data.questions.filter((q) => q.day !== l.day).concat(qs)
    if (location.hash === '#lesson/' + l.day) render()
  } catch (e) {
    console.error(e)
    view.innerHTML = '<p>Bab gagal dimuat. Muat ulang untuk mencoba lagi.</p>'
  }
}
function guide(b) {
  return (
    '<section class="learning-block"><h3>' +
    esc(b.title) +
    '</h3>' +
    b.cards.map(([k, v]) => '<p><strong>' + esc(k) + '</strong> · ' + esc(v) + '</p>').join('') +
    '</section>'
  )
}
function draftStatus(l) {
  const a = rec('attempt', 'v3-' + l.id)
  if (a.submitted) return 'Nilai ' + a.score + '%'
  const qs = Object.keys(a.answers || {}).length
  return qs ? 'Draf ' + qs + ' jawaban' : l.count + ' soal latihan'
}
function readCount(l) {
  return rec('reading', l.id).done?.length ?? (rec('progress', l.id).completedAt ? l.sections : 0)
}
function mark(l, i) {
  return (
    '<label class="read-mark"><input type="checkbox" data-read="' +
    i +
    '" ' +
    ((rec('reading', l.id).done?.includes(i) ?? rec('progress', l.id).completedAt) ? 'checked' : '') +
    '> Sudah dibaca</label>'
  )
}
function extras(l) {
  const old = rec('attempt', 'v2-' + l.id)
  const past = [...state.records.values()]
    .filter((x) => x.kind === 'history' && x.id.startsWith('v3-' + l.id + '-'))
    .sort((a, b) => b.id.localeCompare(a.id))
  return (
    (past.length
      ? '<details><summary>Riwayat latihan · ' +
        past.length +
        '</summary>' +
        past
          .map(
            (x) =>
              '<p>' +
              esc(new Date(x.updated_at).toLocaleString('id-ID')) +
              ' · ' +
              esc(x.body.correct) +
              '/' +
              esc(x.body.total) +
              ' benar · ' +
              esc(x.body.score) +
              '%</p>',
          )
          .join('') +
        '</details>'
      : '') +
    '<p class="micro">Materi latihan · ' +
    (l.status === 'draft' ? 'dalam tinjauan editorial' : 'ditinjau') +
    '</p>' +
    (l.sources || [])
      .map(
        ([, name, url]) =>
          '<p><a class="subtle" target="_blank" rel="noopener" href="' +
          esc(url) +
          '">Pendalaman · ' +
          esc(name) +
          ' ↗</a></p>',
      )
      .join('') +
    (old.answers
      ? '<p>Versi sebelumnya · ' +
        (old.submitted ? old.score + '%' : Object.keys(old.answers).length + ' pilihan tersimpan') +
        '</p>'
      : '')
  )
}
function remember(l, pos) {
  const r = rec('reading', l.id)
  if (r.pos !== pos) put('reading', l.id, { ...r, pos })
}
function restoreReading(parts) {
  if (parts[0] !== 'lesson') return
  const l = state.data.lessons[Number(parts[1]) - 1]
  if (!l?.blocks) return
  setupStudio(l)
  bindChecks(l)
  if (rec('bookmark', 'last').day !== l.day) put('bookmark', 'last', { day: l.day })
  const nodes = [...view.querySelectorAll('[data-section]')]
  const target = nodes.find((x) => x.dataset.section === rec('reading', l.id).pos)
  if (target) {
    const more = target.querySelector('.related')
    if (more) more.open = true
    target.scrollIntoView({ block: 'start' })
  } else window.scrollTo(0, 0)
  view.querySelectorAll('[data-read]').forEach(
    (input) =>
      (input.onchange = () => {
        const done = [...view.querySelectorAll('[data-read]:checked')].map((el) => Number(el.dataset.read))
        put('reading', l.id, { done, pos: input.dataset.read })
        $('#read-count').textContent = done.length + ' / ' + l.sections
        if (done.length === l.sections || rec('progress', l.id).completedAt)
          put('progress', l.id, {
            ...rec('progress', l.id),
            completedAt: done.length === l.sections ? new Date().toISOString() : null,
          })
      }),
  )
}
var positionTimer
window.addEventListener(
  'scroll',
  () => {
    const route = location.hash
    clearTimeout(positionTimer)
    if (!route.startsWith('#lesson/') || !view.querySelector('[data-section]')) return
    positionTimer = setTimeout(() => {
      if (location.hash !== route) return
      const node = [...view.querySelectorAll('[data-section]')]
        .filter((x) => x.getBoundingClientRect().top < 130)
        .at(-1)
      remember(state.data.lessons[Number(route.split('/')[1]) - 1], node?.dataset.section || '')
    }, 220)
  },
  { passive: true },
)

boot()
