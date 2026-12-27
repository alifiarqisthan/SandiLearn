const fs = require('fs')
const path = require('path')

module.exports = function buildIntroductions(out) {
  const introductions = []
  let lesson, blocks, qs
  const save = () => {
    if (!lesson) return
    if (qs.length !== 5 || !blocks.some(b => b.kind === 'overview-figure')) throw Error('Pengantar tidak lengkap: ' + lesson.id)
    lesson.sections = blocks.length
    lesson.count = qs.length
    fs.writeFileSync(path.join(out, 'chapters', lesson.id + '.json'), JSON.stringify({
      definition: { title: blocks[0].title, body: blocks[0].body }, blocks, sources: [], qs
    }))
  }
  for (const line of fs.readFileSync(path.join(__dirname, 'module-intros.txt'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/)) {
    const [type, title, ...parts] = line.split('|')
    if (type.startsWith('@')) {
      save()
      const moduleId = type.slice(1)
      lesson = { id: 'INTRO-' + moduleId, day: 91 + introductions.length, moduleId, title, task: parts[0], available: true, introduction: true, status: 'draft' }
      introductions.push(lesson)
      blocks = []
      qs = []
    } else if (type === '#') {
      blocks.push({ kind: 'overview', title, body: parts.join('|').replaceAll('||', '\n\n') })
    } else if (type === '%') {
      const steps = parts[0].split(';').map(step => step.split('~'))
      if (steps.length < 2 || steps.some(step => step.length !== 2)) throw Error('Diagram tidak valid: ' + title)
      blocks.push({ kind: 'overview-figure', title, steps, note: parts[1] })
    } else if (type === '?') {
      const options = parts.map(part => {
        const split = part.indexOf('=')
        if (split < 1) throw Error('Opsi tidak valid: ' + part)
        return [part.slice(0, split), part.slice(split + 1)]
      })
      if (options.length !== 5) throw Error('Jumlah opsi salah: ' + title)
      const shift = Math.floor(qs.length + introductions.length) % 5
      const rotated = [...options.slice(5 - shift), ...options.slice(0, 5 - shift)]
      qs.push({ id: lesson.id + '-Q' + (qs.length + 1), day: lesson.day, prompt: title, answer: 'abcde'[shift], options: rotated.map(([label, reason], index) => ['abcde'[index], label, reason]) })
    } else if (line.trim()) throw Error('Baris tidak dikenal: ' + line)
  }
  save()
  if (introductions.length !== 9) throw Error('Jumlah pengantar salah')
  return introductions
}
