'use strict';
/* =====================================================================
   brosilomilo.id — app.js
   Bank soal dimuat dari questions.json (fetch). Jalankan lewat server
   lokal (Live Server / npx serve) atau deploy ke Vercel, bukan file://
   ===================================================================== */

/* ---------- Tema (diterapkan paling awal agar tidak berkedip) ---------- */
(function () {
  let t = null;
  try { t = localStorage.getItem('bsm-theme'); } catch (e) {}
  if (t !== 'dark') t = 'light'; // default selalu terang; gelap hanya jika dipilih pengguna
  document.documentElement.setAttribute('data-theme', t);
})();

/* =====================================================================
   KONFIGURASI
   ===================================================================== */
const DATA_URL = 'questions.json';
const FB_ON = () => !!(window.BSM_FB && window.BSM_FB.enabled);

/* detikPerSoal: durasi pengerjaan = jumlah soal x detikPerSoal */
const JALUR = {
  TKA:  { nama: 'TKA',  judul: 'Tes Kemampuan Akademik', detikPerSoal: 150,
          desk: 'Latihan kemampuan akademik dasar: matematika, bahasa Indonesia, dan IPA.' },
  SNBT: { nama: 'SNBT', judul: 'Seleksi Nasional Berdasarkan Tes', detikPerSoal: 180,
          desk: 'Simulasi tes potensi skolastik, literasi, dan penalaran dalam 7 subtes.' },
  CPNS: { nama: 'CPNS', judul: 'Seleksi Kompetensi Dasar (SKD)', detikPerSoal: 120,
          desk: 'Latihan SKD: Tes Wawasan Kebangsaan, Intelegensia Umum, dan Karakteristik Pribadi.' }
};

/* Daftar subtes per jalur. Field "subtes" di questions.json harus sama dengan "kode" di sini.
   Subtes yang belum punya soal otomatis tampil "Segera hadir". */
const SUBTES = {
  TKA: [
    { kode: 'MAT', nama: 'Matematika' },
    { kode: 'BIN', nama: 'Bahasa Indonesia' },
    { kode: 'IPA', nama: 'IPA' }
  ],
  SNBT: [
    { kode: 'PU',  nama: 'Penalaran Umum' },
    { kode: 'PPU', nama: 'Pengetahuan & Pemahaman Umum' },
    { kode: 'PBM', nama: 'Pemahaman Bacaan & Menulis' },
    { kode: 'PK',  nama: 'Pengetahuan Kuantitatif' },
    { kode: 'LBI', nama: 'Literasi Bahasa Indonesia' },
    { kode: 'LBE', nama: 'Literasi Bahasa Inggris' },
    { kode: 'PM',  nama: 'Penalaran Matematika' }
  ],
  CPNS: [
    { kode: 'TWK', nama: 'Tes Wawasan Kebangsaan' },
    { kode: 'TIU', nama: 'Tes Intelegensia Umum' },
    { kode: 'TKP', nama: 'Tes Karakteristik Pribadi' }
  ]
};

/* IRT (simulasi): skor = acuan + (rentang / 6) x theta, dibatasi min..max, tanpa nilai minus.
   theta dihitung dengan EAP dari pola jawaban (benar = 1; salah atau kosong = 0, tidak ada pengurangan).
   Parameter butir: b (kesulitan) mudah -1, sedang 0, sulit +1; a (daya beda) = 1.
   Bisa ditimpa per soal lewat field "a" dan "b" di questions.json. */
const IRT = {
  TKA:  { min: 200, max: 800,  acuan: 500 },
  SNBT: { min: 200, max: 1000, acuan: 600 }
};
const B_KESULITAN = { mudah: -1, sedang: 0, sulit: 1 };
const PRIOR_SD = 1.5;
const IRT_MIN_SOAL = 30; // di bawah ini skor memakai proporsi benar berbobot, bukan IRT penuh

const irtButir = (q, benar) => ({
  a: Number(q.a) > 0 ? Number(q.a) : 1,
  b: q.b != null && Number.isFinite(Number(q.b)) ? Number(q.b) : (B_KESULITAN[q.kesulitan] ?? 0),
  u: benar ? 1 : 0
});
function irtTheta(rows) {
  let num = 0, den = 0;
  for (let t = -4; t <= 4.0001; t += 0.1) {
    let lp = -(t * t) / (2 * PRIOR_SD * PRIOR_SD);
    rows.forEach(r => { const p = 1 / (1 + Math.exp(-r.a * (t - r.b))); lp += Math.log(r.u ? p : 1 - p); });
    const w = Math.exp(lp); num += w * t; den += w;
  }
  return num / den;
}
function irtSkor(j, theta) {
  const c = IRT[j], t = Math.max(-3, Math.min(3, theta));
  return Math.round(Math.min(c.max, Math.max(c.min, c.acuan + (c.max - c.min) / 6 * t)));
}

/* CPNS (SKD): poin benar TWK/TIU, ambang batas acuan, dan skor maksimal resmi tiap subtes.
   Ambang batas simulasi diskalakan proporsional terhadap jumlah soal demo.
   Sesuaikan angka acuan jika aturan seleksi berubah. */
const SKD = {
  poinBenar: 5,
  ambang:    { TWK: 65,  TIU: 80,  TKP: 166 },
  maksResmi: { TWK: 150, TIU: 175, TKP: 225 }
};

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/* ---------- Penyimpanan lokal, acak, gambar, rumus, fokus ---------- */
const KEY_EXAM = 'bsm-exam', KEY_HIST = 'bsm-riwayat';
const GAMBAR_OK = /^(https?:\/\/|data:image\/(png|jpe?g|webp|gif|svg\+xml);|((\.{0,2}\/)?[\w\-./]+\.(png|jpe?g|webp|gif|svg)$))/i;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const acak = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const gambarHtml = q => q.gambar ? `<img class="q-img" src="${esc(q.gambar)}" alt="${esc(q.gambar_alt || 'Gambar soal')}" loading="lazy">` : '';

