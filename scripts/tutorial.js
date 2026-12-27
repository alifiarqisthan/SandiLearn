// A tutorial stays inside the existing sections so saved section numbers keep their meaning.
function table(title, data, body = '') {
  const rows = data.split(';').map((r) => r.split('~'))
  if (rows.length < 3 || rows.some((r) => r.length !== 3 || r.some((cell) => !cell))) throw Error(title)
  return { title, rows, body: body.replaceAll('||', '\n\n') }
}
function tutorial(lines, id) {
  const head = lines.find((x) => x.startsWith('@'))
  if (!head) return
  const fields = head.slice(1).split('|')
  if (fields.length !== 8 || fields.some((x) => !x)) throw Error('Naskah ' + id)
  const [title, opening, concept, caption, cells, analogy, prompt, solution] = fields
  const tables = [
    table(caption, cells),
    ...lines.filter((x) => x.startsWith('#')).map((x) => table(...x.slice(1).split('|'))),
  ]
  const checks = lines
    .filter((x) => x.startsWith('?'))
    .map((x) => {
      const [tableId, key, prompt, solution] = x.slice(1).split('|')
      const options = tables[Number(tableId)].rows.slice(0, 5).map(([label, reason]) => [label, reason])
      if (options.length !== 5 || !options[Number(key)] || !solution) throw Error(id)
      return { key: Number(key), prompt, solution, options }
    })
  return { checks, title, opening, concept, tables, analogy, prompt, solution }
}
module.exports = tutorial
