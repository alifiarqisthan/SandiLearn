const fs = require('node:fs'),
  path = require('node:path')
module.exports = function ({ lessons, questions, modules, icons }) {
  const out = path.join(__dirname, '../public')
  const depth = require('./tik-depth')
  const refs = JSON.parse(fs.readFileSync(path.join(__dirname, 'sources.json'), 'utf8'))
  const cases = fs
    .readFileSync(path.join(__dirname, 'cases.txt'), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((x) => x.split('|'))
  for (const l of lessons) {
    const src = path.join(__dirname, 'chapters', l.id + '.txt')
    if (!fs.existsSync(src)) throw Error(l.id)
    const [line, ...notes] = fs.readFileSync(src, 'utf8').trim().split(/\r?\n/).filter(Boolean)
    const tutor = require('./tutorial')(notes, l.id)
    if (!tutor) throw Error('Naskah pengajar belum ada ' + l.id)
    const workshops = notes.filter((x) => !/^[@#?]/.test(x))
    const [body, ...pairs] = line.replaceAll('||', '\n').split('|')
    const cards = pairs.map((x) => x.split('='))
    if (cards.length !== 5 || cards.some((c) => c.length !== 3 || c.some((s) => !s.trim()))) throw Error(l.id)
    const first = body.split('\n'),
      n = l.day
    if (!l.parts) {
      const symbols = [
        'globe users target',
        'user landmark settings',
        'mail smartphone bell',
        'archive waves shield',
        'flag shield users',
        'lock eye settings',
        'user laptop key',
        'laptop settings refresh-cw',
        'book-open shield-check scale',
        'hard-drive network user',
        'list-checks scale file-check',
        'file-text eye filter',
        'monitor users search',
        'search chart-line scale',
        'database filter network',
        'monitor brain chart-line',
        'file-text lock hash',
        'network settings file-check',
        'database layers files',
        'clock history calculator',
        'stamp user lock',
        'search shield bell',
        'landmark shield network',
        'fingerprint key globe',
        'chart-line clipboard-list server',
        'eye brain archive',
        'clock history list-checks',
        'key hash globe',
        'chart-line book-open search',
        'clock users archive',
      ][n - 61].split(' ')
      l.parts = cards.slice(0, 3).map(([label, info], i) => ({ label, info, icon: symbols[i] }))
      const [, body, solution] = cases.find((x) => Number(x[0]) === n)
      l.task = body
      l.blocks = [
        { kind: 'diagram', parts: l.parts, caption: l.task },
        { kind: 'case', title: 'Latihan mandiri', body, solution },
      ]
    }

    const diagram = l.blocks.find((b) => b.kind === 'diagram')
    diagram.observe =
      {
        50: 'Pilih tiap mode. Bandingkan nilai awal, cara memproses data dan hasil yang perlu diperiksa.',
        65: 'Ubah kemungkinan dan perhatikan nilai risiko saat dampak tetap dua.',
        80: 'Geser lama gangguan dan bandingkan dengan sasaran satu jam.',
      }[n] ||
      ([3, 5, 17, 18, 21, 41, 43, 44, 47, 49, 54].includes(n)
        ? 'Geser satu langkah. Prediksi hasil berikutnya sebelum menggeser lagi.'
        : 'Pilih kartu kedua untuk melihat petunjuk. Jelaskan alasanmu sebelum membuka kartu ketiga.')
    const old = l.blocks.filter((b) => !['summary', 'diagram'].includes(b.kind))
    const practice = old.filter((b) => b.kind === 'case')
    l.available = true
    l.status = 'draft'
    l.sources = refs.filter(([ids]) => ids.split(',').includes(String(n)))
    l.blocks = [
      {
        kind: 'tutorial',
        title: tutor.title,
        body: tutor.opening,
        concept: tutor.concept,
        tables: tutor.tables,
        analogy: tutor.analogy,
      },
      { title: 'Cara kerja dan batas penerapan', intro: true, body: first.shift() },
      ...old.filter((b) => b.kind === 'concept'),
      diagram,
      ...first.map((body, i) => ({
        title:
          first.length === 1
            ? 'Contoh terbimbing'
            : [
                'Amati perbedaannya',
                'Periksa mekanismenya',
                'Menentukan tindakan',
                'Contoh terbimbing',
                'Kasus lanjutan',
              ][i] || 'Penerapan',
        body,
      })),
      ...old.filter((b) => !['concept', 'case'].includes(b.kind)),
      ...workshops.map((row) => {
        const [title, ...steps] = row.split('|')
        return { kind: 'example', workshop: true, title, body: steps.join('\n\n') }
      }),
      { kind: 'guide', title: 'Cara membedakan pilihan', cards: cards.map((c) => c.slice(0, 2)) },
      ...practice,
      {
        title: 'Ringkasan dan ingatan aktif',
        body:
          l.parts.map((p) => p.label + ' — ' + p.info).join('\n') +
          '\n\nCoba jawab tanpa membuka tabel. ' +
          tutor.title +
          ' Gunakan contoh yang dibahas untuk menjelaskan alasanmu.',
      },
    ]
    practice[0].checks = tutor.checks
    practice[0].transfer = { prompt: tutor.prompt, solution: tutor.solution }
    if (n === 4) {
      l.blocks.at(-1).body =
        'Kerahasiaan membatasi siapa yang mengetahui isi, integritas menjaga keutuhan, dan ketersediaan menjaga akses tepat waktu. Susun skenario dari aset, ancaman dan kerentanan. Nilai risiko menurut kemungkinan dan dampak, lalu pilih kontrol sesuai fungsi yang dibutuhkan.\n\nIngat kembali kasus K-17. Mengapa enkripsi, alarm dan cadangan menjawab tiga kebutuhan berbeda?'
    }
    for (let i = questions.length - 1; i >= 0; i--) if (questions[i].day === n) questions.splice(i, 1)
    cards.forEach(([label, reason, prompt], i) => {
      const options = cards.map(([text, why]) => [text, why])
      let seed = n * 73 + i * 101
      for (let j = 4; j > 0; j--) {
        seed = (seed * 16807) % 2147483647
        const k = seed % (j + 1)
        ;[options[j], options[k]] = [options[k], options[j]]
      }
      const letters = 'abcde'
      questions.push({
        day: n,
        id: 'study-' + n + '-' + i,
        prompt,
        answer: letters[options.findIndex((x) => x[0] === label)],
        options: options.map(([text, why], j) => [letters[j], text, why]),
      })
    })
  }
  const definitions = new Map(fs.readFileSync(path.join(__dirname, 'definitions.txt'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(line => { const [id, title, ...body] = line.split('|'); return [Number(id), { title, body: body.join('|').replaceAll('||', '\n\n') }] }))
  if (definitions.size !== lessons.length || lessons.some(l => !definitions.get(l.day)?.body)) throw Error('Pengantar bab belum lengkap')
  // Embed the relevant worked examples so the reader can stay in this chapter.
  const links = fs.readFileSync(path.join(__dirname, 'connections.txt'), 'utf8').trim().split(/\r?\n/)
  for (const row of links) {
    const [id, x, y, context] = row.split('|')
    const l = lessons[id - 1]
    const related = [x, y].map((num, i) => {
      const source = lessons[num - 1]
      const intro = source.blocks.find((b) => b.intro)
      const example = source.blocks.find((b) => b.workshop)
      for (const ref of source.sources.filter(([ids]) => ids.split(',').includes(num)))
        if (!l.sources.includes(ref)) l.sources.push(ref)
      return {
        kind: 'connection',
        title: example.title,
        topic: source.title,
        context: i ? '' : context,
        body: intro.body + '\n\n' + example.body,
      }
    })
    l.blocks.splice(
      l.blocks.findIndex((b) => b.kind === 'guide'),
      0,
      ...related,
    )
  }
  // Tryouts reuse items with new IDs to keep attempts independent.
  for (const [exam, topics] of [
    [84, [3, 10, 18, 34, 50, 63, 75, 67, 82]],
    [88, [4, 12, 23, 35, 55, 63, 80, 65, 83, 5, 14, 25, 38, 57, 81, 78, 70, 69]],
    [90, [2, 7, 19, 36, 56, 63, 79, 68, 74]],
  ]) {
    for (const [i, source] of topics.entries()) {
      const q = questions.filter((q) => q.day === source)[i % 5]
      const chapter = lessons[source - 1]
      const guide = chapter.blocks.find((b) => b.kind === 'guide')
      questions.push({
        ...q,
        id: 'exam-' + exam + '-' + q.id,
        day: exam,
        prompt: chapter.title + ' · ' + q.prompt,
        help: guide.cards,
      })
    }
  }
  for (const l of lessons.filter((l) => l.available)) {
    const qs = questions.filter((q) => q.day === l.day)
    fs.writeFileSync(
      path.join(out, 'chapters', l.id + '.json'),
      JSON.stringify({ definition: definitions.get(l.day), blocks: l.blocks, sources: l.sources, qs, depth: depth.get(l.id) }),
    )
    l.count = qs.length
    l.sections = l.blocks.length
    delete l.blocks
    delete l.parts
  }
  fs.writeFileSync(path.join(out, 'content.json'), JSON.stringify({ lessons, introductions: require('./module-intros')(out), modules, icons, questions: [] }))
}