/* Rumus: tulis \( ... \) atau \[ ... \] di teks soal/opsi/pembahasan. KaTeX dimuat hanya jika ada rumus. */
let katexP;
function loadKatex() {
  return katexP || (katexP = new Promise((ok, no) => {
    const v = '0.16.11', base = 'https://cdn.jsdelivr.net/npm/katex@' + v + '/dist/';
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'katex.min.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = base + 'katex.min.js'; s.onerror = no;
    s.onload = () => { const a = document.createElement('script'); a.src = base + 'contrib/auto-render.min.js'; a.onload = ok; a.onerror = no; document.head.appendChild(a); };
    document.head.appendChild(s);
  }));
}
function mathRender(el) {
  if (!el || !/\\\(|\\\[/.test(el.textContent)) return;
  loadKatex().then(() => window.renderMathInElement && window.renderMathInElement(el, {
    delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false
  })).catch(() => {});
}

/* Fokus dialog: masuk ke dialog, Tab berputar di dalamnya, fokus kembali saat ditutup */
let lastFocus = null;
function trapOpen() { lastFocus = document.activeElement; const d = portal.querySelector('[role=dialog]'); if (d) { d.tabIndex = -1; d.focus(); } }
function restoreFocus() { if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); lastFocus = null; }

/* Progres try out & riwayat (per perangkat) */
function saveExam() {
  if (S.view !== 'exam') return;
  store.set(KEY_EXAM, { j: S.jalur, paket: S.paket, ids: S.qs.map(q => q.id), ans: S.ans, doubt: S.doubt, i: S.i, endAt: S.endAt, total: S.total });
}
function resumeExam() {
  const sv = store.get(KEY_EXAM); if (!sv) return;
  const qs = sv.ids.map(id => BANK.find(q => q.id === id)).filter(Boolean);
  if (!qs.length || sv.endAt <= Date.now()) { store.del(KEY_EXAM); return renderExtras(); }
  Object.assign(S, { view: 'exam', jalur: sv.j, paket: sv.paket, qs, ans: sv.ans || {}, doubt: sv.doubt || {}, i: Math.min(sv.i || 0, qs.length - 1), endAt: sv.endAt, total: sv.total, navOpen: false, confirmOpen: false, result: null });
  clearInterval(S.timer); S.timer = setInterval(tick, 500); render();
}
function simpanRiwayat(r) {
  const t = Date.now(), maks = r.maksTotal || 0;
  const h = store.get(KEY_HIST) || [];
  h.push({ t, j: r.jalur, paket: S.paket, total: r.total, maks });
  store.set(KEY_HIST, h.slice(-20));
  if (FB_ON()) BSM_FB.riwayatAdd({ t, jalur: r.jalur, paket: String(S.paket), total: r.total, maks }).catch(e => console.warn('Riwayat belum tersimpan di server:', e.message));
}
/* Gabungkan riwayat server ke lokal (kunci: waktu t), lalu tampilkan */
function syncRiwayat() {
  if (!FB_ON()) return;
  BSM_FB.riwayatList().then(list => {
    if (!list.length) return;
    const h = store.get(KEY_HIST) || [], seen = new Set(h.map(x => x.t));
    list.forEach(x => { if (!seen.has(x.t)) h.push({ t: x.t, j: x.jalur, paket: x.paket, total: x.total, maks: x.maks }); });
    h.sort((a, b) => a.t - b.t); store.set(KEY_HIST, h.slice(-20)); renderExtras();
  }).catch(e => console.warn('Sinkron riwayat gagal:', e.message));
}
function renderExtras() {
  const sv = store.get(KEY_EXAM), left = sv ? Math.round((sv.endAt - Date.now()) / 1000) : 0;
  const valid = !!sv && left > 0 && Array.isArray(sv.ids) && sv.ids.every(id => BANK.some(q => q.id === id));
  if (sv && !valid) { store.del(KEY_EXAM); if (left <= 0) toast('Waktu try out sebelumnya sudah habis, progresnya dibuang.'); }
  $('#resumeBox').innerHTML = valid ? `<div class="card resume"><div><b>Try out belum selesai</b><span>${esc(sv.j)} · ${esc(paketLabel(sv.paket))} · sisa waktu ${fmt(left)}</span></div>
    <div class="grp"><button class="btn btn-primary btn-sm" type="button" data-action="resume">Lanjutkan</button><button class="btn btn-ghost btn-sm" type="button" data-action="dropResume">Buang</button></div></div>` : '';
  const h = store.get(KEY_HIST) || [];
  $('#riwayatBox').innerHTML = h.length ? `<h3 class="h-sec" style="margin:26px 0 10px">Riwayat terakhir (di perangkat ini)</h3><div class="card">${h.slice(-5).reverse().map(x =>
    `<div class="hist-row"><span>${new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · ${esc(x.j)} ${esc(paketLabel(x.paket))}</span><b>${nf(x.total)} <small>/ ${nf(x.maks)}</small></b></div>`).join('')}
    <button class="btn btn-ghost btn-sm" type="button" data-action="clearHist">Hapus riwayat</button></div>` : '';
}

/* =====================================================================
   HELPER
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 1 });
const fmt = sec => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const views = { home: $('#view-home'), page: $('#view-page'), exam: $('#view-exam'), result: $('#view-result') };
const siteNav = $('#siteNav');
const portal = $('#portal');

let BANK = [];
const S = { view: 'home', jalur: null, paket: 'ALL', qs: [], ans: {}, doubt: {}, i: 0, endAt: 0, total: 0, timer: null, navOpen: false, confirmOpen: false, result: null };

const subNama = (j, kode) => (SUBTES[j].find(s => s.kode === kode) || { nama: kode }).nama;
const menitDari = (j, n) => Math.ceil(n * JALUR[j].detikPerSoal / 60);
/* soal Latihan = soal tanpa field "tryout"; soal ber-tryout hanya muncul di etalase Try Out */
const soalDari = (j, kode) => BANK.filter(q => q.jalur === j && q.subtes === kode && !q.tryout);
const subtesInfo = j => SUBTES[j].map(s => { const n = soalDari(j, s.kode).length; return { ...s, n, menit: menitDari(j, n) }; });

/* ---------- Tema ---------- */
/* Ikon garis (SVG, mengikuti warna teks) menggantikan emoji */
const svgI = p => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  soal: svgI('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  waktu: svgI('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  subtes: svgI('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
  panah: svgI('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  jalur: {
    TKA: svgI('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>'),
    SNBT: svgI('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>'),
    CPNS: svgI('<path d="M3 21h18M2 10l10-6 10 6zM5 10v11M9.5 10v11M14.5 10v11M19 10v11"/>')
  }
};
const jalurTop = k => `<div class="jalur-top"><div class="jalur-ico">${IC.jalur[k]}</div><div><h3>${esc(JALUR[k].nama)}</h3><div class="jd">${esc(JALUR[k].judul)}</div></div></div>`;
const stat = (ico, val, lab) => `<div class="js">${IC[ico]}<b>${val}</b><span>${lab}</span></div>`;

const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const theme = () => document.documentElement.getAttribute('data-theme');
function syncThemeButtons() {
  const dark = theme() === 'dark';
  document.querySelectorAll('.theme-btn').forEach(b => { b.innerHTML = dark ? ICON_SUN + ' Light' : ICON_MOON + ' Dark'; });
}
function toggleTheme() {
  const t = theme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('bsm-theme', t); } catch (e) {}
  syncThemeButtons();
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
}

/* =====================================================================
   LOAD questions.json
   ===================================================================== */
function validateQuestions(list) {
  const ok = [];
  list.forEach((q, idx) => {
    const tag = '[questions.json #' + (idx + 1) + (q && q.id ? ' ' + q.id : '') + ']';
    if (!q || typeof q !== 'object') return console.warn(tag, 'bukan objek, dilewati');
    if (!q.id || !q.soal || !q.opsi || !q.kunci) return console.warn(tag, 'field wajib (id, soal, opsi, kunci) kurang, dilewati');
    if (!JALUR[q.jalur]) return console.warn(tag, 'jalur tidak dikenal:', q.jalur);
    if (!q.subtes || !SUBTES[q.jalur].some(s => s.kode === q.subtes)) return console.warn(tag, 'subtes tidak dikenal untuk ' + q.jalur + ':', q.subtes);
    if (q.opsi[q.kunci] === undefined) return console.warn(tag, 'kunci tidak ada di opsi, dilewati');
    q.topik = q.topik || subNama(q.jalur, q.subtes);
    q.kesulitan = ['mudah', 'sedang', 'sulit'].includes(q.kesulitan) ? q.kesulitan : 'sedang';
    q.pembahasan = q.pembahasan || '';
    q.langkah_ai = Array.isArray(q.langkah_ai) ? q.langkah_ai : [];
    q.gambar = typeof q.gambar === 'string' && GAMBAR_OK.test(q.gambar) ? q.gambar : '';
    q.tryout = typeof q.tryout === 'string' ? q.tryout.trim().slice(0, 80) : '';
    ok.push(q);
  });
  return ok;
}

function showLoadError(err) {
  const box = $('#loadError');
  const isFile = location.protocol === 'file:';
  const isJson = err instanceof SyntaxError;
  let judul, isi;
  if (isFile) {
    judul = 'Halaman dibuka lewat file://';
    isi = `<p>Browser memblokir pembacaan <code>questions.json</code> kalau halaman dibuka langsung dari folder. Jalankan lewat server lokal atau deploy dulu:</p>
      <ul><li>VS Code: klik kanan <code>index.html</code> lalu <b>Open with Live Server</b></li>
      <li>Terminal: <code>npx serve</code> di dalam folder proyek</li>
      <li>Atau deploy ke Vercel</li></ul>`;
  } else if (isJson) {
    judul = 'Format questions.json tidak valid';
    isi = `<p>File berhasil dibuka tetapi isinya tidak bisa dibaca. Biasanya karena koma yang kurang/lebih atau tanda kutip yang tidak ditutup.</p><p><code>${esc(err.message)}</code></p>`;
  } else {
    judul = 'Gagal memuat bank soal';
    isi = `<p>Pastikan file <code>${DATA_URL}</code> ada di folder yang sama dengan <code>index.html</code> dan koneksi lancar.</p><p><code>${esc(err.message || err)}</code></p>`;
  }
  $('#loadingMsg').hidden = true;
  box.innerHTML = `<h3>${judul}</h3>${isi}<button class="btn btn-primary btn-sm" type="button" data-action="reload">Coba Lagi</button>`;
  box.hidden = false;
  $('#jalurGrid').innerHTML = '';
}

async function loadQuestions() {
  $('#loadingMsg').hidden = false;
  $('#loadError').hidden = true;
  try {
    let data = null;
    if (FB_ON()) {
      try { data = await BSM_FB.soalLive(); } catch (e) { console.warn('Firestore gagal, memakai questions.json:', e); }
      if (data && !data.length) data = null; // koleksi masih kosong (belum di-seed)
    }
    if (!data) {
      const res = await fetch(DATA_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status + ' saat membuka ' + DATA_URL);
      data = await res.json();
    }
    BANK = validateQuestions(Array.isArray(data) ? data : (data.soal || []));
    if (!BANK.length) throw new Error('Tidak ada soal yang valid di ' + DATA_URL + ' (lihat console untuk detail).');
    $('#loadingMsg').hidden = true;
    renderHome(); renderExtras(); route(); syncRiwayat();
  } catch (err) {
    console.error(err);
    showLoadError(err);
  }
}

/* =====================================================================
   BERANDA & PILIH SUBTES
   ===================================================================== */
function renderHome() {
  $('#jalurGrid').innerHTML = Object.keys(JALUR).map(k => {
    const j = JALUR[k], info = subtesInfo(k), n = BANK.filter(q => q.jalur === k && !q.tryout).length;
    const tersedia = info.filter(s => s.n > 0).length;
    return `
    <article class="card jalur-card">
      ${jalurTop(k)}
      <p>${esc(j.desk)}</p>
      <div class="jstats">${stat('soal', n, 'Soal')}${stat('waktu', menitDari(k, n), 'Menit')}${stat('subtes', tersedia + '/' + info.length, 'Subtes')}</div>
      <a class="btn btn-primary" href="#/jalur/${k}">Buka laman ${esc(j.nama)} ${IC.panah}</a>
    </article>`;
  }).join('');
}

function openSubtes(j) {
  const info = subtesInfo(j);
  const totalN = info.reduce((a, s) => a + s.n, 0);
  const rows = info.map(s => s.n
    ? `<button class="subtes-row" type="button" data-action="startSubtes" data-j="${j}" data-s="${s.kode}">
         <span class="l"><span class="kd">${esc(s.kode)}</span><span class="nm">${esc(s.nama)}</span></span>
         <span class="mt">${s.n} soal<br>${s.menit} menit</span></button>`
    : `<button class="subtes-row" type="button" disabled aria-disabled="true">
         <span class="l"><span class="kd">${esc(s.kode)}</span><span class="nm">${esc(s.nama)}</span></span>
         <span class="chip">Segera hadir</span></button>`).join('');
  portal.innerHTML = `
  <div class="overlay" data-action="closeModal"><div class="sheet" role="dialog" aria-modal="true" aria-label="Pilih subtes ${esc(j)}">
    <h3>Pilih Subtes ${esc(JALUR[j].nama)}</h3>
    <p class="sub">Kerjakan satu subtes dulu, atau ambil paket lengkap.</p>
    <button class="subtes-row all" type="button" data-action="startSubtes" data-j="${j}" data-s="ALL" ${totalN ? '' : 'disabled'}>
      <span class="l"><span class="kd">ALL</span><span class="nm">Paket Lengkap / Semua Subtes</span></span>
      <span class="mt">${totalN} soal<br>${menitDari(j, totalN)} menit</span></button>
    <div class="subtes-sep">Atau pilih satu subtes</div>
    ${rows}
    <div class="sheet-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="closeModal">Batal</button></div>
  </div></div>`;
  trapOpen();
}
const closeModal = () => { portal.innerHTML = ''; restoreFocus(); };

/* =====================================================================
   PENGERJAAN
   ===================================================================== */
function startExam(j, kode) {
  const info = subtesInfo(j).filter(s => s.n > 0);
  const pilih = kode === 'ALL' ? info : info.filter(s => s.kode === kode);
  if (!pilih.length) { toast('Soal untuk pilihan ini belum tersedia.'); return; }
  const qs = pilih.flatMap(s => acak(soalDari(j, s.kode)));
  closeModal();
  Object.assign(S, { view: 'exam', jalur: j, paket: kode, qs, ans: {}, doubt: {}, i: 0, navOpen: false, confirmOpen: false, result: null });
  S.total = qs.length * JALUR[j].detikPerSoal;
  S.endAt = Date.now() + S.total * 1000;
  clearInterval(S.timer);
  S.timer = setInterval(tick, 500);
  render();
}

function Exam() {
  const q = S.qs[S.i], n = S.qs.length;
  const left = Math.max(0, Math.round((S.endAt - Date.now()) / 1000));
  const sel = S.ans[q.id];
  const last = S.i === n - 1;
  const opts = LETTERS.filter(l => q.opsi[l] !== undefined).map(l => `
    <button class="opt ${sel === l ? 'sel' : ''}" type="button" data-action="pick" data-k="${l}" aria-pressed="${sel === l}">
      <span class="k">${l}</span><span class="t">${esc(q.opsi[l])}</span>
    </button>`).join('');
  const nums = S.qs.map((x, idx) => {
    const c = [S.ans[x.id] ? 'done' : '', S.doubt[x.id] ? 'doubt' : '', idx === S.i ? 'cur' : ''].join(' ');
    return `<button class="num ${c}" type="button" data-action="goto" data-i="${idx}" aria-label="Soal ${idx + 1}">${idx + 1}</button>`;
  }).join('');
  const sheet = S.navOpen ? `
    <div class="overlay" data-action="closeNav"><div class="sheet" role="dialog" aria-modal="true" aria-label="Navigasi soal">
      <h3>Navigasi Soal</h3><p class="sub">Ketuk nomor untuk lompat ke soal.</p>
      <div class="legend"><span><i class="a"></i>Terjawab</span><span><i class="b"></i>Ragu-ragu</span><span><i></i>Belum</span></div>
      <div class="nums">${nums}</div>
      <div class="sheet-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="closeNav">Tutup</button><button class="btn btn-primary btn-sm" type="button" data-action="finish">Selesai &amp; Lihat Skor</button></div>
    </div></div>` : '';
  const kosong = S.qs.filter(x => !S.ans[x.id]).length, ragu = S.qs.filter(x => S.doubt[x.id]).length;
  const confirm = S.confirmOpen ? `
    <div class="overlay"><div class="sheet" role="alertdialog" aria-modal="true">
      <h3>Selesaikan try out?</h3>
      <p class="sub">${kosong ? `Masih ada <b>${kosong}</b> soal belum dijawab. ` : 'Semua soal sudah dijawab. '}${ragu ? `Ada <b>${ragu}</b> soal bertanda ragu-ragu.` : ''}</p>
      <div class="sheet-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="cancelFinish">Lanjut Mengerjakan</button><button class="btn btn-primary btn-sm" type="button" data-action="confirmFinish">Ya, Selesai</button></div>
    </div></div>` : '';
  const badge = JALUR[S.jalur].nama + ' · ' + paketLabel(S.paket);
  return `
  <header class="exam-head">
    <div class="wrap">
      <div class="eh-left"><span class="eh-badge">${esc(badge)}</span><span class="eh-prog">${S.i + 1} <span>/ ${n}</span></span></div>
      <div class="eh-right">
        <span class="timer ${left <= 60 ? 'low' : ''}" aria-label="Sisa waktu">${IC.waktu} <span id="timer">${fmt(left)}</span></span>
        <button class="btn btn-ghost btn-sm" type="button" data-action="openNav">Nomor</button>
        <button class="theme-btn" type="button" data-action="theme" aria-label="Ganti mode tampilan"></button>
      </div>
    </div>
    <div class="progress"><i style="width:${((S.i + 1) / n) * 100}%"></i></div>
  </header>
  <main class="wrap narrow">
    <section class="card q-card">
      <div class="q-top">
        <span class="chip">${esc(subNama(S.jalur, q.subtes))}</span>
        <span class="chip">${esc(q.topik)}</span>
        <span class="chip ${q.kesulitan === 'mudah' ? 'ok' : q.kesulitan === 'sulit' ? 'bad' : 'warn'}">${esc(q.kesulitan)}</span>
        ${S.doubt[q.id] ? '<span class="chip warn">Ragu-ragu</span>' : ''}
      </div>
      <p class="q-text">${esc(q.soal)}</p>${gambarHtml(q)}
      <div class="opts" role="group" aria-label="Pilihan jawaban">${opts}</div>
    </section>
    <div class="actions">
      <div class="grp">
        <button class="btn btn-ghost" type="button" data-action="prev" ${S.i === 0 ? 'disabled' : ''}>← Sebelumnya</button>
        <button class="btn btn-ghost btn-doubt ${S.doubt[q.id] ? 'on' : ''}" type="button" data-action="doubt">${S.doubt[q.id] ? '⚑ Batalkan Ragu' : '⚐ Ragu-ragu'}</button>
      </div>
      <div class="grp">
        ${last ? '' : '<button class="btn btn-primary" type="button" data-action="next">Berikutnya →</button>'}
        <button class="btn ${last ? 'btn-primary' : 'btn-ghost'}" type="button" data-action="finish">Selesai &amp; Lihat Skor</button>
      </div>
    </div>
  </main>
  ${sheet}${confirm}`;
}

function tick() {
  const left = Math.max(0, Math.round((S.endAt - Date.now()) / 1000));
  const el = $('#timer');
  if (el) { el.textContent = fmt(left); el.closest('.timer').classList.toggle('low', left <= 60); }
  if (left <= 0) { toast('Waktu habis! Jawabanmu dikumpulkan otomatis.'); finishExam(); }
}

/* =====================================================================
   PENILAIAN
   - SNBT : 0-1000, bobot kesulitan (simulasi mandiri), akhir = rata-rata subtes
   - TKA  : 0-100 per subtes, akhir = rata-rata subtes
   - CPNS : TWK/TIU benar +5; TKP bobot 1-5 per opsi (skor_opsi); ada ambang batas
   ===================================================================== */
const isTKP = q => q.jalur === 'CPNS' && q.skor_opsi && typeof q.skor_opsi === 'object';
const bestTKP = q => Math.max(...Object.values(q.skor_opsi));
const round1 = n => Math.round(n * 10) / 10;

function poinSoal(q, a) {
  if (!a) return 0;
  if (isTKP(q)) return q.skor_opsi[a] || 0;
  return a === q.kunci ? SKD.poinBenar : 0;
}
function statusSoal(q, a) {
  if (!a) return 'kosong';
  const benar = isTKP(q) ? q.skor_opsi[a] === bestTKP(q) : a === q.kunci;
  return benar ? 'benar' : 'salah';
}

function computeResult() {
  const j = S.jalur, subs = [], topik = {};
  let B = 0, Sl = 0, K = 0;
  SUBTES[j].forEach(s => {
    const items = S.qs.filter(q => q.subtes === s.kode);
    if (!items.length) return;
    let benar = 0, salah = 0, kosong = 0, poin = 0, maks = 0, bobotB = 0, bobotT = 0;
    const rows = [];
    items.forEach(q => {
      const a = S.ans[q.id];
      const t = topik[q.topik] = topik[q.topik] || { benar: 0, total: 0 };
      t.total++;
      maks += isTKP(q) ? bestTKP(q) : SKD.poinBenar;
      poin += poinSoal(q, a);
      const st = statusSoal(q, a);
      if (st === 'benar') { benar++; t.benar++; } else if (st === 'salah') salah++; else kosong++;
      rows.push(irtButir(q, st === 'benar'));
      const w = (B_KESULITAN[q.kesulitan] ?? 0) + 2; bobotT += w; if (st === 'benar') bobotB += w;
    });
    const n = items.length;
    const row = { kode: s.kode, nama: s.nama, n, benar, salah, kosong };
    if (IRT[j]) {
      const c = IRT[j], irtPenuh = n >= IRT_MIN_SOAL;
      row.metode = irtPenuh ? 'IRT' : 'proporsi';
      row.skor = irtPenuh ? irtSkor(j, irtTheta(rows)) : Math.round(c.min + (c.max - c.min) * bobotB / bobotT);
      row.maks = c.max; row.min = c.min;
    }
    else {
      row.skor = poin; row.maks = maks;
      if (SKD.ambang[s.kode]) {
        row.ambang = Math.ceil(SKD.ambang[s.kode] * maks / SKD.maksResmi[s.kode]);
        row.lulus = poin >= row.ambang;
      }
    }
    B += benar; Sl += salah; K += kosong;
    subs.push(row);
  });
  const r = { jalur: j, subs, topik, benar: B, salah: Sl, kosong: K, used: 0, minTotal: 0 };
  if (IRT[j]) { r.total = Math.round(subs.reduce((a, x) => a + x.skor, 0) / subs.length); r.maksTotal = IRT[j].max; r.minTotal = IRT[j].min; }
  else {
    r.total = subs.reduce((a, x) => a + x.skor, 0);
    r.maksTotal = subs.reduce((a, x) => a + x.maks, 0);
    r.lengkap = ['TWK', 'TIU', 'TKP'].every(k => subs.some(x => x.kode === k));
    r.lulusSemua = r.lengkap && subs.every(x => x.lulus);
  }
  return r;
}

function finishExam() {
  clearInterval(S.timer);
  S.result = computeResult();
  S.result.used = Math.min(S.total, Math.round((Date.now() - (S.endAt - S.total * 1000)) / 1000));
  store.del(KEY_EXAM); simpanRiwayat(S.result); try { belajarSimpan(); } catch (e) { console.warn(e); }
  Object.assign(S, { view: 'result', navOpen: false, confirmOpen: false });
  render();
}

/* =====================================================================
   HASIL & PEMBAHASAN
   ===================================================================== */
function catatanPenilaian(j) {
  if (j === 'SNBT') return `<b>Simulasi skor IRT (200–1000).</b> Skor tiap subtes dihitung dari kemampuan (theta) yang diestimasi dari pola jawabanmu dan tingkat kesulitan tiap soal, jadi soal sulit yang benar bernilai lebih tinggi. Salah dan kosong sama-sama tidak mengurangi skor (tanpa nilai minus). Skor akhir adalah rata-rata subtes yang kamu kerjakan. Ini bukan skor resmi UTBK-SNBT, Subtes dengan kurang dari ${IRT_MIN_SOAL} soal memakai proporsi jawaban benar berbobot kesulitan pada skala yang sama (jawaban kosong = skor terendah); IRT penuh dipakai mulai ${IRT_MIN_SOAL} soal per subtes.`;
  if (j === 'TKA') return `<b>Simulasi skor IRT (200–800, titik acuan 500).</b> Skor tiap subtes dihitung dari kemampuan (theta) yang diestimasi dari pola jawabanmu dan tingkat kesulitan tiap soal. Salah dan kosong sama-sama tidak mengurangi skor (tanpa nilai minus). Nilai akhir adalah rata-rata subtes yang dikerjakan. Ini bukan skor resmi, Subtes dengan kurang dari ${IRT_MIN_SOAL} soal memakai proporsi jawaban benar berbobot kesulitan pada skala yang sama (jawaban kosong = skor terendah); IRT penuh dipakai mulai ${IRT_MIN_SOAL} soal per subtes.`;
  return `<b>Cara penilaian SKD.</b> Skor tetap per soal: TWK &amp; TIU benar +${SKD.poinBenar}, TKP 1–5 sesuai opsi yang dipilih. Salah atau kosong bernilai 0, tidak ada nilai minus. Skor maksimum SKD penuh adalah 550 (TWK ${SKD.maksResmi.TWK}, TIU ${SKD.maksResmi.TIU}, TKP ${SKD.maksResmi.TKP}); paket demo ini lebih pendek sehingga skor maksimumnya lebih kecil. Ambang batas simulasi diskalakan proporsional dari acuan SKD (TWK ${SKD.ambang.TWK}, TIU ${SKD.ambang.TIU}, TKP ${SKD.ambang.TKP}). Angka resmi bisa berbeda tiap seleksi. Pada ringkasan Benar/Salah, TKP dihitung benar jika memilih opsi bernilai 5.`;
}

function Result() {
  const r = S.result, j = r.jalur;
  const paketNama = S.paket === 'ALL' ? 'Paket Lengkap' : S.paket.startsWith('TO::') ? S.paket.slice(4) : subNama(j, S.paket);
  const lo = r.minTotal || 0, pct = r.maksTotal > lo ? (r.total - lo) / (r.maksTotal - lo) * 100 : 0;
  const msg = pct >= 80 ? 'Mantap, pertahankan!' : pct >= 60 ? 'Cukup baik, tinggal sedikit lagi.' : 'Tetap semangat, pembahasan di bawah akan membantu.';
  const dari = 'dari ' + (j === 'CPNS' ? r.maksTotal : IRT[j].max);

  let banner = '';
  if (j === 'CPNS') {
    banner = !r.lengkap
      ? `<div class="card status warn"><div><b>Status akhir belum bisa ditentukan</b>Kerjakan ketiga subtes (TWK, TIU, TKP) lewat Paket Lengkap untuk melihat status ambang batas keseluruhan.</div></div>`
      : r.lulusSemua
        ? `<div class="card status ok"><div><b>✓ Memenuhi ambang batas (simulasi)</b>Skor setiap subtes mencapai ambang batas. Total skor: ${r.total} dari ${r.maksTotal}.</div></div>`
        : `<div class="card status bad"><div><b>Belum memenuhi ambang batas (simulasi)</b>Minimal satu subtes masih di bawah ambang batas. Cek rincian per subtes di bawah.</div></div>`;
  }

  const subCards = r.subs.map(s => {
    const lo = s.min || 0, pctS = s.maks > lo ? (s.skor - lo) / (s.maks - lo) * 100 : 0;
    const status = s.ambang !== undefined
      ? `<span class="chip ${s.lulus ? 'ok' : 'bad'}">${s.lulus ? 'Lulus ambang batas' : 'Di bawah ambang batas'}</span>` : '';
    const ambang = s.ambang !== undefined ? `<span>Ambang batas simulasi: ≥ ${s.ambang}</span>` : `<span>${s.kosong} kosong</span>`;
    return `
    <article class="card sub-score">
      <div class="hd"><div class="nm">${esc(s.nama)}<div style="font-size:.74rem;color:var(--muted);font-weight:600">${esc(s.kode)}</div></div>${status}</div>
      <div class="sc">${nf(s.skor)} <small>/ ${nf(s.maks)}</small></div>
      <div class="bar"><i style="width:${pctS}%"></i></div>
      <div class="ft"><span>${s.benar}/${s.n} benar</span>${ambang}</div>
    </article>`;
  }).join('');

  const topik = Object.entries(r.topik).map(([t, v]) => `
    <div class="topic-row"><div class="top"><div>${esc(t)}</div><span>${v.benar}/${v.total} benar</span></div>
    <div class="bar"><i style="width:${v.total ? v.benar / v.total * 100 : 0}%"></i></div></div>`).join('');

  const review = S.qs.map((q, idx) => {
    const a = S.ans[q.id], st = statusSoal(q, a), tkp = isTKP(q);
    let chip;
    if (j === 'CPNS') {
      const p = poinSoal(q, a);
      chip = `<span class="chip ${st === 'benar' ? 'ok' : st === 'salah' ? 'bad' : 'warn'}">${tkp ? 'Skor ' + p : (st === 'benar' ? 'Benar +' + p : st === 'salah' ? 'Salah 0' : 'Kosong 0')}</span>`;
    } else {
      chip = `<span class="chip ${st === 'benar' ? 'ok' : st === 'salah' ? 'bad' : 'warn'}">${st === 'benar' ? 'Benar' : st === 'salah' ? 'Salah' : 'Kosong'}</span>`;
    }
    const opts = LETTERS.filter(l => q.opsi[l] !== undefined).map(l => {
      const cls = l === q.kunci ? 'correct' : (l === a ? 'wrong' : '');
      const parts = [];
      if (l === a) parts.push('Jawabanmu');
      if (l === q.kunci) parts.push(tkp ? 'Terbaik' : 'Kunci');
      if (tkp) parts.push('+' + (q.skor_opsi[l] ?? 0));
      return `<div class="opt static ${cls}"><span class="k">${l}</span><span class="t">${esc(q.opsi[l])}</span>${parts.length ? `<span class="lbl">${parts.join(' · ')}</span>` : ''}</div>`;
    }).join('');
    return `
    <article class="card review">
      <div class="q-top"><span class="chip">No. ${idx + 1}</span><span class="chip">${esc(q.subtes)}</span><span class="chip">${esc(q.topik)}</span>${chip}</div>
      <p class="q-text">${esc(q.soal)}</p>${gambarHtml(q)}
      <div class="opts">${opts}</div>
      <p style="font-size:.84rem;color:var(--muted);margin-bottom:8px">Jawabanmu: <b>${a || '—'}</b> · ${tkp ? 'Opsi terbaik' : 'Kunci'}: <b>${q.kunci}</b></p>
      <div class="expl"><b>Pembahasan</b>${esc(q.pembahasan || 'Pembahasan belum tersedia.')}</div>
      <div class="rev-actions">
        <button class="btn btn-primary btn-sm" type="button" data-action="wb" data-id="${esc(q.id)}">✎ Jelaskan di Papan Tulis AI</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="report" data-id="${esc(q.id)}">⚑ Laporkan Soal</button>
      </div>
    </article>`;
  }).join('');

  return `
  <main class="wrap narrow">
    <section class="res-hero">
      <div class="ring" id="ring" style="--p:0"><div><b>${nf(r.total)}</b><small>${dari}</small></div></div>
      <h2>Hasil Try Out ${esc(JALUR[j].nama)} · ${esc(paketNama)}</h2>
      <p>${msg}<br>Waktu pengerjaan: ${fmt(r.used)}</p>
    </section>
    ${banner}
    <section class="stats">
      <div class="card stat ok"><b>${r.benar}</b><span>Benar</span></div>
      <div class="card stat bad"><b>${r.salah}</b><span>Salah</span></div>
      <div class="card stat"><b>${r.kosong}</b><span>Kosong</span></div>
    </section>
    <h3 class="h-sec">Rincian per subtes</h3>
    <section class="sub-grid">${subCards}</section>
    <div class="card note-card">${catatanPenilaian(j)}</div>
    <h3 class="h-sec">Ketepatan per topik</h3>
    <section class="card topic">${topik}</section>
    <h3 class="h-sec">Pembahasan (${S.qs.length} soal)</h3>
    ${review}
    <div class="res-cta">
      <button class="btn btn-primary" type="button" data-action="retry">Ulangi Try Out</button>
      <button class="btn btn-ghost" type="button" data-action="otherSubtes">Pilih Subtes Lain</button>
      <button class="btn btn-ghost" type="button" data-action="home">Kembali ke Beranda</button>
    </div>
  </main>`;
}

/* =====================================================================
   PAPAN TULIS AI (simulasi dari field langkah_ai)
   ===================================================================== */
let boardTok = 0, boardSkip = false, askTok = 0;
const sleep = ms => new Promise(r => setTimeout(r, boardSkip || reduceMotion ? 0 : ms));
const TAG = { rumus: 'Rumus / Konsep', coretan: 'Coretan', kesimpulan: 'Kesimpulan' };
const TIPE_VALID = ['langkah', 'rumus', 'coretan', 'kesimpulan'];

function openBoard(id) {
  const q = BANK.find(x => x.id === id); if (!q) return;
  hentikanSuara();
  portal.innerHTML = `
  <div class="overlay" id="boardOv"><div class="board-modal" role="dialog" aria-modal="true" aria-label="Papan Tulis AI">
    <div class="board-bar">
      <div><b>✎ Papan Tulis AI</b><small>${esc(q.id)} · ${esc(q.topik)} · simulasi demo</small></div>
      <div class="grp">
        <button class="board-btn" type="button" data-action="wbSkip">Lewati</button>
        <button class="board-btn" type="button" data-action="wbReplay" data-id="${esc(q.id)}">Ulangi</button>
        <button class="board-btn" type="button" data-action="wbClose">Tutup ✕</button>
      </div>
    </div>
    <div class="board-body" id="boardBody"></div>
    <div class="voice-bar">
      <button class="mascot-box" type="button" data-action="mascotPoke" aria-label="Colek Milo">${MASKOT_SVG}</button>
      <div class="voice-info">
        <div class="m-bubble" id="mBubble" role="status" aria-live="polite" hidden></div>
        ${FB_ON() ? `<button class="btn btn-primary btn-sm ask-cta" type="button" data-action="tanyaMilo" data-id="${esc(q.id)}">Tanya Bromilo?</button>` : ''}
      </div>
    </div>
  </div></div>`;
  document.body.style.overflow = 'hidden';
  trapOpen();
  setState('idle');
  sapaMaskot(q);
  playBoard(q);
}
function closeBoard() { boardTok++; askTok++; hentikanSuara(); mascotStop(); Suara.state = 'idle'; portal.innerHTML = ''; document.body.style.overflow = ''; restoreFocus(); }

/* =====================================================================
   JAWABAN TANYA AI: teks polos + sketsa coretan + suara (TTS/rekam) + maskot
   Model hanya mengirim DATA (teks dan daftar bentuk). Semua elemen SVG dibuat di sini
   lewat whitelist tag dan atribut, tidak pernah memakai innerHTML dari model.
   ===================================================================== */
const stripMd = s => String(s == null ? '' : s)
  .replace(/```[a-z]*\n?/gi, '').replace(/\*\*|__|`/g, '')
  .replace(/\*(\S[^*\n]*?)\*/g, '$1')
  .replace(/^\s{0,3}#{1,6}\s*/gm, '').replace(/^\s*[*•]\s+/gm, '- ');
const NUM = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v * 10) / 10)) : 0; };
const WARNA = ['ink', 'merah', 'hijau', 'biru', 'kuning'];
const PATH_OK = /^[MmLlHhVvCcSsQqTtZz0-9\s,.\-]+$/;
const EMOSI = ['netral', 'senang', 'sedih', 'kesal', 'marah', 'kaget', 'bingung', 'bangga', 'semangat', 'malu', 'ngantuk'];
const GERAK = ['diam', 'melambai', 'mengangguk', 'menggeleng', 'melompat', 'menunjuk'];
const pilihE = (v, d) => { v = String(v == null ? '' : v).toLowerCase().trim(); return EMOSI.includes(v) ? v : d; };
const pilihG = (v, d) => { v = String(v == null ? '' : v).toLowerCase().trim(); return GERAK.includes(v) ? v : d; };

