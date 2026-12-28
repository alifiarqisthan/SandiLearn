const fs = require('node:fs')
const path = require('node:path')

const chapters = new Map()
let blocks
for (const line of ['tik-depth.txt', 'computer-depth.txt'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8').replace(/^\uFEFF/, '')).join('\n').split(/\r?\n/)) {
  if (!line.trim()) continue
  const [kind, title, ...fields] = line.split('|')
  if (kind.startsWith('@')) {
    blocks = []
    chapters.set(kind.slice(1), blocks)
  } else if (kind === '#') {
    blocks.push({ kind: 'text', title, body: '' })
  } else if (kind === ':') {
    const table = blocks.at(-1)
    if (table.kind !== 'table' || [title, ...fields].length !== table.headers.length) throw Error('Invalid table: ' + line)
    table.rows.push([title, ...fields])
  } else if (kind === '=') {
    blocks.push({ kind: 'table', title, headers: fields, rows: [] })
  } else if (['%', '~', '!', 'B', 'G', 'H', 'S', 'T', 'M'].includes(kind)) {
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
module.exports = chapters
