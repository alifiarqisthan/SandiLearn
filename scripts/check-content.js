const assert = require('node:assert/strict')
const { lessons, icons } = require('../public/content.json')
assert.equal(lessons.length, 90)
const ids = new Set(),
  unique = new Set()
for (const [i, l] of lessons.entries()) {
  assert.equal(l.day, i + 1)
  assert(l.available)
  const { blocks, qs, sources } = require('../public/chapters/' + l.id + '.json')
  assert(
    sources.length && sources.every(([, title, url]) => title && new URL(url).protocol === 'https:'),
    l.id,
  )
  assert.equal(l.sections, blocks.length)
  const tutor = blocks[0]
  assert.equal(tutor.kind, 'tutorial')
  assert(tutor.body && tutor.concept && tutor.analogy, l.id)
  assert.equal(tutor.tables.length, l.day === 4 ? 4 : 1)
  for (const table of tutor.tables)
    assert(table.rows.length >= 3 && table.rows.every((row) => row.length === 3 && row.every(Boolean)), l.id)
  const exercise = blocks.find((b) => b.kind === 'case')
  assert(exercise.transfer.prompt && exercise.transfer.solution, l.id)
  assert.equal(exercise.checks.length, l.day === 4 ? 5 : 0)
  for (const q of exercise.checks) assert(q.options.length === 5 && q.options[q.key] && q.solution, l.id)
  assert(!JSON.stringify(blocks).includes('80/100'), l.id)
  const words = blocks
    .flatMap((b) => [b.body, b.solution, ...(b.cards?.flat() || [])])
    .filter(Boolean)
    .join(' ')
    .trim()
    .split(/\s+/).length
  if (l.moduleId !== 'MIX') {
    assert.equal(blocks.filter((b) => b.kind === 'connection').length, 2, l.id)
    assert(words >= 600, l.id + ' ' + words)
  }
  assert(
    blocks.some((b) => b.workshop),
    l.id,
  )
  assert(blocks.find((b) => b.kind === 'case')?.solution, l.id)
  assert(
    blocks.find((b) => b.kind === 'diagram').parts.every((p) => icons[p.icon] && p.info),
    l.id,
  )
  assert.equal(l.count, qs.length)
  assert.equal(qs.filter((q) => q.id.startsWith('study-')).length, 5)
  assert.equal(new Set(qs.map((q) => q.prompt)).size, qs.length, l.id)
  for (const q of qs) {
    assert(!ids.has(q.id))
    ids.add(q.id)
    if (!q.help) unique.add(q.prompt)
    assert.equal(q.options.map((o) => o[0]).join(''), 'abcde')
    assert.equal(new Set(q.options.map((o) => o[1])).size, 5)
    assert.equal(q.options.filter((o) => o[0] === q.answer).length, 1)
    assert(q.options.every((o) => o[2]?.length > 5))
    const guide = q.help || blocks.find((b) => b.kind === 'guide').cards
    assert(q.options.every(([, label, reason]) => guide.some(([k, v]) => label === k && reason === v)))
  }
}
assert.equal(unique.size, 450)
console.log(lessons.length, 'bab,', ids.size, 'butir,', unique.size, 'pertanyaan dasar berbeda')