function cleanSteps(arr) {
  const out = [];
  for (const st of (Array.isArray(arr) ? arr : []).slice(0, 8)) {
    if (!st || typeof st !== 'object') continue;
    const tipe = TIPE_VALID.includes(st.tipe) ? st.tipe : 'langkah';
    const teks = stripMd(st.teks).trim().slice(0, 700);
    if (teks) out.push({ tipe, teks, emosi: pilihE(st.emosi, ''), gerak: pilihG(st.gerak, '') });
  }
  return out;
}
function cleanPath(d) {
  d = String(d == null ? '' : d).trim().slice(0, 600);
  if (!d || !/^[Mm]/.test(d) || !PATH_OK.test(d)) return '';
  const angka = d.match(/-?\d*\.?\d+/g) || [];
  if (angka.length > 90 || angka.some(n => Math.abs(Number(n)) > 1000)) return '';
  return d.replace(/\s+/g, ' ');
}
function cleanSketch(sk) {
  const arr = Array.isArray(sk) ? sk : sk && sk.items;
  const items = [];
  for (const it of (Array.isArray(arr) ? arr : []).slice(0, 40)) {
    if (!it || typeof it !== 'object') continue;
    const kind = String(it.kind || it.t || '');
    const X = k => NUM(it[k], 0, 600), Y = k => NUM(it[k], 0, 320);
    const warna = WARNA.includes(it.warna) ? it.warna : 'ink';
    const label = stripMd(it.label).replace(/\s+/g, ' ').trim().slice(0, 30);
    switch (kind) {
      case 'path': { const d = cleanPath(it.d); if (d) items.push({ kind, d, label, warna }); break; }
      case 'line': case 'arrow': items.push({ kind, x: X('x'), y: Y('y'), x2: X('x2'), y2: Y('y2'), label, warna }); break;
      case 'circle': { const r = NUM(it.r, 2, 160); if (r >= 2) items.push({ kind, x: X('x'), y: Y('y'), r, label, warna }); break; }
      case 'ellipse': { const rx = NUM(it.rx, 2, 300), ry = NUM(it.ry, 2, 160); if (rx >= 2 && ry >= 2) items.push({ kind, x: X('x'), y: Y('y'), rx, ry, label, warna }); break; }
      case 'text': { const text = stripMd(it.text).replace(/\s+/g, ' ').trim().slice(0, 30); if (text) items.push({ kind, x: X('x'), y: Y('y'), text, label: '', warna }); break; }
    }
  }
  return items;
}
function cleanAudio(a) {
  if (!a || typeof a !== 'object') return null;
  const mime = String(a.mime || '');
  if (!/^audio\/(wav|x-wav|mpeg|mp3|ogg)$/.test(mime)) return null;
  const data = String(a.data || '');
  if (!data || data.length > 4000000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return null;
  return { mime, data };
}

/* ---------- Ucapan: bersihkan simbol supaya enak dibacakan ---------- */
const bersihUcap = t => stripMd(t)
  .replace(/×/g, ' kali ').replace(/÷/g, ' dibagi ').replace(/=/g, ' sama dengan ').replace(/\+/g, ' tambah ')
  .replace(/(\d)\s*[-−]\s*(\d)/g, '$1 kurang $2').replace(/²/g, ' kuadrat').replace(/³/g, ' pangkat tiga')
  .replace(/√/g, ' akar ').replace(/%/g, ' persen').replace(/\s*[\r\n]+\s*/g, '. ')
  .replace(/[<>*_#`~^|{}[\]]/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 900);
function jawabanDariServer(r) {
  let steps = cleanSteps(r && (r.steps || r.langkah));
  if (!steps.length) { const p = stripMd(r && r.jawaban || '').trim(); steps = [{ tipe: 'langkah', teks: p || 'Tidak ada jawaban.' }]; }
  const speech = bersihUcap(r && r.speech) || bersihUcap(steps.filter(s => s.tipe !== 'coretan').map(s => s.teks).join('. '));
  return {
    steps, sketch: cleanSketch(r && r.sketch), speech, audio: cleanAudio(r && r.audio),
    emosi: pilihE(r && r.emosi, 'netral'), gerak: pilihG(r && r.gerak, 'diam'),
    reaksi: stripMd((r && r.reaksi) || '').replace(/\s+/g, ' ').trim().slice(0, 60)
  };
}
function narasiPelajaran(q) {
  const l = (q.langkah_ai || []).filter(s => s && s.tipe !== 'coretan').map(s => s.teks).join('. ');
  return bersihUcap(l || q.pembahasan || '');
}

/* ---------- Sketsa: SVG dibuat dari whitelist, digambar bertahap (stroke-dashoffset) ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; }
function pathBox(d) {
  const n = (d.match(/-?\d*\.?\d+/g) || []).map(Number);
  if (/[HhVvSsTt]/.test(d) || n.length < 4) return { cx: n[0] || 0, by: (n[1] || 0) + 20 };
  const xs = [], ys = [];
  for (let i = 0; i + 1 < n.length; i += 2) { xs.push(n[i]); ys.push(n[i + 1]); }
  return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, by: Math.max(...ys) + 22 };
}
function drawSketch(host, items, instant) {
  host.textContent = '';
  const svg = svgEl('svg', { viewBox: '-10 -10 620 340', class: 'sketch', role: 'img', 'aria-label': 'Sketsa papan tulis' });
  host.appendChild(svg);
  const els = [];
  const add = (el, warna, kind) => { el.setAttribute('class', 'sk ' + kind + ' w-' + warna); svg.appendChild(el); els.push(el); return el; };
  const lbl = (txt, x, y, warna) => { if (!txt) return; const t = svgEl('text', { x: NUM(x, -10, 610), y: NUM(y, 0, 330) }); t.textContent = txt; add(t, warna, 'txt lbl'); };
  for (const it of items) {
    const w = it.warna;
    switch (it.kind) {
      case 'path': { add(svgEl('path', { d: it.d }), w, 'stroke'); const b = pathBox(it.d); lbl(it.label, b.cx, b.by, w); break; }
      case 'line': add(svgEl('line', { x1: it.x, y1: it.y, x2: it.x2, y2: it.y2 }), w, 'stroke'); lbl(it.label, (it.x + it.x2) / 2, Math.min(it.y, it.y2) - 10 + Math.abs(it.y2 - it.y) / 2, w); break;
      case 'arrow': {
        add(svgEl('line', { x1: it.x, y1: it.y, x2: it.x2, y2: it.y2 }), w, 'stroke');
        const a = Math.atan2(it.y2 - it.y, it.x2 - it.x), L = 14;
        const p = k => (it.x2 - L * Math.cos(a + k)).toFixed(1) + ' ' + (it.y2 - L * Math.sin(a + k)).toFixed(1);
        add(svgEl('path', { d: `M${p(0.45)}L${it.x2} ${it.y2}L${p(-0.45)}` }), w, 'stroke');
        lbl(it.label, (it.x + it.x2) / 2, (it.y + it.y2) / 2 - 12, w); break;
      }
      case 'circle': add(svgEl('circle', { cx: it.x, cy: it.y, r: it.r }), w, 'stroke'); lbl(it.label, it.x, it.y + it.r + 24, w); break;
      case 'ellipse': add(svgEl('ellipse', { cx: it.x, cy: it.y, rx: it.rx, ry: it.ry }), w, 'stroke'); lbl(it.label, it.x, it.y + it.ry + 24, w); break;
      case 'text': { const t = svgEl('text', { x: it.x, y: it.y }); t.textContent = it.text; add(t, w, 'txt'); break; }
    }
  }
  if (instant || reduceMotion) return;
  // jadwal goresan: garis digambar bertahap, teks muncul perlahan
  const plan = els.map(el => {
    let len = 0;
    if (el.classList.contains('stroke') && typeof el.getTotalLength === 'function') { try { len = el.getTotalLength(); } catch (e) { len = 0; } }
    return { el, len, dur: len > 0 ? Math.min(1100, Math.max(320, len * 5)) : 380 };
  });
  let total = plan.reduce((s, p) => s + p.dur * 0.85, 0);
  const k = total > 9000 ? 9000 / total : 1;
  let at = 0;
  for (const p of plan) {
    const dur = Math.round(p.dur * k), start = Math.round(at);
    at += dur * 0.85;
    if (p.len > 0) { p.el.style.strokeDasharray = p.len; p.el.style.strokeDashoffset = p.len; p.el.style.transition = `stroke-dashoffset ${dur}ms ease-out ${start}ms`; p.dur2 = dur; p.start = start; }
    else { p.el.style.opacity = 0; p.el.style.transition = `opacity ${dur}ms ease ${start}ms`; }
  }
  svg.getBoundingClientRect(); // paksa reflow supaya transisi jalan
  for (const p of plan) { if (p.len > 0) p.el.style.strokeDashoffset = 0; else p.el.style.opacity = 1; }
  setTimeout(() => { for (const p of plan) { p.el.style.strokeDasharray = ''; p.el.style.strokeDashoffset = ''; p.el.style.transition = ''; p.el.style.opacity = ''; } }, at + 1300);
}
function selesaiSketsa() {
  document.querySelectorAll('#portal .sketch .sk').forEach(el => { el.style.transition = 'none'; el.style.strokeDashoffset = '0'; el.style.opacity = '1'; });
}

/* ---------- Suara: selalu menyala. Utama = Gemini TTS dari server (ekspresif, potongan paralel);
   cadangan = Web Speech id-ID dengan nada per kalimat. Mikrofon selalu mendengar di halaman Milo. ---------- */
const SPEECH_OK = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const Suara = { state: 'idle', tok: 0, audio: null, endCb: null, ctx: null, ana: null, buf: null, level: 0, lastBoundary: 0, raf: 0, endAt: 0 };
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
function setMouth(v) { const m = mascotEl(); if (m) m.style.setProperty('--m', Number(v).toFixed(2)); }
function updVoiceUI() { const m = mascotEl(); if (m) m.dataset.state = Suara.state; }
function setState(s) {
  const prev = Suara.state; Suara.state = s;
  if (s === 'speaking' && !Suara.raf) Suara.raf = requestAnimationFrame(lipLoop);
  if (s !== 'speaking') setMouth(0);
  if (s === 'idle' && (prev === 'speaking' || prev === 'thinking')) Suara.endAt = performance.now();
  if (s !== 'idle' && s !== 'listening') obrolBerhentiDengar(); // mikrofon mati saat Milo berpikir atau bicara (hindari gema)
  updVoiceUI();
}
function lipLoop() {
  Suara.raf = 0;
  if (Suara.state !== 'speaking') { setMouth(0); return; }
  let lv;
  if (Suara.ana && Suara.buf) { // audio server: mulut mengikuti volume suara
    Suara.ana.getByteTimeDomainData(Suara.buf);
    let s = 0; for (let i = 0; i < Suara.buf.length; i++) { const x = (Suara.buf[i] - 128) / 128; s += x * x; }
    lv = Math.min(1, Math.sqrt(s / Suara.buf.length) * 5);
  } else { // Web Speech: denyut tiap kata + gerak lembut
    const t = performance.now();
    Suara.level *= 0.84;
    lv = Math.max(Suara.level, 0.22 + 0.2 * Math.sin(t / 120));
  }
  setMouth(lv);
  Suara.raf = requestAnimationFrame(lipLoop);
}
function hentikanSuara() {
  Suara.tok++;
  try { if (SPEECH_OK) window.speechSynthesis.cancel(); } catch (e) {}
  if (Suara.audio) { try { Suara.audio.pause(); } catch (e) {} Suara.audio = null; }
  if (Suara.endCb) { const f = Suara.endCb; Suara.endCb = null; f(false); }
  Suara.ana = null; Suara.buf = null;
  if (Suara.raf) { cancelAnimationFrame(Suara.raf); Suara.raf = 0; }
}
/* suara bawaan peramban: utamakan yang natural/neural, hindari suara Google yang datar */
let suaraId = null;
function pilihSuara() {
  if (!SPEECH_OK) return null;
  if (suaraId) return suaraId;
  const vs = (window.speechSynthesis.getVoices() || []).filter(v => /^id([-_]|$)/i.test(v.lang));
  const skor = v => (/natural|neural|online|premium|enhanced|wavenet/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? -2 : 0) + (v.localService ? 0 : 1);
  suaraId = vs.sort((a, b) => skor(b) - skor(a))[0] || null;
  return suaraId;
}
if (SPEECH_OK) { try { window.speechSynthesis.onvoiceschanged = () => { suaraId = null; }; } catch (e) {} }
function pecahKalimat(t) { // kalimat per kalimat; kalimat sangat pendek digabung ke sebelumnya
  const k = (String(t).match(/[^.!?…]+[.!?…]*/g) || [String(t)]).map(x => x.trim()).filter(Boolean), out = [];
  for (const s of k) { if (out.length && out[out.length - 1].length < 28) out[out.length - 1] += ' ' + s; else out.push(s); }
  return out;
}
function pecahBicara(t) { // maks 3 potongan; potongan pertama pendek supaya suara cepat mulai
  const out = []; let cur = '';
  for (const s of pecahKalimat(t)) {
    const lim = out.length === 0 ? 110 : 230;
    if (cur && out.length < 2 && (cur + ' ' + s).length > lim) { out.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s;
  }
  if (cur) out.push(cur.slice(0, 600));
  return out;
}
function ucapWebSpeech(text, tok) { // resolve saat selesai (atau dibatalkan)
  return new Promise(done => {
    if (!SPEECH_OK || !text) { done(); return; }
    const bagian = pecahKalimat(text); let i = 0;
    const next = () => {
      if (tok !== Suara.tok || i >= bagian.length) { done(); return; }
      const kal = bagian[i++]; let lanjut = false, timer = 0;
      const maju = () => { if (lanjut) return; lanjut = true; clearTimeout(timer); next(); };
      const u = new window.SpeechSynthesisUtterance(kal);
      const v = pilihSuara(); if (v) u.voice = v;
      const gy = GAYA_SUARA[Mood.e] || {};
      let r = gy.r || 1.06, p = gy.p || 1.12; // dasar dibuat lebih hidup daripada bawaan
      if (/\?\s*$/.test(kal)) { p += .12; r -= .02; } else if (/!\s*$/.test(kal)) { p += .08; r += .07; }
      r += (Math.random() - .5) * .08; p += (Math.random() - .5) * .1; // variasi kecil agar tidak monoton
      u.lang = 'id-ID'; u.rate = klem(r, .6, 1.6); u.pitch = klem(p, .5, 2); u.volume = gy.v || 1;
      u.onstart = () => { if (tok === Suara.tok) setState('speaking'); };
      u.onboundary = () => { Suara.level = 1; Suara.lastBoundary = performance.now(); };
      u.onend = maju;
      u.onerror = e => { if (e && (e.error === 'canceled' || e.error === 'interrupted')) { lanjut = true; clearTimeout(timer); done(); return; } maju(); };
      timer = setTimeout(maju, Math.max(2500, kal.length * 120 + 1500)); // pengaman bila peramban macet
      try { window.speechSynthesis.speak(u); } catch (e) { maju(); }
    };
    next();
  });
}
function putarAudio(a, tok) { // resolve true bila selesai diputar, false bila gagal
  return new Promise(res => {
    let el;
    try { el = new Audio('data:' + a.mime + ';base64,' + a.data); } catch (e) { res(false); return; }
    Suara.audio = el;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        Suara.ctx = Suara.ctx || new AC();
        const src = Suara.ctx.createMediaElementSource(el), an = Suara.ctx.createAnalyser();
        an.fftSize = 512; src.connect(an); an.connect(Suara.ctx.destination);
        Suara.ana = an; Suara.buf = new Uint8Array(an.fftSize);
        if (Suara.ctx.state === 'suspended') Suara.ctx.resume();
      }
    } catch (e) { Suara.ana = null; Suara.buf = null; }
    let selesai = false;
    const end = ok => { if (selesai) return; selesai = true; if (Suara.endCb === end) Suara.endCb = null; res(ok); };
    Suara.endCb = end;
    el.onplay = () => { if (tok === Suara.tok) setState('speaking'); };
    el.onended = () => end(true);
    el.onerror = () => end(false);
    const p = el.play(); if (p && p.catch) p.catch(() => end(false));
  });
}
const ttsCache = new Map(); let ttsGagal = 0, ttsMati = 0;
function ambilAudio(teks, emosi) { // audio server per potongan, diminta paralel; null = pakai suara peramban
  if (!FB_ON() || !BSM_FB.tts || Date.now() < ttsMati) return Promise.resolve(null);
  const key = emosi + '|' + teks;
  if (ttsCache.has(key)) return ttsCache.get(key);
  const p = Promise.race([
    BSM_FB.tts(teks, emosi).then(r => cleanAudio(r && r.audio)),
    new Promise(r => setTimeout(() => r(null), 9000))
  ]).catch(() => null).then(a => {
    if (!a) { ttsCache.delete(key); if (++ttsGagal >= 3) { ttsMati = Date.now() + 120000; ttsGagal = 0; } } else ttsGagal = 0;
    return a;
  });
  ttsCache.set(key, p);
  if (ttsCache.size > 60) ttsCache.delete(ttsCache.keys().next().value);
  return p;
}
async function ucapkan(text) { // langsung bicara, tanpa tombol; potongan diputar berurutan
  hentikanSuara();
  text = String(text || '').trim();
  const tok = Suara.tok;
  if (!text) { setState('idle'); return; }
  setState('thinking');
  const bagian = pecahBicara(text), emosi = Mood.e;
  const aud = bagian.map(b => ambilAudio(b, emosi));
  for (let i = 0; i < bagian.length; i++) {
    const a = await aud[i];
    if (tok !== Suara.tok) return;
    const ok = a ? await putarAudio(a, tok) : false;
    if (tok !== Suara.tok) return;
    if (!ok) { await ucapWebSpeech(bagian[i], tok); if (tok !== Suara.tok) return; }
  }
  setState('idle');
}

const MASKOT_SVG = `<svg class="mascot" data-state="idle" data-emosi="netral" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
  <ellipse class="m-shadow" cx="60" cy="134" rx="30" ry="5"/>
  <g class="m-ring"><circle cx="60" cy="56" r="46"/></g>
  <g class="m-hop"><g class="m-body">
    <g class="m-arm-l"><path d="M34 96 Q16 104 20 120"/></g>
    <rect class="m-torso" x="34" y="86" width="52" height="44" rx="18"/>
    <g class="m-arm-r"><path d="M86 96 Q104 88 102 68"/><rect class="m-chalk" x="98" y="56" width="8" height="16" rx="2" transform="rotate(8 102 64)"/></g>
    <g class="m-head">
      <circle class="m-face" cx="60" cy="54" r="34"/>
      <path class="m-hair" d="M26 50 Q28 18 60 18 Q92 18 94 50 Q78 34 60 36 Q42 34 26 50 Z"/>
      <circle class="m-cheek" cx="38" cy="68" r="5"/><circle class="m-cheek" cx="82" cy="68" r="5"/>
      <g class="m-look">
        <g class="m-eyes"><ellipse cx="47" cy="56" rx="4" ry="5"/><ellipse cx="73" cy="56" rx="4" ry="5"/></g>
        <g class="m-eyes-up"><path d="M41 59 Q47 50 53 59"/><path d="M67 59 Q73 50 79 59"/></g>
        <g class="m-eyes-sleep"><path d="M41 56 Q47 62 53 56"/><path d="M67 56 Q73 62 79 56"/></g>
      </g>
      <path class="m-brow m-brow-l" d="M39 44 L55 44"/><path class="m-brow m-brow-r" d="M65 44 L81 44"/>
      <path class="m-smile" d="M50 70 Q60 78 70 70"/>
      <path class="m-mouth-sad" d="M51 77 Q60 68 69 77"/>
      <path class="m-mouth-open" d="M47 67 Q60 88 73 67 Z"/>
      <path class="m-mouth-flat" d="M52 74 L68 74"/>
      <path class="m-mouth-zig" d="M48 76 L54 70 L60 76 L66 70 L72 76"/>
      <ellipse class="m-mouth-o" cx="60" cy="75" rx="5" ry="6"/>
      <ellipse class="m-mouth" cx="60" cy="72" rx="9" ry="7"/>
      <g class="m-fx fx-tears"><path d="M43 63 Q39 70 43 74 Q47 70 43 63 Z"/><path d="M77 63 Q73 70 77 74 Q81 70 77 63 Z"/></g>
      <g class="m-fx fx-vein"><path d="M10 16 Q14 16 14 12 M22 16 Q18 16 18 12 M10 24 Q14 24 14 28 M22 24 Q18 24 18 28"/></g>
      <g class="m-fx fx-sweat"><path d="M92 30 Q87 39 92 43 Q97 39 92 30 Z"/></g>
      <g class="m-fx fx-spark"><path d="M98 34 L100.5 40 L107 42.5 L100.5 45 L98 51 L95.5 45 L89 42.5 L95.5 40 Z"/><path d="M20 38 L21.8 42.2 L26 44 L21.8 45.8 L20 50 L18.2 45.8 L14 44 L18.2 42.2 Z"/></g>
      <text class="m-fx fx-q" x="96" y="32">?</text>
      <text class="m-fx fx-ex" x="96" y="32">!</text>
      <text class="m-fx fx-zzz" x="94" y="28">Zzz</text>
    </g>
  </g></g>
  <g class="m-dots"><circle cx="96" cy="22" r="3"/><circle cx="106" cy="16" r="3"/><circle cx="116" cy="10" r="3"/></g>
</svg>`;

/* =====================================================================
   MASKOT HIDUP: ekspresi (emosi), gerak, gelembung ucapan, mata mengikuti kursor,
   bisa dicolek, bisa ngantuk. Nilai emosi/gerak dari server selalu dicek whitelist.
   ===================================================================== */
const Mood = { e: 'netral', timer: 0, gTimer: 0, bTimer: 0, idleT: 0, raf: 0, pokes: 0, lastPoke: 0, dengar: false };
// Nada suara per emosi (Web Speech): r = kecepatan, p = tinggi nada, v = volume
const GAYA_SUARA = {
  senang: { r: 1.05, p: 1.3 }, semangat: { r: 1.15, p: 1.25 }, bangga: { r: 1, p: 1.15 },
  sedih: { r: .85, p: .8 }, kesal: { r: 1.05, p: .9 }, marah: { r: 1.2, p: .75 },
  kaget: { r: 1.2, p: 1.4 }, bingung: { r: .92, p: 1.1 }, malu: { r: .9, p: 1.25, v: .75 }, ngantuk: { r: .75, p: .8, v: .7 }
};
const mascotEl = () => $('#portal .mascot') || $('#view-page .mascot');

function pudar() { // emosi kembali netral setelah beberapa saat, kecuali sedang bicara/berpikir
  if (Suara.state === 'speaking' || Suara.state === 'thinking') { Mood.timer = setTimeout(pudar, 2500); return; }
  setEmosi('netral');
}
function setEmosi(e, g, tahan) { // tahan: ms sebelum netral (0 = menetap)
  const m = mascotEl(); if (!m) return;
  e = pilihE(e, 'netral');
  Mood.e = e; m.dataset.emosi = e;
  clearTimeout(Mood.timer);
  if (e !== 'netral' && tahan !== 0) Mood.timer = setTimeout(pudar, tahan || 7000);
  if (g) jalankanGerak(g);
}
function jalankanGerak(g) {
  const m = mascotEl(); if (!m) return;
  g = pilihG(g, 'diam');
  clearTimeout(Mood.gTimer);
  delete m.dataset.gerak;
  if (g === 'diam') return;
  void m.getBoundingClientRect(); // mulai ulang animasi bila gerak yang sama dipicu lagi
  m.dataset.gerak = g;
  Mood.gTimer = setTimeout(() => { const x = mascotEl(); if (x) delete x.dataset.gerak; }, g === 'melompat' ? 1300 : 2700);
}
function bicara(teks, ms) { // gelembung ucapan di samping maskot
  const b = $('#mBubble'); if (!b) return;
  clearTimeout(Mood.bTimer);
  if (!teks) { b.hidden = true; return; }
  b.textContent = teks; b.hidden = false;
  Mood.bTimer = setTimeout(() => { b.hidden = true; }, ms || 4200);
}
function aksiLangkah(st, ai) { // ekspresi per langkah; langkah dari AI hanya memakai emosi yang dikirim AI
  if (st.emosi) setEmosi(st.emosi, st.gerak || null, 9000);
  else if (st.gerak) jalankanGerak(st.gerak);
  else if (st.tipe === 'rumus' || st.tipe === 'coretan') jalankanGerak('menunjuk');
  else if (st.tipe === 'kesimpulan' && !ai) setEmosi('senang', 'mengangguk', 6000);
}
function reaksiLokal(t) { // reaksi instan sebelum jawaban AI datang
  t = String(t).toLowerCase();
  if (/\b(bodoh|goblok|tolol|bego|payah|jelek|sampah|dungu|nggak guna|ga guna|gak guna)\b/.test(t)) return ['kesal', 'menggeleng', 'Wah, kok kasar begitu…'];
  if (/\b(terima kasih|makasih|thanks|thx|keren|mantap|hebat|pintar|pinter|bagus)\b/.test(t)) return ['malu', null, 'Aduh, jadi malu…'];
  if (/\b(menyerah|nyerah|capek|capai|putus asa|stres|stress|sedih|frustasi|frustrasi)\b/.test(t)) return ['sedih', null, 'Pelan-pelan ya, aku temani.'];
  if (/\b(halo|hai|hi|hello|assalamualaikum|selamat (pagi|siang|sore|malam))\b/.test(t)) return ['senang', 'melambai', 'Halo juga!'];
  return null;
}
function sapaMaskot(q) {
  Mood.e = 'netral'; Mood.pokes = 0; touchIdle();
  const aS = S.ans && S.ans[q.id], st = aS ? statusSoal(q, aS) : 'kosong';
  if (st === 'benar') { setEmosi('bangga', 'melompat', 6000); bicara('Kamu benar! Yuk lihat alasannya.', 5000); }
  else if (st === 'salah') { setEmosi('semangat', 'mengangguk', 6000); bicara('Tenang, kita bahas bareng ya!', 5000); }
  else { setEmosi('senang', 'melambai', 5000); bicara('Halo! Colek aku kalau mau.', 5000); }
}
function colek() { // dicolek berkali-kali: kaget, geli, kesal, marah, lalu sedih
  if (Obrol.aktif && (Suara.state === 'speaking' || Suara.state === 'thinking')) { // di halaman Milo: ketuk = menyela
    hentikanSuara(); setState('idle'); setEmosi('senang', null, 3000); bicara('Oke, aku diam. Giliranmu!', 2800); touchIdle(); return;
  }
  const now = Date.now();
  Mood.pokes = now - Mood.lastPoke > 6000 ? 1 : Mood.pokes + 1; Mood.lastPoke = now;
  touchIdle();
  const R = [
    ['kaget', 'melompat', 'Eh! Kaget aku.'],
    ['senang', 'melompat', 'Hehe, geli tau!'],
    ['kesal', 'menggeleng', 'Hei, jangan colek terus dong.'],
    ['marah', 'menggeleng', 'Udah dibilangin! Milo marah nih!'],
    ['sedih', 'diam', 'Hiks… kok dicolek terus…']
  ];
  const r = R[Math.min(Mood.pokes, R.length) - 1];
  setEmosi(r[0], r[1], r[0] === 'sedih' ? 9000 : 5000);
  bicara(r[2], 3800);
  if (SPEECH_OK && Suara.state === 'idle') { hentikanSuara(); const tk = Suara.tok; ucapWebSpeech(r[2], tk).then(() => { if (tk === Suara.tok) setState('idle'); }); }
}
function touchIdle() { // ada aktivitas: batalkan kantuk, mulai hitung ulang
  clearTimeout(Mood.idleT);
  if (!mascotEl()) return;
  if (Mood.e === 'ngantuk') { setEmosi('kaget', 'melompat', 2500); bicara('Eh! Aku ketiduran ya…', 3200); }
  Mood.idleT = setTimeout(tidur, 30000);
}
function tidur() {
  if (!mascotEl()) return;
  if (Suara.state !== 'idle') { touchIdle(); return; }
  setEmosi('ngantuk', null, 0); bicara('Zzz… masih di situ?', 6000);
}
function mascotStop() {
  clearTimeout(Mood.timer); clearTimeout(Mood.gTimer); clearTimeout(Mood.bTimer); clearTimeout(Mood.idleT);
  Mood.e = 'netral'; Mood.dengar = false;
}
document.addEventListener('pointermove', ev => { // mata mengikuti kursor
  if (Mood.raf || reduceMotion || !mascotEl()) return;
  Mood.raf = requestAnimationFrame(() => {
    Mood.raf = 0;
    const m = mascotEl(); if (!m) return;
    const r = m.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * .4);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    m.style.setProperty('--lx', (dx / d * k * 3).toFixed(2));
    m.style.setProperty('--ly', (dy / d * k * 2.2).toFixed(2));
    touchIdle();
  });
}, { passive: true });

/* =====================================================================
   NGOBROL SAMA MILO (#/milo[/ID_SOAL]): halaman percakapan suara. Mikrofon dan suara selalu menyala;
   Milo tahu catatan belajar siswa dan bebas menggambar di papan tulis.
   ===================================================================== */
const KEY_BELAJAR = 'bsm-belajar';
function belajarSimpan() { // catat per soal: benar/salah/kosong, dipakai Milo untuk tahu di mana siswa kesulitan
  const d = store.get(KEY_BELAJAR) || { v: 1, soal: {}, ujian: 0 };
  d.ujian = (d.ujian || 0) + 1;
  for (const q of S.qs) {
    const a = S.ans[q.id], st = statusSoal(q, a);
    const e = d.soal[q.id] || { j: q.jalur, s: q.subtes, tp: q.topik || '', b: 0, x: 0, k: 0 };
    if (st === 'benar') e.b++; else if (st === 'salah') e.x++; else e.k++;
    e.last = st; e.a = a || ''; e.t = Date.now();
    d.soal[q.id] = e;
  }
  const ids = Object.keys(d.soal);
  if (ids.length > 300) ids.sort((m, n) => d.soal[m].t - d.soal[n].t).slice(0, ids.length - 300).forEach(i => delete d.soal[i]);
  store.set(KEY_BELAJAR, d);
}
function belajarProfil() {
  const d = store.get(KEY_BELAJAR), es = d && d.soal ? Object.entries(d.soal) : [];
  if (!es.length) return { teks: 'Belum ada riwayat ujian di perangkat ini.', lemah: [] };
  let b = 0, x = 0, k = 0; const sub = {}, top = {};
  for (const [, e] of es) {
    b += e.b; x += e.x; k += e.k;
    const sk = ((e.j || '') + ' ' + (e.s || '')).trim(), s1 = sub[sk] || (sub[sk] = { b: 0, t: 0 });
    s1.b += e.b; s1.t += e.b + e.x + e.k;
    const tp = e.tp || e.s || 'Umum', t1 = top[tp] || (top[tp] = { m: 0, t: 0 });
    t1.m += e.x + e.k; t1.t += e.b + e.x + e.k;
  }
  const tot = Math.max(1, b + x + k);
  const lemah = Object.entries(top).filter(([, v]) => v.m > 0).sort((p, q) => q[1].m - p[1].m || (q[1].m / q[1].t) - (p[1].m / p[1].t)).slice(0, 4);
  const baru = es.filter(([, e]) => e.last === 'salah').sort((p, q) => q[1].t - p[1].t).slice(0, 5);
  const baris = [
    `- Total jawaban tercatat: ${tot}; benar ${b} (${Math.round(b / tot * 100)}%), salah ${x}, dilewati ${k}.`,
    '- Ketepatan per subtes: ' + Object.entries(sub).map(([n, v]) => `${n} ${Math.round(v.b / Math.max(1, v.t) * 100)}% (${v.b}/${v.t})`).join('; ') + '.'
  ];
  if (lemah.length) baris.push('- Topik paling sering meleset: ' + lemah.map(([n, v]) => `${n} (${v.m} dari ${v.t})`).join('; ') + '.');
  if (baru.length) {
    baris.push('- Soal yang terakhir dijawab salah:');
    for (const [id, e] of baru) { const q = BANK.find(z => z.id === id); baris.push(`  [${id}] ${e.tp || e.s}: "${q ? String(q.soal).replace(/\s+/g, ' ').slice(0, 90) : '?'}" dijawab ${e.a || '-'}${q ? ', kunci ' + q.kunci : ''}`); }
  }
  return { teks: baris.join('\n').slice(0, 1500), lemah: lemah.map(([n]) => n) };
}

const Obrol = { aktif: false, id: '', q: null, micOff: false, rec: null, tick: 0, tunda: 0, sibuk: false, riwayat: [], profil: '', lemah: [], izin: true, sesi: 0, papan: 0, mulai: false, gate: null };
const bankSiap = async () => { for (let i = 0; i < 30 && !BANK.length; i++) await new Promise(r => setTimeout(r, 150)); };
const setKamu = t => { const el = $('#obKamu'); if (el) el.textContent = t || ''; };

async function obrolMulai(id) {
  obrolStop();
  const sesi = ++Obrol.sesi;
  Object.assign(Obrol, { aktif: true, id: id || '', q: null, riwayat: [], sibuk: false, izin: true, mulai: false, tunda: 0 });
  const host = $('#obBoard');
  if (!FB_ON()) { if (host) host.innerHTML = '<div class="ob-hello"><b>Milo belum bisa dipanggil</b><p>Milo butuh koneksi ke server (Firebase). Periksa firebase-config.js.</p></div>'; return; }
  await bankSiap();
  if (!Obrol.aktif || sesi !== Obrol.sesi) return;
  if (id) Obrol.q = BANK.find(x => x.id === id) || null;
  const pf = belajarProfil(); Obrol.profil = pf.teks; Obrol.lemah = pf.lemah;
  Mood.e = 'netral'; touchIdle();
  document.addEventListener('visibilitychange', obrolVis);
  Obrol.tick = setInterval(obrolTick, 500);
  if (!SR) setTimeout(() => bicara('Peramban ini belum mendukung mikrofon, jadi ketik saja ya. Coba Chrome atau Edge untuk ngobrol pakai suara.', 9000), 4000);
  const mulai = () => { if (!Obrol.aktif || sesi !== Obrol.sesi || Obrol.mulai) return; Obrol.mulai = true; bicara(''); obrolSapa(); };
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) { // peramban butuh satu ketukan sebelum suara boleh keluar
    setEmosi('senang', 'melambai', 0);
    bicara('Ketuk layar sekali ya, biar aku bisa ngomong!', 60000);
    const h = () => { obrolLepasGate(); mulai(); };
    Obrol.gate = h;
    document.addEventListener('pointerdown', h, true); document.addEventListener('keydown', h, true);
  } else mulai();
}
function obrolLepasGate() {
  if (!Obrol.gate) return;
  document.removeEventListener('pointerdown', Obrol.gate, true); document.removeEventListener('keydown', Obrol.gate, true);
  Obrol.gate = null;
}
function obrolStop() {
  if (!Obrol.aktif) return;
  Obrol.aktif = false; Obrol.sesi++; Obrol.papan++;
  clearInterval(Obrol.tick); obrolLepasGate();
  document.removeEventListener('visibilitychange', obrolVis);
  obrolBerhentiDengar(); hentikanSuara(); setState('idle'); mascotStop();
}
function obrolVis() { if (document.hidden) { obrolBerhentiDengar(); hentikanSuara(); if (Suara.state !== 'idle') setState('idle'); } }

