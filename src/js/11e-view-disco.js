/* ===== Disco das Quintas: mostra só o campo harmônico do tom escolhido ===== */
const DISCO = (() => {
  // ordem do círculo das quintas: tom, I ii iii IV V vi vii°
  const KEYS = [
    'C Dm Em F G Am B°', 'G Am Bm C D Em F#°', 'D Em F#m G A Bm C#°', 'A Bm C#m D E F#m G#°',
    'E F#m G#m A B C#m D#°', 'B C#m D#m E F# G#m A#°', 'F# G#m A#m B C# D#m E#°', 'Db Ebm Fm Gb Ab Bbm C°',
    'Ab Bbm Cm Db Eb Fm G°', 'Eb Fm Gm Ab Bb Cm D°', 'Bb Cm Dm Eb F Gm A°', 'F Gm Am Bb C Dm E°',
  ].map(s => s.split(' '));
  const DEG = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const SLOTS = [[3, -1, 0], [0, 0, 0], [4, 1, 0], [1, -1, 1], [5, 0, 1], [2, 1, 1], [6, 0, 2]]; // grau, posição, anel
  const R = [[78, 122], [122, 160], [160, 196]];
  const LATIN = { C:'Dó', D:'Ré', E:'Mi', F:'Fá', G:'Sol', A:'Lá', B:'Si' };
  const st = { key: 1, train: false };
  const fmt = (c, latin) => c.replace(/^([A-G])([#b]?)/, (_, n, a) => (latin ? LATIN[n] : n) + (a === '#' ? '♯' : a === 'b' ? '♭' : ''));
  const pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; };
  const arc = ([r1, r2], a) => `M${pt(r2, a - 15)}A${r2} ${r2} 0 0 1 ${pt(r2, a + 15)}L${pt(r1, a + 15)}A${r1} ${r1} 0 0 0 ${pt(r1, a - 15)}Z`;
  return { KEYS, DEG, SLOTS, R, st, fmt, pt, arc };
})();

V.disco = (el) => {
  const D = DISCO, s = D.st, latin = U.set().latin, open = new Set();
  const nm = c => D.fmt(c, latin);
  el.innerHTML = `<header class="page-head"><p class="eyebrow">Braço</p><h1>Disco das Quintas</h1></header>${bracoTabs('disco')}
    <section class="panel"><div class="disco">
      <div class="ctrl-row" data-ctrl></div>
      <svg viewBox="-200 -200 400 400" role="img" aria-label="Campo harmônico no círculo das quintas"></svg>
      <p class="caption" data-msg></p>
      <div class="disco-list"></div>
    </div></section>`;
  function draw() {
    const c = D.KEYS[s.key], hid = d => s.train && !open.has(d);
    el.querySelector('[data-ctrl]').innerHTML = U.chips('key', D.KEYS.map((k, i) => ({ v: String(i), label: nm(k[0]) })), String(s.key))
      + U.chips('mode', [{ v: 'ver', label: 'Ver' }, { v: 'treino', label: 'Treinar' }], s.train ? 'treino' : 'ver');
    let h = '';
    for (let ring = 0; ring < 3; ring++) for (let off = -5; off <= 6; off++) {
      const slot = D.SLOTS.find(x => x[2] === ring && x[1] === off), a = off * 30;
      const base = ring === 2 ? '#9a5432' : '#1d2140';
      if (!slot) { h += `<path class="cell" d="${D.arc(D.R[ring], a)}" fill="${base}" opacity=".25"/>`; continue; }
      const d = slot[0], [x, y] = D.pt((D.R[ring][0] + D.R[ring][1]) / 2, a);
      h += `<path class="cell hit" data-d="${d}" d="${D.arc(D.R[ring], a)}" fill="${d === 0 ? '#9a5432' : base}"/>`
        + `<text x="${x}" y="${y - 5}" font-size="${ring === 0 ? 19 : 15}">${hid(d) ? '?' : nm(c[d])}</text>`
        + `<text x="${x}" y="${y + 13}" font-size="10">${D.DEG[d]}</text>`;
    }
    h += `<text x="0" y="0" font-size="28" style="fill:currentColor">${nm(c[0])}</text>`;
    el.querySelector('svg').innerHTML = h;
    el.querySelector('.disco-list').innerHTML = c.map((x, d) => `<div>${hid(d) ? '?' : nm(x)}<small>${D.DEG[d]}</small></div>`).join('');
    el.querySelector('[data-msg]').textContent = !s.train ? 'Aparecem só os 7 acordes do tom escolhido.'
      : open.size === 7 ? 'Mandou bem! Escolha outro tom.' : 'Fale o acorde em voz alta e toque no ? para conferir.';
  }
  el.addEventListener('click', e => {
    const chip = e.target.closest('[data-chips] .chip');
    if (chip) {
      if (chip.parentElement.dataset.chips === 'key') s.key = +chip.dataset.v; else s.train = chip.dataset.v === 'treino';
      open.clear(); draw(); return;
    }
    const cell = e.target.closest('[data-d]');
    if (cell && s.train) { open.add(+cell.dataset.d); draw(); }
  });
  draw();
};
