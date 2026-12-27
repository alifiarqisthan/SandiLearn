function board(b, n) {
  const cards = b.parts
    .map(
      (p, i) =>
        `<button class="sketch" data-pick="${i}" aria-pressed="${!i}"><svg viewBox="0 0 100 85" aria-hidden="true"><path d="M12 47 Q7 9 48 8 T88 47 Q87 77 48 78 T12 47Z" fill="var(--wash)" stroke="currentColor" stroke-width="2.5"/><g transform="translate(29 22) scale(1.75)" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9">${state.data.icons[p.icon]}</g></svg><strong>${esc(p.label)}</strong><span>${esc(p.info)}</span></button>`,
    )
    .join('')
  return `<figure class="paper"><button class="zoom">⤢ Perbesar</button><figcaption>Catatan visual</figcaption><div class="triptych">${cards}</div><div class="demo"></div><small>${esc(b.observe)}</small></figure>`
}
function demo(n, i) {
  const l = state.data.lessons[n - 1],
    p = l.parts[i],
    box = $('.demo')
  if (n === 50) {
    const modes = [
      [
        'CBC',
        'IV tak terduga → gabungkan blok dengan pendahulu → enkripsi',
        'Periksa aturan padding dan autentikasi terpisah sesuai protokol.',
      ],
      [
        'CTR',
        'Penghitung unik → aliran kunci → XOR dengan isi',
        'Tidak ada tag bawaan. Ikuti mekanisme autentikasi protokol.',
      ],
      [
        'GCM',
        'Nonce unik + AAD + isi → ciphertext dan tag',
        'Nomor surat sebagai AAD tetap dapat dibaca. Isi hanya boleh digunakan setelah tag diterima pustaka.',
      ],
    ][i]
    box.innerHTML = '<b>' + modes[0] + '</b><strong>' + modes[1] + '</strong><p>' + modes[2] + '</p>'
    return
  }
  if ([65, 80, 3, 5, 17, 18, 21, 41, 43, 44, 47, 49, 54].includes(n)) {
    const [label, start, max, compute] = {
      65: ['Kemungkinan', 3, 3, (x) => 'Dampak 2 × kemungkinan ' + x + ' → skor ' + 2 * x],
      80: [
        'Lama gangguan (menit)',
        45,
        120,
        (x) =>
          x <= 60 ? 'RTO tercapai · sisa ' + (60 - x) + ' menit' : 'RTO terlewati ' + (x - 60) + ' menit',
      ],
      3: [
        'Desimal',
        10,
        255,
        (x) =>
          x.toString(2).padStart(8, '0') +
          '₂ = ' +
          ([...x.toString(2)]
            .reverse()
            .flatMap((v, j) => (+v ? [2 ** j] : []))
            .reverse()
            .join(' + ') || 0),
      ],
      5: [
        'Desimal',
        53,
        255,
        (x) => x.toString(2) + '₂ = ' + x.toString(8) + '₈ = ' + x.toString(16).toUpperCase() + '₁₆',
      ],
      17: [
        'Panjang prefiks',
        26,
        30,
        (x) => '/' + x + ' → ' + (32 - x) + ' bit host → ' + (2 ** (32 - x) - 2) + ' host biasa',
      ],
      18: [
        'Host dibutuhkan',
        50,
        254,
        (x) =>
          'Prefiks /' +
          (32 - Math.ceil(Math.log2(x + 2))) +
          ' untuk ' +
          2 ** Math.ceil(Math.log2(x + 2)) +
          ' alamat',
      ],
      21: ['Jam setelah 21.00', 8, 48, (x) => '(' + x + ' + 21) mod 24 = ' + ((x + 21) % 24)],
      41: [
        'Pasangan untuk 48',
        18,
        48,
        (x) => {
          let a = 48,
            r = []
          while (x) {
            r.push(a + ' mod ' + x + ' = ' + (a % x))
            ;[a, x] = [x, a % x]
          }
          return r.join(' → ') + ' · FPB ' + a
        },
      ],
      43: ['Bit', 8, 16, (x) => '2 pangkat ' + x + ' = ' + 2 ** x + ' pola'],
      44: [
        'Geser huruf X',
        3,
        25,
        (x) => '(23 + ' + x + ') mod 26 → ' + String.fromCharCode(65 + ((23 + x) % 26)),
      ],
      47: [
        'Nilai pesan',
        10,
        15,
        (x) => x.toString(2).padStart(4, '0') + ' XOR 0110 = ' + (x ^ 6).toString(2).padStart(4, '0'),
      ],
      49: ['Blok AES', 2, 10, (x) => x + ' × 16 = ' + x * 16 + ' byte'],
      54: ['Digit heksa', 64, 128, (x) => x + ' × 4 = ' + x * 4 + ' bit'],
    }[n]
    box.innerHTML =
      '<b>' +
      esc(p.label) +
      '</b><label>' +
      label +
      ' <output></output><input type="range" min="' +
      (n === 17 ? 24 : 1) +
      '" max="' +
      max +
      '" value="' +
      start +
      '"></label><strong></strong>'
    const slider = box.querySelector('input')
    slider.oninput = () => {
      box.querySelector('output').value = slider.value
      box.querySelector('strong').textContent = compute(+slider.value)
    }
    slider.oninput()
  } else {
    const c = l.blocks.find((b) => b.kind === 'case')
    box.innerHTML =
      '<b>' +
      ['Situasi', 'Petunjuk', 'Penjelasan'][i] +
      '</b> ' +
      esc([c.body, c.solution.split('. ')[0], c.solution][i])
  }
}
function setupBoard() {
  const paper = $('.paper')
  if (!paper) return
  const n = +location.hash.split('/')[1]
  paper.querySelectorAll('.sketch').forEach(
    (btn) =>
      (btn.onclick = () => {
        paper.querySelectorAll('.sketch').forEach((x) => x.setAttribute('aria-pressed', x === btn))
        demo(n, +btn.dataset.pick)
      }),
  )
  demo(n, 0)
  paper.querySelector('.zoom').onclick = () => {
    const dlg = document.createElement('dialog'),
      anchor = document.createComment('')
    paper.before(anchor)
    document.body.append(dlg)
    dlg.append(paper)
    const btn = paper.querySelector('.zoom'),
      original = btn.onclick
    btn.textContent = 'Tutup ×'
    btn.onclick = () => dlg.close()
    dlg.onclose = () => {
      anchor.replaceWith(paper)
      dlg.remove()
      btn.onclick = original
      btn.textContent = '⤢ Perbesar'
      btn.focus()
    }
    dlg.showModal()
  }
}