function obrolSapa() {
  const q = Obrol.q, host = $('#obBoard'); if (!host) return;
  let teks, emosi = 'senang', gerak = 'melambai';
  if (q) {
    const aS = S.ans && S.ans[q.id], st = aS ? statusSoal(q, aS) : 'kosong';
    host.innerHTML = `<div class="board-q">${esc(q.soal)}${gambarHtml(q)}</div>`;
    mathRender($('.board-q', host));
    if (st === 'salah') { teks = `Halo! Aku Milo. Tadi kamu pilih ${aS}, ya? Nggak apa-apa, kita bedah bareng! Menurutmu, bagian mana yang bikin kamu ragu?`; emosi = 'semangat'; gerak = 'mengangguk'; }
    else if (st === 'benar') { teks = 'Halo! Aku Milo. Kamu sudah benar di soal ini, keren! Mau aku jelaskan kenapa jawabannya begitu, atau ada yang masih bikin penasaran?'; emosi = 'bangga'; gerak = 'melompat'; }
    else teks = 'Halo! Aku Milo. Ini soal yang mau kita bahas, ya? Ceritain dong, bagian mana yang bikin kamu bingung?';
  } else {
    host.innerHTML = '<div class="ob-hello"><b>Papan tulis Milo</b><p>Bilang atau ketik soal yang bikin kamu bingung. Milo akan menjelaskan sambil menggambar di sini.</p></div>';
    teks = Obrol.lemah.length
      ? `Halo! Aku Milo. Aku lihat kamu masih sering kepleset di ${Obrol.lemah[0]}. Mau kita bahas itu, atau ada soal lain yang bikin pusing? Bilang aja!`
      : 'Halo! Aku Milo. Lagi belajar apa nih? Cerita aja soal yang bikin kamu pusing, nanti kita bedah bareng!';
  }
  setEmosi(emosi, gerak, 6000);
  ucapkan(teks);
}

