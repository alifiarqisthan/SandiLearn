const fs = require('node:fs')
const path = require('node:path')

const chapters = new Map()
let blocks
for (const line of ['tik-depth.txt', 'computer-depth.txt', 'computer-deeper.txt', 'network-depth.txt', 'network-deeper.txt'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/^\uFEFF/, '')).join('\n').split(/\r?\n/)) {
  if (!line.trim()) continue
  const [kind, title, ...fields] = line.split('|')
  if (kind.startsWith('@')) {
    const id = kind.slice(1)
    if (title) {
      const chapter = chapters.get(id)
      const anchor = chapter.findIndex(block => block.kind === 'text' && block.title === title)
      if (anchor < 0) throw Error('Missing anchor: ' + id + ' ' + title)
      blocks = []
      chapter.splice(anchor, 0, blocks)
    } else {
      blocks = []
      chapters.set(id, blocks)
    }
  } else if (kind === '#') {
    blocks.push({ kind: 'text', title, body: '' })
  } else if (kind === ':') {
    const table = blocks.at(-1)
    if (table.kind !== 'table' || [title, ...fields].length !== table.headers.length) throw Error('Invalid table: ' + line)
    table.rows.push([title, ...fields])
  } else if (kind === '=') {
    blocks.push({ kind: 'table', title, headers: fields, rows: [] })
  } else if (['%', '~', '!', 'B', 'G', 'H', 'S', 'T', 'M', 'N', 'O', 'E', 'P', 'A', 'R', 'Q', 'K'].includes(kind)) {
    blocks.push({ kind, title, fields })
  } else {
    let current = blocks.at(-1)
    if (current.kind !== 'text') {
      current = {kind: 'text', title: '', body: ''}
      blocks.push(current)
    }
    current.body += (current.body ? '\n\n' : '') + line
  }
}
for (const [id, chapter] of chapters) chapters.set(id, chapter.flat())
module.exports = chapters
