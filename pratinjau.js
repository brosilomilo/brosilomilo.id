'use strict';
/* Pratinjau Papan Milo di menu Belajar. Murni animasi lokal: tidak memanggil AI, server, atau suara. */
(function () {
  // G = garis [kelas, path], T = tulisan [x, y, teks, kelas], K = ucapan Milo
  const G = (d, c) => ({ d, c: c || 'tinta' }), T = (x, y, t, c) => ({ x, y, t, c: c || '' }), K = k => ({ k });
  const MATERI = [
    [K('Sudut siku-siku? Gampang.'), T(14, 24, 'Segitiga siku-siku', 'judul'), G('M30 46V140H145Z'), G('M30 126H44V140', 'merah'),
      T(14, 98, '3'), T(82, 162, '4'), T(94, 88, 'c?', 'merah'), K('Pakai Pythagoras, jangan nebak.'),
      T(170, 62, 'c² = 3² + 4²'), T(170, 92, 'c² = 9 + 16'), T(170, 122, 'c² = 25'), T(184, 154, 'c = 5 !', 'merah'),
      G('M178 142c18-14 76-10 84 6 2 17-62 22-84 9-9-6-6-12 4-17', 'merah'), K('Tuh, ketemu. Paham, kan?')],
    [K('Persamaan linear. Perhatiin!'), T(14, 24, '2x + 5 = 17', 'judul'), K('Lima pindah ruas, jadi minus.'),
      T(40, 62, '2x = 17 − 5'), G('M138 56c26 0 34 8 34 22M166 70l6 9 6-10', 'merah'), T(40, 94, '2x = 12'), K('Sekarang bagi dua.'),
      T(40, 126, 'x = 12 ÷ 2'), T(40, 160, 'x = 6', 'merah'), G('M32 166c30 6 60-2 92 2', 'merah'), T(176, 160, 'cek: 12+5=17 ✓'), K('x = 6. Gitu doang.')],
    [K('Luas lingkaran, nih.'), T(14, 24, 'Luas lingkaran', 'judul'), G('M78 46a54 54 0 1 1-1 0Z'), G('M78 100H132', 'merah'),
      T(98, 94, 'r=7', 'merah'), K('Rumusnya pi kali r kuadrat.'), T(166, 66, 'L = π × r²'), T(166, 98, 'L = 22/7 × 49'),
      T(166, 130, 'L = 22 × 7'), T(180, 162, 'L = 154', 'merah'), G('M170 168c30 5 66-3 100 1', 'merah'), K('Seratus lima puluh empat. Beres!')]
  ];
  const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const jeda = ms => new Promise(r => setTimeout(r, tenang ? 0 : ms));

  // Satu papan = satu pemutar. Mengembalikan fungsi untuk menyalakan atau mematikannya.
  function pasang(papan) {
    const svg = papan.querySelector('.dp-svg'), kata = papan.querySelector('.dp-kata'), milo = papan.querySelector('.dp-milo');
    let token = 0, terakhir = -1, hidup = false;
    const buat = (nama, atr) => { const el = document.createElementNS('http://www.w3.org/2000/svg', nama); for (const k in atr) el.setAttribute(k, atr[k]); svg.appendChild(el); return el; };

  async function main(t) {
    while (t === token) {
      let n; do { n = Math.floor(Math.random() * MATERI.length); } while (n === terakhir);
      terakhir = n; svg.textContent = '';
      const pena = buat('circle', { r: 4, class: 'pena', cx: -9, cy: -9 });
      for (const s of MATERI[n]) {
        if (t !== token) return;
        if (s.k) { kata.textContent = s.k; await jeda(700); }
        else if (s.d) {
          const p = buat('path', { d: s.d, class: s.c }), pj = p.getTotalLength();
          if (!tenang) {
            p.style.strokeDasharray = pj; p.style.strokeDashoffset = pj;
            for (let i = 1; i <= 24 && t === token; i++) {
              p.style.strokeDashoffset = pj * (1 - i / 24);
              const q = p.getPointAtLength(pj * i / 24); pena.setAttribute('cx', q.x); pena.setAttribute('cy', q.y); svg.appendChild(pena);
              await jeda(22);
            }
            p.style.strokeDasharray = 'none';
          }
        } else {
          const el = buat('text', { x: s.x, y: s.y, class: s.c });
          for (let i = 1; i <= s.t.length && t === token; i++) {
            el.textContent = s.t.slice(0, i);
            pena.setAttribute('cx', s.x + el.getComputedTextLength() + 3); pena.setAttribute('cy', s.y - 4); svg.appendChild(pena);
            await jeda(55);
          }
          await jeda(180);
        }
      }
      pena.remove();
      if (tenang) return;
      await jeda(2800);
    }
  }

    return nyala => {
      if (nyala === hidup) return;
      hidup = nyala; token++;
      if (!nyala) return;
      if (!milo.firstChild) milo.innerHTML = MASKOT_SVG;
      const m = milo.firstElementChild; m.dataset.state = 'speaking'; m.dataset.emosi = 'semangat';
      main(token);
    };
  }

  // Papan di menu Belajar: jalan selama menu terbuka
  const nav = document.getElementById('siteNav'), diMenu = document.getElementById('demoPapan');
  if (nav && diMenu) {
    const atur = pasang(diMenu);
    new MutationObserver(() => atur(nav.classList.contains('ditarik'))).observe(nav, { attributes: true, attributeFilter: ['class'] });
  }
  // Papan di beranda: jalan selama terlihat di layar
  const diBeranda = document.getElementById('demoBeranda');
  if (diBeranda) {
    const atur = pasang(diBeranda);
    new IntersectionObserver(x => atur(x[x.length - 1].isIntersecting), { threshold: .2 }).observe(diBeranda);
  }
})();