/* ---- mikrofon selalu mendengar (setengah-dupleks: mati saat Milo bicara) ---- */
function obrolBerhentiDengar() {
  const r = Obrol.rec; if (!r) return;
  r._batal = true; Obrol.rec = null;
  try { r.abort(); } catch (e) {}
}
function obrolTick() { obrolDengar(); }
function obrolDengar() {
  if (!SR || !Obrol.aktif || !Obrol.mulai || Obrol.micOff || Obrol.sibuk || Obrol.rec || !Obrol.izin || document.hidden) return;
  if (Suara.state !== 'idle' || performance.now() - Suara.endAt < 700 || performance.now() < Obrol.tunda) return;
  let rec; try { rec = new SR(); } catch (e) { return; }
  rec.lang = 'id-ID'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  Obrol.rec = rec; let hasil = '';
  rec.onresult = e => {
    let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
    hasil = t.trim(); setKamu('🎤 ' + hasil);
  };
  rec.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { Obrol.izin = false; bicara('Izin mikrofon belum diberikan. Aktifkan lewat ikon gembok di address bar, atau ketik saja ya.', 9000); }
    else if (e.error === 'audio-capture') { Obrol.izin = false; bicara('Mikrofon tidak ditemukan. Ketik saja ya.', 7000); }
    else if (e.error === 'network') Obrol.tunda = performance.now() + 5000;
  };
  rec.onend = () => {
    if (rec._batal) return;
    if (Obrol.rec === rec) Obrol.rec = null;
    if (Suara.state === 'listening') setState('idle');
    if (hasil.length >= 2 && Obrol.aktif && !Obrol.sibuk) obrolKirim(hasil); else setKamu('');
  };
  try { rec.start(); setState('listening'); } catch (e) { Obrol.rec = null; Obrol.tunda = performance.now() + 2000; }
}
function obrolMicToggle() {
  Obrol.micOff = !Obrol.micOff;
  if (Obrol.micOff) { obrolBerhentiDengar(); if (Suara.state === 'listening') setState('idle'); setKamu(''); }
  const b = $('#obMic'); if (b) { b.setAttribute('aria-pressed', String(Obrol.micOff)); b.textContent = Obrol.micOff ? '🔇' : '🎤'; b.setAttribute('aria-label', Obrol.micOff ? 'Nyalakan mikrofon' : 'Matikan mikrofon'); }
  bicara(Obrol.micOff ? 'Mik dimatikan. Ketik saja ya.' : 'Mik nyala lagi, aku dengerin!', 2800);
}

/* ---- kirim pesan, dapat jawaban, tulis di papan, bicara ---- */
function obrolKirimInput() { const i = $('#obIn'); if (!i) return; const v = i.value.trim(); if (!v) return; i.value = ''; obrolKirim(v); }
function obrolKonteks() {
  const q = Obrol.q; if (!q) return undefined;
  const aS = S.ans && S.ans[q.id];
  return { soal: q.soal, opsi: q.opsi, kunci: q.kunci, pembahasan: q.pembahasan, jawaban_siswa: aS || '', status_siswa: aS ? statusSoal(q, aS) : 'kosong' };
}
async function obrolKirim(teks) {
  teks = String(teks || '').trim().slice(0, 500);
  if (!teks || Obrol.sibuk || !Obrol.aktif) return;
  const sesi = Obrol.sesi;
  Obrol.sibuk = true; hentikanSuara(); obrolBerhentiDengar(); touchIdle();
  setKamu('Kamu: ' + teks); setState('thinking');
  const rl = reaksiLokal(teks);
  if (rl) { setEmosi(rl[0], rl[1], 6000); bicara(rl[2], 4500); } else bicara('Hmm, bentar ya…', 8000);
  try {
    const r = await BSM_FB.tanyaAI(teks, obrolKonteks(), { profil: Obrol.profil, riwayat: Obrol.riwayat.slice(-8) });
    if (!Obrol.aktif || sesi !== Obrol.sesi) return;
    const j = jawabanDariServer(r);
    Obrol.riwayat.push({ p: 'siswa', t: teks }, { p: 'milo', t: j.speech || '' });
    if (Obrol.riwayat.length > 12) Obrol.riwayat = Obrol.riwayat.slice(-12);
    Obrol.sibuk = false;
    obrolTulis(teks, j);
  } catch (e) {
    if (!Obrol.aktif || sesi !== Obrol.sesi) return;
    setState('idle'); setEmosi('sedih', null, 6000);
    bicara((e && e.message) || 'Aduh, aku gagal menjawab. Coba lagi ya.', 8000);
  } finally { if (sesi === Obrol.sesi) Obrol.sibuk = false; }
}
async function obrolTulis(pertanyaan, jwb) {
  const tok = ++Obrol.papan; boardSkip = false;
  const host = $('#obBoard'); if (!host) return;
  host.innerHTML = `<div class="board-q"><b>Kamu:</b> ${esc(pertanyaan)}</div>`;
  if (jwb.sketch.length) {
    const sb = document.createElement('div');
    sb.className = 'sketch-box';
    sb.innerHTML = '<span class="stag">Sketsa</span><div class="sketch-host"></div>';
    host.appendChild(sb);
    drawSketch($('.sketch-host', sb), jwb.sketch, false);
  }
  setEmosi(jwb.emosi, jwb.gerak, 9000);
  if (jwb.reaksi) bicara(jwb.reaksi, 5500);
  if (jwb.speech) ucapkan(jwb.speech); else setState('idle'); // langsung bicara bersamaan dengan tulisan
  let nStep = 0;
  for (const st of jwb.steps) {
    if (tok !== Obrol.papan || !$('#obBoard')) return;
    const tipe = st.tipe;
    const label = tipe === 'langkah' ? 'Langkah ' + (++nStep) : TAG[tipe];
    const teks = String(st.teks || '');
    aksiLangkah({ ...st, tipe }, true);
    const el = document.createElement('div');
    el.className = 'step ' + tipe;
    el.innerHTML = `<span class="stag">${label}</span><div class="stxt caret"></div>`;
    host.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    const t = $('.stxt', el);
    if (reduceMotion) t.textContent = teks;
    else {
      const speed = tipe === 'coretan' ? 24 : 9;
      for (let c = 1; c <= teks.length; c++) {
        if (tok !== Obrol.papan || !$('#obBoard')) return;
        t.textContent = teks.slice(0, c);
        await new Promise(r => setTimeout(r, speed));
      }
    }
    t.classList.remove('caret');
    await sleep(250);
  }
}

async function playBoard(q) {
  const tok = ++boardTok; boardSkip = false; askTok++; hentikanSuara(); setState('idle');
  ucapkan(narasiPelajaran(q)); // langsung bicara, tanpa tombol
  const body = $('#boardBody'); if (!body) return;
  body.innerHTML = `<div class="board-q">${esc(q.soal)}${gambarHtml(q)}</div>`;
  mathRender($('.board-q', body));
  const steps = q.langkah_ai.length ? q.langkah_ai
    : [{ tipe: 'kesimpulan', teks: 'Penjelasan langkah demi langkah untuk soal ini belum tersedia.\n' + (q.pembahasan || '') }];
  let nStep = 0;
  for (const st of steps) {
    if (tok !== boardTok) return;
    const tipe = TIPE_VALID.includes(st.tipe) ? st.tipe : 'langkah';
    const label = tipe === 'langkah' ? 'Langkah ' + (++nStep) : TAG[tipe];
    const teks = String(st.teks || '');
    aksiLangkah({ ...st, tipe }, false);
    const el = document.createElement('div');
    el.className = 'step ' + tipe;
    el.innerHTML = `<span class="stag">${label}</span><div class="stxt caret"></div>`;
    body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    const t = $('.stxt', el);
    if (boardSkip || reduceMotion) { t.textContent = teks; }
    else {
      const speed = tipe === 'coretan' ? 38 : 16;
      for (let c = 1; c <= teks.length; c++) {
        if (tok !== boardTok) return;
        if (boardSkip) { t.textContent = teks; break; }
        t.textContent = teks.slice(0, c);
        await new Promise(r => setTimeout(r, speed));
      }
    }
    t.classList.remove('caret');
    await sleep(450);
  }
}

/* =====================================================================
   HARGA & KODE PROMO
   Promo dibuat di admin, diexport ke promos.json (folder yang sama dengan index.html).
   Jika promos.json tidak ada, situs memakai promo dari localStorage admin (hanya di browser yang sama, untuk uji coba).
   Catatan: pengecekan di sisi klien hanya demo. Pembayaran sungguhan wajib memvalidasi kode & harga di server.
   ===================================================================== */
const KEY_PROMO = 'bsm-promo', KEY_PROMO_ADMIN = 'bsm-admin-promos-v1';
const UNTUK_LABEL = { semua: 'untuk Eceran & Membership', eceran: 'untuk Eceran', membership: 'untuk Membership' };
const SPARK = '<svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg>';
const HARGA = [
  { key: 'gratis', nama: 'Gratis', amt: 0, per: '', btn: 'Mulai Gratis', fitur: ['Paket demo tiap jalur', 'Skor &amp; ringkasan subtes', 'Pembahasan singkat'] },
  { key: 'eceran', nama: 'Eceran', amt: 5000, per: '/ try out', tag: 'Fleksibel', featured: true, btn: 'Beli Eceran', fitur: ['Bayar per paket try out', 'Pembahasan lengkap', 'Papan Tulis AI'] },
  { key: 'membership', nama: 'Membership', amt: 29000, per: '/ bulan', tag: 'Terbaik', best: true, btn: 'Pilih Membership', fitur: ['Akses semua try out', 'Papan Tulis AI tanpa batas', 'Riwayat skor &amp; progres'] }
];
const rp = n => 'Rp' + Number(n).toLocaleString('id-ID');
let PROMOS = [], PROMO = null, promoMsg = null;

function normPromo(p) {
  if (!p || typeof p !== 'object') return null;
  const kode = String(p.kode || '').trim().toUpperCase(), persen = Number(p.persen);
  if (!/^[A-Z0-9_-]{3,20}$/.test(kode) || !Number.isFinite(persen) || persen <= 0 || persen > 100) return null;
  return { kode, persen, untuk: ['eceran', 'membership'].includes(p.untuk) ? p.untuk : 'semua',
    berlaku_sampai: /^\d{4}-\d{2}-\d{2}$/.test(p.berlaku_sampai || '') ? p.berlaku_sampai : '' };
}
const promoExpired = p => !!p.berlaku_sampai && new Date(p.berlaku_sampai + 'T23:59:59') < new Date();
const promoUntuk = (p, key) => !!p && (p.untuk === 'semua' ? key !== 'gratis' : p.untuk === key);

async function loadPromos() {
  if (FB_ON()) { // mode Firebase: kode divalidasi di server (cekPromo), daftar kode tidak diunduh
    PROMOS = [];
    const saved = store.get(KEY_PROMO);
    if (saved) {
      try { const p = normPromo(await BSM_FB.cekPromo(saved)); if (p) PROMO = p; else store.del(KEY_PROMO); }
      catch (e) { store.del(KEY_PROMO); }
    }
    renderHarga(); return;
  }
  let list = null;
  try { const r = await fetch('promos.json', { cache: 'no-store' }); if (r.ok) list = await r.json(); } catch (e) {}
  if (!Array.isArray(list)) { const l = store.get(KEY_PROMO_ADMIN); list = Array.isArray(l) ? l.filter(x => x && x.aktif !== false) : []; }
  PROMOS = list.map(normPromo).filter(Boolean);
  const saved = store.get(KEY_PROMO);
  if (saved) { const p = PROMOS.find(x => x.kode === saved && !promoExpired(x)); if (p) PROMO = p; else store.del(KEY_PROMO); }
  renderHarga();
}

function hargaAmt(h) {
  if (!h.amt) return '<div class="amt">Rp0</div>';
  if (promoUntuk(PROMO, h.key)) {
    const n = Math.round(h.amt * (100 - PROMO.persen) / 100);
    return `<div class="amt-old"><s>${rp(h.amt)}</s><span class="chip ok">Hemat ${nf(PROMO.persen)}%</span></div><div class="amt">${rp(n)} <small>${h.per}</small></div>`;
  }
  return `<div class="amt">${rp(h.amt)} <small>${h.per}</small></div>`;
}
function hargaHtml() {
  const TICKET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 1 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v2M13 11v2M13 17v2"/></svg>';
  const box = `<div class="promo-box"><div class="ticket">
      <div class="tk-l">${TICKET}<span>PROMO</span></div>
      <div class="tk-r"><input class="promo-in" type="text" maxlength="20" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="Masukin kode promo" aria-label="Kode promo" value="${PROMO ? esc(PROMO.kode) : ''}">
        ${PROMO ? '<button class="tk-clear" type="button" data-action="promoClear" aria-label="Hapus kode promo">Hapus</button>' : ''}<button class="tk-btn" type="button" data-action="promoApply">Pakai</button></div></div>
      <p class="promo-msg ${promoMsg ? (promoMsg.ok ? 'ok' : 'bad') : ''}" role="status" aria-live="polite">${promoMsg ? esc(promoMsg.t) : ''}</p></div>`;
  const cards = HARGA.map(h => `<div class="card price${h.best ? ' featured best' : h.featured ? ' featured' : ''}">${h.tag ? `<span class="tag">${h.tag}</span>` : ''}${h.best ? `<span class="spark s1" aria-hidden="true">${SPARK}</span><span class="spark s2" aria-hidden="true">${SPARK}</span><span class="spark s3" aria-hidden="true">${SPARK}</span>` : ''}
      <h3>${h.nama}</h3>${hargaAmt(h)}<ul>${h.fitur.map(f => `<li>${f}</li>`).join('')}</ul>
      <button class="btn btn-ghost" type="button" data-action="pricing" data-k="${h.key}">${h.btn}</button></div>`).join('');
  return `<div class="grid grid-3">${cards}</div>${box}<p class="note">Tampilan harga hanya mockup. Sistem pembayaran belum aktif.</p>`;
}
function renderHarga() { document.querySelectorAll('.harga-mount').forEach(el => { el.innerHTML = hargaHtml(); }); }

async function promoApply(input) {
  const kode = (input.value || '').trim().toUpperCase();
  if (!kode) promoMsg = { t: 'Masukkan kode promo dulu.', ok: false };
  else if (FB_ON()) {
    try {
      const p = normPromo(await BSM_FB.cekPromo(kode));
      if (!p) throw new Error('Kode promo tidak valid.');
      PROMO = p; store.set(KEY_PROMO, p.kode); promoMsg = { t: `Kode ${p.kode} dipakai: diskon ${nf(p.persen)}% ${UNTUK_LABEL[p.untuk]}.`, ok: true };
    } catch (e) { promoMsg = { t: (e && e.message) || 'Gagal memeriksa kode promo.', ok: false }; }
  } else {
    await promoReady;
    const p = PROMOS.find(x => x.kode === kode);
    if (!p) promoMsg = { t: 'Kode promo tidak ditemukan.', ok: false };
    else if (promoExpired(p)) promoMsg = { t: 'Kode promo sudah kedaluwarsa.', ok: false };
    else { PROMO = p; store.set(KEY_PROMO, p.kode); promoMsg = { t: `Kode ${p.kode} dipakai: diskon ${nf(p.persen)}% ${UNTUK_LABEL[p.untuk]}.`, ok: true }; }
  }
  renderHarga();
}

/* =====================================================================
   HALAMAN & ROUTER (hash: #/tryout, #/latihan/TKA, #/jalur/SNBT, ...)
   ===================================================================== */
function paketLabel(p) { p = String(p); return p === 'ALL' ? 'Lengkap' : p.startsWith('TO::') ? p.slice(4) : p; }

/* Try out = kumpulan soal dengan field "tryout" yang sama (diisi lewat admin). Terbaru = paling akhir di bank soal. */
function tryouts(j) {
  const m = new Map();
  BANK.forEach(q => {
    if (!q.tryout || (j && q.jalur !== j)) return;
    const k = q.jalur + '||' + q.tryout;
    if (!m.has(k)) m.set(k, { jalur: q.jalur, nama: q.tryout, qs: [] });
    m.get(k).qs.push(q);
  });
  return [...m.values()].reverse();
}

function startTryout(j, nama) {
  const qs = SUBTES[j].flatMap(s => acak(BANK.filter(q => q.jalur === j && q.tryout === nama && q.subtes === s.kode)));
  if (!qs.length) { toast('Soal try out ini belum tersedia.'); return; }
  closeModal();
  Object.assign(S, { view: 'exam', jalur: j, paket: 'TO::' + nama, qs, ans: {}, doubt: {}, i: 0, navOpen: false, confirmOpen: false, result: null });
  S.total = qs.length * JALUR[j].detikPerSoal;
  S.endAt = Date.now() + S.total * 1000;
  clearInterval(S.timer);
  S.timer = setInterval(tick, 500);
  render();
}

const emptyBox = (judul, ket, extra = '') => `<div class="empty"><div><b>${esc(judul)}</b><span>${esc(ket)}</span>${extra}</div></div>`;
const shell = inner => `<main class="page"><div class="wrap">${inner}</div></main>
  <footer class="foot"><div class="wrap">© ${new Date().getFullYear()} brosilomilo.id · Versi demo front-end</div></footer>`;
const crumb = (...p) => `<div class="crumb"><a href="#/">Beranda</a>${p.map(x => ' / ' + x).join('')}</div>`;

function toCard(t, baru) {
  const subs = SUBTES[t.jalur].filter(s => t.qs.some(q => q.subtes === s.kode)).map(s => s.kode).join(' · ');
  return `<article class="card to-card">
    <div class="to-top"><span class="chip">${IC.jalur[t.jalur]} ${esc(t.jalur)}</span>${baru ? '<span class="chip ok">Terbaru</span>' : ''}</div>
    <h3>${esc(t.nama)}</h3>
    <p>${esc(subs)}</p>
    <div class="jstats two">${stat('soal', t.qs.length, 'Soal')}${stat('waktu', menitDari(t.jalur, t.qs.length), 'Menit')}</div>
    <button class="btn btn-primary" type="button" data-action="startTO" data-j="${t.jalur}" data-n="${esc(t.nama)}">Mulai Try Out ${IC.panah}</button>
  </article>`;
}
const toGrid = (list, tandaiBaru) => `<div class="grid grid-3">${list.map((t, i) => toCard(t, tandaiBaru && i === 0)).join('')}</div>`;

function guideHtml(j) {
  const info = JALUR[j], irt = IRT[j], subs = SUBTES[j], mp = nf(info.detikPerSoal / 60);
  return shell(`${crumb('Panduan', j)}
    <h1>Panduan ${esc(j)}</h1><p class="lead">${esc(info.judul)}. ${esc(info.desk)}</p>
    <div class="card guide"><h2>Subtes yang dilatih</h2>
      <ul>${subs.map(s => `<li><b>${esc(s.kode)}</b> · ${esc(s.nama)}</li>`).join('')}</ul></div>
    <div class="card guide"><h2>Cara kerja di brosilomilo.id</h2><ul>
      <li>Durasi = jumlah soal × ${mp} menit per soal. Timer berjalan mundur dan jawaban terkirim otomatis saat waktu habis.</li>
      <li>Skor memakai simulasi IRT ${irt.min}–${irt.max} (acuan ${irt.acuan}). Jawaban salah atau kosong tidak mengurangi skor.</li>
      <li>Setelah selesai, buka pembahasan dan putar Papan Tulis AI untuk melihat langkah penyelesaian.</li></ul></div>
    <div class="card guide"><h2>Tips mengerjakan</h2><ul>
      <li>Kerjakan soal yang paling kamu kuasai dulu, tandai soal sulit dengan tombol ragu-ragu.</li>
      <li>Jangan biarkan kosong: tidak ada nilai minus, jadi menebak tidak merugikan.</li>
      <li>Setelah try out, ulangi topik yang paling sering salah lewat Latihan per subtes.</li></ul></div>
    <p class="note" style="text-align:left">Ini panduan latihan di platform ini. Format, jumlah soal, dan aturan resmi bisa berbeda, selalu cek pengumuman resmi penyelenggara.</p>
    <div class="hero-cta2" style="margin-top:18px"><a class="btn btn-primary" href="#/latihan/${j}">Latihan ${esc(j)}</a><a class="btn btn-ghost" href="#/tryout/${j}">Try Out ${esc(j)}</a></div>`);
}

function pageHtml(a, b) {
  const J = b && JALUR[String(b).toUpperCase()] ? String(b).toUpperCase() : null;
  if (['tryout', 'jalur', 'latihan'].includes(a) && !BANK.length)
    return shell(emptyBox('Bank soal belum termuat', 'Periksa koneksi, lalu coba lagi.', '<br><button class="btn btn-primary btn-sm" type="button" data-action="reload" style="margin-top:14px">Muat ulang</button>'));

  if (a === 'tryout') {
    const list = tryouts(J);
    const chips = ['', ...Object.keys(JALUR)].map(k => `<a class="chip ${(J || '') === k ? 'ok' : ''}" href="#/tryout${k ? '/' + k : ''}">${k || 'Semua'}</a>`).join('');
    return shell(`${crumb('Try Out')}<h1>Try Out</h1><p class="lead">Etalase try out terbaru. Pilih paket, kerjakan dengan timer sungguhan, lalu lihat skor dan pembahasannya.</p>
      <div class="chips">${chips}</div>
      ${list.length ? toGrid(list, true) : emptyBox('Masih kosong', J ? `Try out ${J} belum tersedia.` : 'Belum ada try out yang dipublikasikan.')}`);
  }
  if (a === 'jalur' && J) {
    const list = tryouts(J), j = JALUR[J];
    return shell(`${crumb(J)}<h1>${esc(j.nama)} <span class="h1-sub">${esc(j.judul)}</span></h1><p class="lead">${esc(j.desk)}</p>
      <div class="hero-cta2" style="margin-bottom:26px"><a class="btn btn-ghost" href="#/latihan/${J}">Latihan per subtes</a></div>
      <h2 class="h-sec" style="margin-top:0">Update Try Out ${esc(J)}</h2>
      ${list.length ? toGrid(list, true) : emptyBox('Masih kosong', `Try out ${J} belum tersedia.`)}`);
  }
  if (a === 'latihan') {
    if (!J) return shell(`${crumb('Latihan')}<h1>Latihan</h1><p class="lead">Pilih jalur dulu, lalu pilih subtes yang mau dilatih.</p>
      <div class="grid grid-3">${['TKA', 'SNBT'].map(k => `<a class="card jalur-card" href="#/latihan/${k}">${jalurTop(k)}<p>${esc(JALUR[k].desk)}</p><span class="btn btn-primary">Pilih ${k} ${IC.panah}</span></a>`).join('')}</div>`);
    const info = subtesInfo(J), totalN = info.reduce((s, x) => s + x.n, 0);
    const row = s => s.n
      ? `<button class="subtes-row" type="button" data-action="startSubtes" data-j="${J}" data-s="${s.kode}"><span class="l"><span class="kd">${esc(s.kode)}</span><span class="nm">${esc(s.nama)}</span></span><span class="mt">${s.n} soal<br>${s.menit} menit</span></button>`
      : `<button class="subtes-row" type="button" disabled aria-disabled="true"><span class="l"><span class="kd">${esc(s.kode)}</span><span class="nm">${esc(s.nama)}</span></span><span class="chip">Masih kosong</span></button>`;
    return shell(`${crumb('<a href="#/latihan">Latihan</a>', J)}<h1>Latihan ${esc(J)}</h1><p class="lead">Pilih subtes untuk mulai berlatih.</p>
      ${totalN ? `<button class="subtes-row all" type="button" data-action="startSubtes" data-j="${J}" data-s="ALL" style="margin-bottom:14px"><span class="l"><span class="kd">ALL</span><span class="nm">Paket Lengkap / Semua Subtes</span></span><span class="mt">${totalN} soal<br>${menitDari(J, totalN)} menit</span></button>` : ''}
      <div class="pick-grid">${info.map(row).join('')}</div>
      ${totalN ? '' : emptyBox('Masih kosong', `Soal latihan ${J} belum tersedia.`)}`);
  }
  if (a === 'panduan') {
    if (J === 'TKA' || J === 'SNBT') return guideHtml(J);
    return shell(`${crumb('Panduan')}<h1>Panduan</h1><p class="lead">Pilih jalur untuk membaca panduannya.</p>
      <div class="grid grid-3">${['TKA', 'SNBT'].map(k => `<a class="card jalur-card" href="#/panduan/${k}">${jalurTop(k)}<p>${esc(JALUR[k].desk)}</p><span class="btn btn-primary">Buka panduan ${IC.panah}</span></a>`).join('')}</div>`);
  }
  if (a === 'milo') return shell(`${crumb('Milo.ai')}<h1 class="ob-h1">Ngobrol sama Milo</h1>
    <p class="lead ob-lead">Bicara atau ketik soal yang bikin kamu bingung. Milo tahu catatan belajarmu dan akan menjelaskan sambil menggambar.${S.result && b ? ' <button class="btn btn-ghost btn-sm" type="button" data-action="kembaliHasil">← Kembali ke hasil</button>' : ''}</p>
    <div class="obrol">
      <div class="obrol-board" id="obBoard" aria-live="polite"><div class="ob-hello"><b>Papan tulis Milo</b><p>Menyiapkan…</p></div></div>
      <div class="obrol-side">
        <div class="m-bubble" id="mBubble" role="status" aria-live="polite" hidden></div>
        <button class="mascot-box ob-mascot" type="button" data-action="mascotPoke" aria-label="Milo. Ketuk untuk menyela atau mencolek">${MASKOT_SVG}</button>
        <div class="ob-kamu" id="obKamu" aria-live="polite"></div>
        <div class="ob-form"><input id="obIn" type="text" maxlength="500" autocomplete="off" placeholder="…atau ketik di sini" aria-label="Pesan untuk Milo">
          <button class="btn btn-ghost btn-sm" id="obMic" type="button" data-action="obMic" aria-pressed="false" aria-label="Matikan mikrofon">🎤</button>
          <button class="btn btn-primary btn-sm" type="button" data-action="obKirim">Kirim</button></div>
      </div>
    </div>`);
  if (a === 'premium') return shell(`${crumb('Premium')}<h1>Premium</h1><p class="lead">Mulai gratis, bayar hanya kalau kamu butuh. Punya kode promo? Masukkan di bawah.</p><div class="harga-mount"></div>`);
  if (a === 'daftar') return shell(`${crumb('Daftar')}<div class="card form-card"><h1>Daftar</h1><p class="lead" style="margin-bottom:18px">Buat akun untuk menyimpan riwayat skor di semua perangkat.</p>
    <label class="fld">Nama<input type="text" autocomplete="name" placeholder="Nama lengkap"></label>
    <label class="fld">Email<input type="email" autocomplete="email" placeholder="nama@email.com"></label>
    <label class="fld">Kata sandi<input type="password" autocomplete="new-password" placeholder="Minimal 8 karakter"></label>
    <button class="btn btn-primary" type="button" data-action="pricing" style="width:100%">Daftar</button>
    <p class="note">Demo: pendaftaran belum aktif. Akun dan database akan disambungkan nanti.</p></div>`);
  if (a === 'paket') return shell(`${crumb('Paket Belajar')}<h1>Paket Belajar</h1>${emptyBox('Masih kosong', 'Paket belajar belum tersedia. Segera hadir.')}`);
  return shell(emptyBox('Halaman tidak ditemukan', 'Alamat yang kamu buka tidak ada.', '<br><a class="btn btn-primary btn-sm" href="#/" style="margin-top:14px">Ke beranda</a>'));
}

function closeDd() { document.querySelectorAll('.dd.open').forEach(d => { d.classList.remove('open'); const t = d.querySelector('.dd-btn'); if (t) t.setAttribute('aria-expanded', 'false'); }); }
function closeMenus() { closeDd(); siteNav.classList.remove('open'); const bg = $('.burger'); if (bg) bg.setAttribute('aria-expanded', 'false'); }

function route() {
  if (S.view === 'exam') return; // jangan keluar dari ujian lewat tombol back
  closeModal(); closeMenus();
  const p = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
  const a = p[0] || '', b = p[1] || '';
  if (a === 'milo' && Obrol.aktif && Obrol.id === b && $('#obBoard')) { S.view = 'page'; render(false); return; } // route kedua setelah soal termuat
  obrolStop();
  document.querySelectorAll('#mainMenu [data-nav]').forEach(el => {
    const on = el.dataset.nav === a;
    if (el.tagName === 'A') { if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); }
    else el.classList.toggle('on', on);
  });
  if (!a) { S.view = 'home'; renderHarga(); render(); if (BANK.length) renderExtras(); return; }
  S.view = 'page';
  views.page.innerHTML = pageHtml(a, b);
  renderHarga();
  render();
  if (a === 'milo') obrolMulai(b);
}
const nav = h => { if (location.hash === h) route(); else location.hash = h; };

/* =====================================================================
   RENDER & EVENT
   ===================================================================== */
function render(scroll = true) {
  if (S.view !== 'page' && Obrol.aktif) obrolStop();
  Object.keys(views).forEach(k => { views[k].hidden = k !== S.view; });
  siteNav.hidden = S.view === 'exam';
  if (S.view === 'exam') views.exam.innerHTML = Exam();
  else if (S.view === 'result') views.result.innerHTML = Result();
  syncThemeButtons();
  saveExam();
  if (S.view !== 'home') mathRender(views[S.view]);
  if (scroll) window.scrollTo(0, 0);
  if (S.view === 'result') {
    const ring = $('#ring');
    if (ring) requestAnimationFrame(() => setTimeout(() => S.result && S.view === 'result' && ring.style.setProperty('--p', Math.max(0, Math.min(100, ((S.result.total - (S.result.minTotal || 0)) / (S.result.maksTotal - (S.result.minTotal || 0))) * 100))), 60));
  }
}

function pickAns(k) {
  const q = S.qs[S.i];
  if (S.ans[q.id] === k) delete S.ans[q.id]; else S.ans[q.id] = k;
  render(false);
}
function go(i) { S.i = Math.max(0, Math.min(S.qs.length - 1, i)); S.navOpen = false; render(); }
function goHome() { clearInterval(S.timer); closeModal(); if (S.view === 'exam' || S.view === 'result') S.view = 'page'; nav('#/'); }

document.addEventListener('click', e => {
  if (!e.target.closest('.dd')) closeDd();
  if (e.target.closest('#mainMenu a')) closeMenus();
  const b = e.target.closest('[data-action]'); if (!b) return;
  if (b.classList.contains('overlay') && e.target !== b) return; // klik di dalam sheet tidak menutup overlay
  const d = b.dataset;
  switch (d.action) {
    case 'theme': toggleTheme(); break;
    case 'home': e.preventDefault(); goHome(); break;
    case 'scroll': { const t = document.getElementById(d.t); if (t) t.scrollIntoView({ behavior: 'smooth' }); break; }
    case 'reload': loadQuestions(); break;
    case 'pricing': { const hk = d.k && promoUntuk(PROMO, d.k); toast(hk ? `Demo: pembayaran belum aktif. Kode ${PROMO.kode} (${nf(PROMO.persen)}%) tercatat.` : 'Demo: sistem pembayaran belum aktif.'); break; }
    case 'promoApply': promoApply(b.closest('.promo-box').querySelector('input')); break;
    case 'promoClear': PROMO = null; promoMsg = null; store.del(KEY_PROMO); renderHarga(); break;
    case 'subtes': openSubtes(d.j); break;
    case 'otherSubtes': openSubtes(S.jalur); break;
    case 'startSubtes': startExam(d.j, d.s); break;
    case 'closeModal': closeModal(); break;
    case 'retry': if (S.paket.startsWith('TO::')) startTryout(S.jalur, S.paket.slice(4)); else startExam(S.jalur, S.paket); break;
    case 'startTO': startTryout(d.j, d.n); break;
    case 'dd': { const li = b.closest('.dd'), was = li.classList.contains('open'); closeDd(); if (!was) { li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } break; }
    case 'menu': { const o = siteNav.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); if (!o) closeDd(); break; }
    case 'pick': pickAns(d.k); break;
    case 'prev': go(S.i - 1); break;
    case 'next': go(S.i + 1); break;
    case 'goto': go(+d.i); break;
    case 'doubt': { const q = S.qs[S.i]; if (S.doubt[q.id]) delete S.doubt[q.id]; else S.doubt[q.id] = true; render(false); break; }
    case 'openNav': S.navOpen = true; render(false); break;
    case 'closeNav': S.navOpen = false; render(false); break;
    case 'finish': S.navOpen = false; S.confirmOpen = true; render(false); break;
    case 'cancelFinish': S.confirmOpen = false; render(false); break;
    case 'confirmFinish': finishExam(); break;
    case 'wb': openBoard(d.id); break;
    case 'wbClose': closeBoard(); break;
    case 'wbReplay': { const q = BANK.find(x => x.id === d.id); if (q) playBoard(q); break; }
    case 'wbSkip': boardSkip = true; selesaiSketsa(); break;
    case 'mascotPoke': colek(); break;
    case 'tanyaMilo': closeBoard(); nav('#/milo/' + encodeURIComponent(d.id)); break;
    case 'obKirim': obrolKirimInput(); break;
    case 'obMic': obrolMicToggle(); break;
    case 'kembaliHasil': obrolStop(); history.replaceState(null, '', location.pathname + location.search); S.view = 'result'; render(false); break;
    case 'resume': resumeExam(); break;
    case 'dropResume': store.del(KEY_EXAM); renderExtras(); break;
    case 'clearHist': store.del(KEY_HIST); if (FB_ON()) BSM_FB.riwayatClear().catch(() => {}); renderExtras(); break;
    case 'report': toast('Laporan diterima. Terima kasih! (' + d.id + ')'); break;
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('promo-in')) { e.preventDefault(); promoApply(e.target); return; }
  if (e.key === 'Tab' && portal.innerHTML) {
    const f = [...portal.querySelectorAll('button:not([disabled]),input,select,textarea,[href]')];
    if (f.length) {
      const a = f[0], z = f[f.length - 1];
      if (!portal.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
      else if (e.shiftKey && (document.activeElement === a || document.activeElement.getAttribute('role') === 'dialog')) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    return;
  }
  if (e.key === 'Escape') {
    if (siteNav.classList.contains('open') || document.querySelector('.dd.open')) { closeMenus(); return; }
    if ($('#boardOv')) closeBoard();
    else if (portal.innerHTML) closeModal();
    else if (S.view === 'exam' && (S.navOpen || S.confirmOpen)) { S.navOpen = S.confirmOpen = false; render(false); }
    return;
  }
  if (S.view !== 'exam' || portal.innerHTML || S.navOpen || S.confirmOpen || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toUpperCase();
  if (LETTERS.includes(k) && S.qs[S.i].opsi[k] !== undefined) pickAns(k);
  else if (e.key === 'ArrowRight') go(S.i + 1);
  else if (e.key === 'ArrowLeft') go(S.i - 1);
});

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'obIn') { e.preventDefault(); obrolKirimInput(); } });
window.addEventListener('beforeunload', e => { if (S.view === 'exam') { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Mulai ---------- */
$('#year').textContent = new Date().getFullYear();
syncThemeButtons();
window.addEventListener('hashchange', route);
const promoReady = loadPromos();
route();
loadQuestions();
