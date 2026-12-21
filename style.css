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
  store.del(KEY_EXAM); simpanRiwayat(S.result); catatBelajar(S.qs, S.ans);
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
        <button class="btn-milo" type="button" data-action="goMilo" data-id="${esc(q.id)}">💬 Tanya Bromilo?</button>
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
const PATH_OK2 = /^[MmLlHhVvCcSsQqTtAaZz0-9\s,.\-]+$/;
function cleanPath(d) {
  d = String(d == null ? '' : d).trim().slice(0, 900);
  if (!d || !/^[Mm]/.test(d) || !PATH_OK2.test(d)) return '';
  const angka = d.match(/-?\d*\.?\d+/g) || [];
  if (angka.length > 200 || angka.some(n => Math.abs(Number(n)) > 1000)) return '';
  return d.replace(/\s+/g, ' ');
}
function cleanPapan(sk, maks) { // papan 800 x 480: coretan tangan, bentuk penyorot, tulisan, dan permintaan gambar
  const arr = Array.isArray(sk) ? sk : sk && sk.items;
  const items = []; let sorot = 0, gambar = 0;
  for (const it of (Array.isArray(arr) ? arr : []).slice(0, maks || 40)) {
    if (!it || typeof it !== 'object') continue;
    const kind = String(it.kind || it.t || '');
    const X = k => NUM(it[k], 0, 800), Y = k => NUM(it[k], 0, 480);
    const warna = WARNA.includes(it.warna) ? it.warna : 'ink';
    const tebal = it.tebal == null ? 0 : NUM(it.tebal, 1, 8);
    const label = stripMd(it.label).replace(/\s+/g, ' ').trim().slice(0, 40);
    const n0 = items.length;
    switch (kind) {
      case 'path': { const d = cleanPath(it.d); if (d) items.push({ kind, d, label, warna, tebal }); break; }
      case 'coret': {
        const pts = (Array.isArray(it.pts) ? it.pts : []).slice(0, 80).map(p => Array.isArray(p) ? [NUM(p[0], 0, 800), NUM(p[1], 0, 480)] : null).filter(Boolean);
        if (pts.length >= 2) items.push({ kind, pts, warna, tebal, tajam: !!it.tajam, label }); break;
      }
      case 'line': case 'arrow': items.push({ kind, x: X('x'), y: Y('y'), x2: X('x2'), y2: Y('y2'), label, warna, tebal }); break;
      case 'circle': { const r = NUM(it.r, 2, 220); if (r >= 2 && sorot++ < 2) items.push({ kind, x: X('x'), y: Y('y'), r, label, warna, tebal }); break; }
      case 'ellipse': { const rx = NUM(it.rx, 2, 400), ry = NUM(it.ry, 2, 240); if (rx >= 2 && ry >= 2 && sorot++ < 2) items.push({ kind, x: X('x'), y: Y('y'), rx, ry, label, warna, tebal }); break; }
      case 'rect': { const w = NUM(it.w, 2, 800), h = NUM(it.h, 2, 480); if (w >= 2 && h >= 2 && sorot++ < 2) items.push({ kind, x: X('x'), y: Y('y'), w, h, label, warna, tebal }); break; }
      case 'gambar': {
        const apa = stripMd(it.apa).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 240);
        if (apa.length >= 4 && gambar++ < 2) { const w = NUM(it.w, 160, 780) || 320, h = NUM(it.h, 120, 460) || 240; items.push({ kind, apa, x: Math.min(X('x'), 800 - w), y: Math.min(Y('y'), 480 - h), w, h, warna }); }
        break;
      }
      case 'text': { const text = String(it.text == null ? '' : it.text).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 48); if (text) items.push({ kind, x: X('x'), y: Y('y'), text, ukuran: NUM(it.ukuran, 14, 60) || 30, rata: it.rata === 'tengah' ? 'tengah' : 'kiri', label: '', warna, tebal: 0 }); break; }
    }
    if (items.length > n0) items[items.length - 1].saat = Math.max(1, Math.round(NUM(it.saat, 1, 14)) || 1);
  }
  return items;
}
function stepsKePapan(steps) { // cadangan: jawaban tanpa gambar ditulis sebagai baris di papan
  const items = []; let y = 64;
  for (const st of steps) {
    const warna = st.tipe === 'rumus' ? 'merah' : st.tipe === 'kesimpulan' ? 'hijau' : st.tipe === 'coretan' ? 'biru' : 'ink';
    for (const raw of String(st.teks).split('\n')) {
      let cur = '';
      const flush = () => { if (cur && y < 420 && items.length < 14) { items.push({ kind: 'text', x: 50, y, text: cur, ukuran: 28, rata: 'kiri', label: '', warna, tebal: 0 }); y += 44; } cur = ''; };
      raw.split(/\s+/).filter(Boolean).forEach(k => { if ((cur + ' ' + k).trim().length > 44) flush(); cur = (cur + ' ' + k).trim(); });
      flush();
    }
    y += 10;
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
const bersihUcap = t => stripMd(t).replace(/<[^>]{1,20}>/g, ' ')
  .replace(/×/g, ' kali ').replace(/÷/g, ' dibagi ').replace(/=/g, ' sama dengan ').replace(/\+/g, ' tambah ')
  .replace(/(\d)\s*[-−]\s*(\d)/g, '$1 kurang $2').replace(/²/g, ' kuadrat').replace(/³/g, ' pangkat tiga')
  .replace(/√/g, ' akar ').replace(/%/g, ' persen').replace(/\s*[\r\n]+\s*/g, '. ')
  .replace(/[<>*_#`~^|{}[\]]/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 860);
function jawabanDariServer(r) {
  let steps = cleanSteps(r && (r.steps || r.langkah));
  const adaPapan = cleanPapan(r && (r.papan || r.sketch)).length > 0;
  if (!steps.length && !adaPapan && !bersihUcap(r && r.speech)) { const p = stripMd(r && r.jawaban || '').trim(); steps = [{ tipe: 'langkah', teks: p || 'Tidak ada jawaban.' }]; }
  const speech = bersihUcap(r && r.speech) || bersihUcap(steps.filter(s => s.tipe !== 'coretan').map(s => s.teks).join('. '));
  return {
    steps, papan: cleanPapan(r && (r.papan || r.sketch)), lanjut: !!(r && r.lanjut), speech, audio: cleanAudio(r && r.audio),
    emosi: pilihE(r && r.emosi, 'netral'), gerak: pilihG(r && r.gerak, 'diam'),
    reaksi: stripMd((r && r.reaksi) || '').replace(/\s+/g, ' ').trim().slice(0, 60)
  };
}
function narasiPelajaran(q) {
  const l = (q.langkah_ai || []).filter(s => s && s.tipe !== 'coretan').map(s => s.teks).join('. ');
  return bersihUcap(l || q.pembahasan || '');
}

/* ---------- Papan: coretan tangan murni. Model hanya mengirim DATA (titik goresan, teks); SVG dibuat di sini ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); return e; }
function durUcap(jwb) { // perkiraan lama suara (ms) supaya gambar selesai bersamaan dengan ucapan
  const a = jwb.audio;
  if (a && /wav/.test(a.mime)) return Math.max(1500, (a.data.length * 3 / 4 - 44) / 48000 * 1000);
  if (a && /mpeg|mp3/.test(a.mime)) return Math.max(1500, a.data.length * 3 / 4 / 12000 * 1000);
  return Math.max(3000, String(jwb.speech || '').length * (a ? 65 : 75));
}
const prng = seed => { let s = (seed * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
function haluskan(pts, tajam) { // titik -> path; kurva Catmull-Rom, atau patah-patah bila tajam
  if (pts.length < 2) return '';
  const f = n => Math.round(n * 10) / 10;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  if (tajam || pts.length === 2) { for (let i = 1; i < pts.length; i++) d += `L${f(pts[i][0])} ${f(pts[i][1])}`; return d; }
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
function gerGaris(x1, y1, x2, y2, r) { // garis lurus yang sedikit bergetar seperti ditarik tangan
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.min(6, Math.round(L / 70) + 1)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, j = (i === 0 || i === n ? 0.4 : 1.5) * (r() - 0.5) * 2; out.push([x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j]); }
  return out;
}
function gerLingkar(cx, cy, rx, ry, r) { // lingkaran/elips tangan: tidak tepat menutup, ujungnya menyilang sedikit
  const pts = [], n = 26, a0 = r() * 6.28, rot = (r() - 0.5) * 0.16;
  for (let i = 0; i <= n + 3; i++) {
    const a = a0 + i / n * 6.2832, k = 1 + (r() - 0.5) * 0.05 + i / (n + 3) * 0.04;
    pts.push([cx + Math.cos(a + rot) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
function bentukKeGoresan(it, r) { // line/arrow/circle/ellipse/rect/path -> daftar goresan titik
  const w = it.warna, tb = it.tebal, S = [];
  const add = (pts, tajam) => S.push({ pts, tajam: !!tajam, warna: w, tebal: tb });
  switch (it.kind) {
    case 'line': add(gerGaris(it.x, it.y, it.x2, it.y2, r)); break;
    case 'arrow': {
      add(gerGaris(it.x, it.y, it.x2, it.y2, r));
      const a = Math.atan2(it.y2 - it.y, it.x2 - it.x), L = 16 + r() * 4;
      add([[it.x2 - L * Math.cos(a - 0.5), it.y2 - L * Math.sin(a - 0.5)], [it.x2, it.y2], [it.x2 - L * Math.cos(a + 0.5), it.y2 - L * Math.sin(a + 0.5)]], true);
      break;
    }
    case 'circle': add(gerLingkar(it.x, it.y, it.r, it.r, r)); break;
    case 'ellipse': add(gerLingkar(it.x, it.y, it.rx, it.ry, r)); break;
    case 'rect': { const x = it.x, y = it.y, X = x + it.w, Y = y + it.h; add([...gerGaris(x, y, X, y, r), ...gerGaris(X, y, X, Y, r).slice(1), ...gerGaris(X, Y, x, Y, r).slice(1), ...gerGaris(x, Y, x, y - 3, r).slice(1)], true); break; }
    case 'coret': add(it.pts, it.tajam); break;
  }
  return S;
}
/* Tata letak: tulisan dijepit ke papan, dikecilkan bila kepanjangan, dan digeser bila menabrak tulisan lain atau tempat maskot */
const ZONA_MASKOT = { x: 610, y: 330, w: 190, h: 150 };
const tabrak = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function rapikan(texts, placed) {
  for (const t of texts) {
    let size = parseFloat(t.style.fontSize) || 28, bb;
    try { bb = t.getBBox(); } catch (e) { continue; }
    if (!bb.width) continue;
    const mid = t.style.textAnchor === 'middle';
    if (bb.width > 760) { size = Math.max(14, Math.floor(size * 760 / bb.width)); t.style.fontSize = size + 'px'; bb = t.getBBox(); }
    let x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y'));
    const dx = (mid ? bb.width / 2 : 0);
    x = Math.min(Math.max(x, 14 + dx), 786 - bb.width + dx);
    const asc = bb.height * 0.78, desc = bb.height * 0.22;
    y = Math.min(Math.max(y, asc + 8), 472 - desc);
    const box = (yy) => ({ x: (mid ? x - bb.width / 2 : x) - 4, y: yy - asc - 3, w: bb.width + 8, h: bb.height + 6 });
    const bebas = yy => { const b = box(yy); return b.y >= 2 && b.y + b.h <= 478 && !tabrak(b, ZONA_MASKOT) && !placed.some(p => tabrak(b, p)); };
    if (!bebas(y)) {
      let ketemu = null;
      for (let k = 1; k <= 48 && ketemu === null; k++) for (const s of [1, -1]) { const yy = y + s * k * 8; if (yy > asc + 8 && yy < 472 - desc && bebas(yy)) { ketemu = yy; break; } }
      if (ketemu === null && size > 16) { // masih sempit: kecilkan satu tingkat dan coba lagi sekali
        t.style.fontSize = Math.round(size * 0.8) + 'px'; try { bb = t.getBBox(); } catch (e) {}
        for (let k = 0; k <= 48 && ketemu === null; k++) for (const s of [1, -1]) { const yy = y + s * k * 8; if (yy > asc * .8 + 8 && yy < 472 && bebas(yy)) { ketemu = yy; break; } }
      }
      if (ketemu !== null) y = ketemu;
    }
    t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', y.toFixed(1));
    placed.push(box(y));
  }
}
let penRaf = 0;
function gambarPapan(host, items, dur, instant, opsi) {
  opsi = opsi || {};
  cancelAnimationFrame(penRaf);
  let svg = opsi.tambah ? host.querySelector('svg.papan') : null, gS, gT, placed;
  if (svg) { gS = svg.querySelector('.g-stroke'); gT = svg.querySelector('.g-teks'); placed = svg._placed || (svg._placed = []); }
  else {
    host.textContent = '';
    svg = svgEl('svg', { viewBox: '0 0 800 480', class: 'papan', role: 'img', 'aria-label': 'Papan tulis Milo' });
    const fid = 'kpr' + Math.random().toString(36).slice(2, 7);
    const defs = svgEl('defs', {}), f = svgEl('filter', { id: fid, x: '-5%', y: '-5%', width: '110%', height: '110%' });
    f.appendChild(svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: '2', seed: String(1 + Math.floor(Math.random() * 40)), result: 'n' }));
    f.appendChild(svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '2.6' }));
    defs.appendChild(f); svg.appendChild(defs);
    gS = svgEl('g', { class: 'g-stroke', filter: `url(#${fid})` }); gT = svgEl('g', { class: 'g-teks' });
    svg.appendChild(gS); svg.appendChild(gT); host.appendChild(svg);
    placed = svg._placed = [];
  }
  svg.querySelectorAll('.pen').forEach(p => p.remove());
  let cur = 1;
  const plan = [], texts = [], seed = (svg._seed = (svg._seed || 7) + items.length * 13 + 1), r = prng(seed);
  const garis = (pts, tajam, warna, tebal) => {
    const d = haluskan(pts, tajam); if (!d) return;
    const el = svgEl('path', { d }); el.setAttribute('class', 'sk stroke w-' + warna); if (tebal) el.style.strokeWidth = tebal;
    gS.appendChild(el); plan.push({ el, tipe: 'stroke', saat: cur });
  };
  const tulis = (str, x, y, size, rata, warna, lbl) => {
    const t = svgEl('text', { x: NUM(x, -10, 810), y: NUM(y, 0, 490) });
    t.style.fontSize = size + 'px'; t.style.textAnchor = rata === 'tengah' ? 'middle' : 'start'; t.textContent = str;
    t.setAttribute('class', 'sk txt w-' + warna + (lbl ? ' lbl' : '')); gT.appendChild(t); texts.push(t); plan.push({ el: t, tipe: 'teks', n: str.length, saat: cur });
  };
  const labelBentuk = (it) => {
    if (!it.label) return;
    if (it.kind === 'circle') tulis(it.label, it.x, it.y + it.r + 26, 22, 'tengah', it.warna, true);
    else if (it.kind === 'ellipse') tulis(it.label, it.x, it.y + it.ry + 26, 22, 'tengah', it.warna, true);
    else if (it.kind === 'rect') tulis(it.label, it.x + it.w / 2, it.y + it.h + 26, 22, 'tengah', it.warna, true);
    else if (it.kind === 'line' || it.kind === 'arrow') tulis(it.label, (it.x + it.x2) / 2, (it.y + it.y2) / 2 - 12, 22, 'tengah', it.warna, true);
    else if (it.kind === 'coret' && it.pts.length) { const xs = it.pts.map(p => p[0]), ys = it.pts.map(p => p[1]); tulis(it.label, (Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys) + 26, 22, 'tengah', it.warna, true); }
  };
  const gbr = [];
  for (const it of items) {
    cur = it.saat || 1;
    if (it.kind === 'text') { tulis(it.text, it.x, it.y, it.ukuran, it.rata, it.warna, false); continue; }
    if (it.kind === 'gambar') { gbr.push(it); continue; }
    if (it.kind === 'path') { const el = svgEl('path', { d: it.d }); el.setAttribute('class', 'sk stroke w-' + it.warna); if (it.tebal) el.style.strokeWidth = it.tebal; gS.appendChild(el); plan.push({ el, tipe: 'stroke', saat: cur }); continue; }
    for (const g of bentukKeGoresan(it, r)) garis(g.pts, g.tajam, g.warna, g.tebal);
    labelBentuk(it);
  }
  rapikan(texts, placed);
  if (instant || reduceMotion || !dur || !plan.length || typeof svg.animate !== 'function') { return gbr; }
  plan.forEach(p => {
    if (p.tipe === 'stroke') { try { p.len = p.el.getTotalLength(); } catch (e) { p.len = 0; } p.w = Math.max(p.len, 40); }
    else { p.w = p.n * 14 + 40; try { p.bb = p.el.getBBox(); } catch (e) { p.bb = null; } }
  });
  const tot = plan.reduce((s, p) => s + p.w, 0) || 1, D = Math.max(1800, dur) * 0.92;
  let at = 0;
  plan.forEach(p => {
    const d = Math.min(2600, Math.max(p.tipe === 'stroke' ? 110 : 260, D * p.w / tot));
    at = Math.max(at, opsi.tunda ? opsi.tunda(p.saat || 1) : 0);
    p.at = at; p.d = d;
    try {
      if (p.tipe === 'stroke' && p.len > 0) {
        p.el.style.strokeDasharray = p.len;
        p.el.animate([{ strokeDashoffset: p.len }, { strokeDashoffset: 0 }], { duration: d, delay: at, fill: 'both', easing: 'linear' });
      } else if (p.tipe === 'teks' && p.bb && p.bb.width > 0) {
        const id = 'clp' + Math.random().toString(36).slice(2, 8);
        const cp = svgEl('clipPath', { id }), rc = svgEl('rect', { x: p.bb.x - 4, y: p.bb.y - 4, width: p.bb.width + 8, height: p.bb.height + 8 });
        cp.appendChild(rc); svg.insertBefore(cp, svg.firstChild);
        p.el.setAttribute('clip-path', `url(#${id})`);
        rc.style.transformBox = 'fill-box'; rc.style.transformOrigin = 'left center';
        rc.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: d, delay: at, fill: 'both', easing: 'linear' });
      } else p.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: at, fill: 'both' });
    } catch (e) {}
    at += d * 0.92;
  });
  // ujung spidol: titik kecil yang mengikuti goresan atau tulisan yang sedang dibuat
  const pen = svgEl('circle', { r: 4.5, class: 'pen' }); svg.appendChild(pen);
  const t0 = performance.now(), akhir = at + 400;
  const loop = () => {
    const t = performance.now() - t0;
    if (!svg.isConnected || t > akhir) { pen.remove(); penRaf = 0; return; }
    const p = plan.find(q => q.at !== undefined && t >= q.at && t <= q.at + q.d);
    if (p) {
      const k = Math.min(1, (t - p.at) / p.d);
      try {
        if (p.tipe === 'stroke' && p.len > 0) { const pt = p.el.getPointAtLength(p.len * k); pen.setAttribute('cx', pt.x); pen.setAttribute('cy', pt.y); pen.style.opacity = 1; }
        else if (p.bb) { pen.setAttribute('cx', p.bb.x + p.bb.width * k); pen.setAttribute('cy', p.bb.y + p.bb.height * 0.75); pen.style.opacity = 1; }
      } catch (e) {}
    } else pen.style.opacity = 0;
    penRaf = requestAnimationFrame(loop);
  };
  penRaf = requestAnimationFrame(loop);
  return gbr;
}

/* ---------- Suara: selalu nyala (tanpa tombol putar/mute). Audio Gemini dari server bila ada, kalau tidak Web Speech yang diberi irama ---------- */
const SPEECH_OK = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const Suara = { state: 'idle', tok: 0, audio: null, ctx: null, ana: null, buf: null, level: 0, lastBoundary: 0, raf: 0, out: 0 };
const Milo = { micOff: false, log: [], aktif: false, soalId: '', rec: null, micOn: false, izin: null, tolakMic: false, sibuk: false, buf: '', tKirim: 0, tLanjut: 0, errN: 0, hist: [], tok: 0, unlock: null, say: new Set(), sayUntil: 0, terpotong: false, req: 0, pending: '', terimaSampai: 0, stream: null, vadCtx: null, vadRaf: 0, vadMulai: 0 };
function setMouth(v) { const m = mascotEl(); if (m) m.style.setProperty('--m', Number(v).toFixed(2)); }
function updVoiceUI() {
  const m = mascotEl(); if (!m) return;
  const sb = $('#miloStopBtn'); if (sb) sb.hidden = !(Milo.aktif && (Suara.state === 'speaking' || Milo.sibuk));
  const dengar = Milo.aktif && Milo.micOn && Suara.state === 'idle';
  m.dataset.state = dengar ? 'listening' : Suara.state;
  const mb = $('#miloMicBtn');
  if (mb) {
    const off = Milo.micOff || Milo.tolakMic || !SR, s = off ? 'off' : (dengar ? 'listening' : 'busy');
    mb.dataset.s = s; mb.setAttribute('aria-pressed', String(!off)); mb.setAttribute('aria-label', off ? 'Nyalakan mikrofon' : 'Matikan mikrofon');
  }
}
function setState(s) {
  const lama = Suara.state;
  Suara.state = s;
  if (lama === 'speaking' && s !== 'speaking') Milo.sayUntil = performance.now() + 1600; // gema ruangan sesaat setelah Milo diam
  if (s === 'speaking' && !Suara.raf) Suara.raf = requestAnimationFrame(lipLoop);
  if (s !== 'speaking') setMouth(0);
  updVoiceUI();
  if (lama === 'speaking' && s !== 'speaking') vadStop();
  if (s === 'speaking' && store.get('bsm-barge') !== '1') { miloJeda(); vadBuka(); } // mic dijeda selama Milo bicara supaya suaranya sendiri tidak terdengar sebagai kamu
  if (Milo.aktif) { clearTimeout(Milo.tLanjut); Milo.tLanjut = setTimeout(miloLanjut, s === 'idle' ? (performance.now() < Milo.terimaSampai ? 120 : 500) : 150); } // mic tetap menyala saat Milo berpikir dan bicara, supaya bisa dipotong
}
function lipLoop() {
  Suara.raf = 0;
  if (Suara.state !== 'speaking') { setMouth(0); return; }
  let lv;
  if (Suara.ana && Suara.buf) { // audio server: mulut mengikuti volume suara
    Suara.ana.getByteTimeDomainData(Suara.buf);
    let s = 0; for (let i = 0; i < Suara.buf.length; i++) { const x = (Suara.buf[i] - 128) / 128; s += x * x; }
    lv = Math.min(1, Math.sqrt(s / Suara.buf.length) * 5); Suara.out = Suara.out * 0.8 + lv * 0.2;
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
  Suara.ana = null; Suara.buf = null;
  if (Suara.raf) { cancelAnimationFrame(Suara.raf); Suara.raf = 0; }
}
let suaraId = null;
function pilihSuara() { // satu suara yang sama di setiap jawaban: suara yang dipakai sebelumnya, kalau tidak ada pilih yang paling natural
  if (!SPEECH_OK) return null;
  if (suaraId) return suaraId;
  const vs = (window.speechSynthesis.getVoices() || []).filter(v => /^id([-_]|$)/i.test(v.lang));
  if (!vs.length) return null;
  const simpan = store.get('bsm-suara');
  suaraId = (simpan && vs.find(v => v.name === simpan)) || null;
  if (!suaraId) {
    const nilai = v => (/natural|neural|online/i.test(v.name) ? 100 : 0) + (v.localService ? 0 : 30) + (/google/i.test(v.name) ? 10 : 0) + (/^id[-_]ID$/i.test(v.lang) ? 5 : 0);
    suaraId = vs.slice().sort((x, y) => nilai(y) - nilai(x))[0];
    store.set('bsm-suara', suaraId.name);
  }
  return suaraId;
}
if (SPEECH_OK) { try { window.speechSynthesis.onvoiceschanged = () => { suaraId = null; }; } catch (e) {} }
function pecahKalimat(t) { // per kalimat; kalimat yang sangat panjang dipecah di koma supaya tidak dipotong peramban
  const out = [];
  (String(t).match(/[^.!?]+[.!?]*/g) || [String(t)]).forEach(k => {
    k = k.trim(); if (!k) return;
    if (k.length <= 160) { out.push(k); return; }
    let cur = '';
    (k.match(/[^,;]+[,;]?/g) || [k]).forEach(p => { p = p.trim(); if (cur && (cur + ' ' + p).length > 160) { out.push(cur); cur = p; } else cur = cur ? cur + ' ' + p : p; });
    if (cur) out.push(cur);
  });
  return out;
}
function ucapWebSpeech(text, tok) {
  if (!SPEECH_OK || !text) { setState('idle'); return; }
  const bagian = pecahKalimat(text), gy = GAYA_SUARA[Mood.e] || GAYA_SUARA.netral, v = pilihSuara();
  bagian.forEach((fr, i) => { // semua kalimat diantrekan sekaligus: peralihan mulus, tanpa jeda buatan, nada dan tempo tetap
    const u = new window.SpeechSynthesisUtterance(fr);
    u.lang = 'id-ID'; u.rate = gy.r; u.pitch = gy.p; u.volume = gy.v || 1;
    if (v) u.voice = v;
    if (i === 0) u.onstart = () => { if (tok === Suara.tok) setState('speaking'); };
    u.onboundary = () => { Suara.level = 1; Suara.lastBoundary = performance.now(); };
    if (i === bagian.length - 1) u.onend = () => { if (tok === Suara.tok) setState('idle'); };
    u.onerror = e => { if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; if (i === bagian.length - 1 && tok === Suara.tok) setState('idle'); };
    window.speechSynthesis.speak(u);
  });
  setTimeout(() => { if (tok === Suara.tok && Suara.state !== 'speaking' && !window.speechSynthesis.speaking) setState('idle'); }, 5000); // jaga-jaga bila peramban tidak pernah mulai bicara
}
/* Satu pemutar audio untuk semua suara. "Dibuka kuncinya" pada sentuhan pertama supaya
   peramban (terutama di HP) tetap mengizinkan suara saat siswa hanya berbicara. */
const pemutar = new Audio();
const HENING = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
let terbuka = false, tertunda = null;
function siapkanAnalyser() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!Suara.ctx) {
      Suara.ctx = new AC();
      const src = Suara.ctx.createMediaElementSource(pemutar); // hanya boleh sekali per elemen
      Suara.anaTetap = Suara.ctx.createAnalyser(); Suara.anaTetap.fftSize = 512;
      src.connect(Suara.anaTetap); Suara.anaTetap.connect(Suara.ctx.destination);
    }
    if (Suara.ctx.state !== 'running') Suara.ctx.resume();
  } catch (e) { console.warn('Analyser suara gagal:', e); }
}
function bukaSuara() {
  siapkanAnalyser();
  if (tertunda) { const t = tertunda; tertunda = null; if (t.tok === Suara.tok) ucapAudio(t.a, t.tok); terbuka = true; return; }
  if (terbuka || Suara.audio) return;
  pemutar.src = HENING;
  const p = pemutar.play();
  if (p && p.then) p.then(() => { terbuka = true; }).catch(() => {});
}
['pointerup', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, bukaSuara, true));
function ucapAudio(a, tok) {
  siapkanAnalyser();
  Suara.audio = pemutar;
  Suara.ana = Suara.anaTetap || null; Suara.buf = Suara.ana ? new Uint8Array(Suara.ana.fftSize) : null;
  pemutar.onplay = () => { if (tok === Suara.tok) setState('speaking'); };
  pemutar.onended = () => { if (tok === Suara.tok) setState('idle'); };
  pemutar.onerror = () => { if (tok === Suara.tok) { console.warn('Audio rusak:', pemutar.error); setState('idle'); } };
  pemutar.src = 'data:' + a.mime + ';base64,' + a.data;
  const p = pemutar.play();
  if (p && p.catch) p.catch(e => {
    if (tok !== Suara.tok) return;
    console.warn('Suara ditolak peramban:', e && e.name, e && e.message);
    if (e && e.name === 'NotAllowedError') { tertunda = { a, tok }; toast('Ketuk layar sekali supaya suara Milo terdengar.'); }
    setState('idle');
  });
}
const simpananSuara = new Map(); // teks yang sama (mis. colekan) tidak dibuat ulang
/* Simpanan suara di perangkat (IndexedDB), supaya teks yang sama tidak memakai kuota TTS lagi.
   Ganti VERSI_SUARA kalau suara/model TTS di server diganti. Kalau IndexedDB gagal, diam-diam lewati. */
const VERSI_SUARA = 'v1', MAKS_SIMPAN = 100;
let dbSuaraP = null;
const dbSuara = () => dbSuaraP || (dbSuaraP = new Promise(ok => {
  try {
    const r = indexedDB.open('bsm-suara', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('audio', { keyPath: 'k' }).createIndex('t', 't');
    r.onsuccess = () => ok(r.result); r.onerror = () => ok(null);
  } catch (e) { ok(null); }
}));
async function ambilSuara(k) {
  const db = await dbSuara(); if (!db) return null;
  return new Promise(ok => {
    try {
      const r = db.transaction('audio').objectStore('audio').get(VERSI_SUARA + '|' + k);
      r.onsuccess = () => ok(r.result ? r.result.a : null); r.onerror = () => ok(null);
    } catch (e) { ok(null); }
  });
}
async function taruhSuara(k, a) {
  const db = await dbSuara(); if (!db) return;
  try {
    const st = db.transaction('audio', 'readwrite').objectStore('audio');
    st.put({ k: VERSI_SUARA + '|' + k, a, t: Date.now() });
    st.count().onsuccess = e => { // penuh: buang yang paling lama
      let lebih = e.target.result - MAKS_SIMPAN;
      if (lebih > 0) st.index('t').openCursor().onsuccess = ev => { const c = ev.target.result; if (c && lebih-- > 0) { c.delete(); c.continue(); } };
    };
  } catch (e) { console.warn('Suara tidak tersimpan:', e); }
}
async function ucapServer(text, tok) {
  const emosi = Mood.e, kunci = emosi + '|' + text;
  try {
    let a = simpananSuara.get(kunci);
    if (!a) {
      a = cleanAudio(await ambilSuara(kunci));
      if (!a) {
        a = cleanAudio((await BSM_FB.tts(text, emosi)).audio);
        if (!a) throw new Error('Server tidak mengirim audio');
        taruhSuara(kunci, a);
      }
      simpananSuara.set(kunci, a);
      if (simpananSuara.size > 30) simpananSuara.delete(simpananSuara.keys().next().value);
    }
    if (tok === Suara.tok) ucapAudio(a, tok);
  } catch (e) {
    console.warn('Suara Gemini gagal:', e && e.message);
    if (tok === Suara.tok) setState('idle'); // sengaja tidak memakai suara bot peramban
  }
}
function ucapkan(text, audio) {
  hentikanSuara();
  tertunda = null;
  Milo.say = kataSet(text);
  if (!text && !audio) { setState('idle'); return; }
  const tok = Suara.tok;
  if (audio) ucapAudio(audio, tok);
  else if (FB_ON()) ucapServer(text, tok);
  else ucapWebSpeech(text, tok); // mode lokal tanpa server
}

/* =====================================================================
   NGOBROL SAMA MILO.AI (#/milo, #/milo/ID-SOAL)
   Mic selalu nyala (berhenti sebentar saat Milo bicara agar tidak mendengar dirinya sendiri),
   ucapan dikirim otomatis, jawaban Milo dibacakan otomatis dan digambar di papan.
   ===================================================================== */
const KEY_BELAJAR = 'bsm-belajar';
function catatBelajar(qs, ans) { // simpan hasil per soal supaya Milo tahu di mana kamu kesulitan
  const d = store.get(KEY_BELAJAR) || { v: 1, soal: {} };
  if (!d.soal) d.soal = {};
  const now = Date.now();
  qs.forEach(q => {
    const a = ans[q.id], st = statusSoal(q, a);
    const e = d.soal[q.id] || { n: 0, b: 0, s: 0, k: 0 };
    e.n++; if (st === 'benar') e.b++; else if (st === 'salah') e.s++; else e.k++;
    e.last = st; e.ans = a || ''; e.t = now;
    d.soal[q.id] = e;
  });
  const ids = Object.keys(d.soal);
  if (ids.length > 400) ids.sort((x, y) => d.soal[x].t - d.soal[y].t).slice(0, ids.length - 400).forEach(i => delete d.soal[i]);
  store.set(KEY_BELAJAR, d);
}
function profilBelajar() {
  const d = store.get(KEY_BELAJAR); if (!d || !d.soal || !BANK.length) return null;
  const topik = {}, sulit = [];
  for (const id of Object.keys(d.soal)) {
    const e = d.soal[id], q = BANK.find(x => x.id === id); if (!q) continue;
    const t = topik[q.topik] = topik[q.topik] || { topik: q.topik, subtes: subNama(q.jalur, q.subtes), benar: 0, salah: 0, kosong: 0 };
    t.benar += e.b; t.salah += e.s; t.kosong += e.k;
    if (e.last !== 'benar') sulit.push({ id, topik: q.topik, soal: String(q.soal).replace(/\s+/g, ' ').slice(0, 140), dipilih: e.ans || '', kunci: q.kunci || '', status: e.last, kali_salah: e.s, _o: e.s + e.k, _t: e.t });
  }
  const lemah = Object.values(topik).filter(t => t.salah + t.kosong > 0)
    .map(t => ({ ...t, _p: t.benar / (t.benar + t.salah + t.kosong), _n: t.benar + t.salah + t.kosong }))
    .sort((a, b) => a._p - b._p || b._n - a._n).slice(0, 5).map(({ _p, _n, ...r }) => r);
  const sl = sulit.sort((a, b) => b._o - a._o || b._t - a._t).slice(0, 6).map(({ _o, _t, ...r }) => r);
  return lemah.length || sl.length ? { topik_lemah: lemah, soal_sulit: sl } : null;
}
const IC_MIC = '<svg class="ic-mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/><path class="ic-slash" d="M4 4l16 16"/></svg>';
const IC_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
const IC_STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
const IC_VAD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>';
const IC_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const IC_SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>';
function miloHtml() {
  const kembali = S.result ? '<button class="milo-back" type="button" data-action="backResult">← Kembali ke hasil</button>' : '<a class="milo-back" href="#/">← Beranda</a>';
  return `<main class="milo-page"><div class="milo-wrap">
    <div class="milo-top">${kembali}<h1>Ngobrol sama Milo.ai</h1></div>
    <div class="milo-layout">
    <div class="milo-frame">
      <div class="milo-stage">
        <div class="milo-board" id="miloBoard" aria-label="Papan tulis Milo"></div>
        <div class="milo-start" id="miloStart" hidden>Ketuk di mana saja untuk mulai ngobrol sama Milo</div>
      </div>
      <div class="milo-q" id="miloQ" aria-live="polite" hidden><span class="q-in"></span></div>
      <div class="milo-mascot">
        <div class="milo-side">
          <div class="m-bubble" id="mBubble" role="status" aria-live="polite" hidden></div>
        </div>
        <button class="mascot-box milo-box" type="button" data-action="mascotPoke" aria-label="Colek Milo">${MASKOT_SVG}</button>
      </div>
      <section class="milo-chat" id="miloChat" role="dialog" aria-label="Chat dengan Milo" hidden>
        <header><b>Chat dengan Milo</b><button class="chat-x" type="button" data-action="miloChatClose" aria-label="Tutup chat">${IC_X}</button></header>
        <div class="chat-log" id="miloLog" role="log" aria-live="polite"></div>
        <form class="chat-form" id="miloType"><input id="miloIn" type="text" maxlength="500" autocomplete="off" placeholder="Ketik pertanyaanmu…" aria-label="Pertanyaan untuk Milo"><button class="chat-send" type="submit" aria-label="Kirim">${IC_SEND}</button></form>
      </section>
    </div>
    <div class="milo-ctl-col" role="group" aria-label="Kontrol Milo">
            <button class="ctl-btn" id="miloMicBtn" type="button" data-action="miloMic" data-s="busy" aria-pressed="true" aria-label="Matikan mikrofon">${IC_MIC}<i class="ctl-pulse" aria-hidden="true"></i></button>
            <button class="ctl-btn ctl-stop" id="miloStopBtn" type="button" data-action="miloPotong" aria-label="Potong Milo (Spasi)" title="Potong Milo (Spasi)" hidden>${IC_STOP}</button>
            ${VAD_OK ? `<button class="ctl-btn" id="miloVadBtn" type="button" data-action="miloVad" aria-pressed="${vadAktif()}" aria-label="Potong Milo dengan suara" title="Potong Milo dengan suara: ${vadAktif() ? 'nyala' : 'mati'}">${IC_VAD}</button>` : ''}
            <button class="ctl-btn" id="miloChatBtn" type="button" data-action="miloChat" aria-expanded="false" aria-controls="miloChat" aria-label="Buka chat">${IC_CHAT}<i class="ctl-dot" hidden></i></button>
    </div>
    </div>
  </div></main>`;
}
const stripSet = (h, t) => { const i = h.querySelector('.q-in'); if (!i) return; i.textContent = String(t || '').slice(-300); h.hidden = !t; requestAnimationFrame(() => { h.scrollLeft = h.scrollWidth; }); };
const heard = t => { // teks hasil pengenalan suara: satu baris di atas papan; kosong = kembali menampilkan pertanyaan terakhir
  const h = $('#miloQ'); if (!h) return;
  if (t) { Milo.heardAktif = true; h.classList.add('interim'); stripSet(h, t); }
  else if (Milo.heardAktif) { Milo.heardAktif = false; h.classList.remove('interim'); stripSet(h, Milo.lastQ || ''); }
};
function renderLog() {
  const l = $('#miloLog'); if (!l) return;
  l.innerHTML = Milo.log.length ? Milo.log.map(m => `<div class="chat-msg ${m.who}">${esc(m.teks)}</div>`).join('') : '<div class="chat-empty">Belum ada obrolan. Ngomong aja ke Milo, atau ketik di sini.</div>';
  l.scrollTop = l.scrollHeight;
}
function logTambah(who, teks) {
  Milo.log.push({ who, teks: String(teks).slice(0, 500) }); Milo.log = Milo.log.slice(-40);
  const c = $('#miloChat'); if (!c) return;
  if (c.hidden) { if (who === 'milo') { const d = $('.ctl-dot'); if (d) d.hidden = false; } } else renderLog();
}
function bukaChat() {
  const c = $('#miloChat'); if (!c) return;
  c.hidden = false; const b = $('#miloChatBtn'); if (b) b.setAttribute('aria-expanded', 'true');
  const d = $('.ctl-dot'); if (d) d.hidden = true;
  renderLog(); setTimeout(() => { const i = $('#miloIn'); if (i) i.focus(); }, 60);
}
function tutupChat() {
  const c = $('#miloChat'); if (!c || c.hidden) return;
  c.hidden = true; const b = $('#miloChatBtn'); if (b) { b.setAttribute('aria-expanded', 'false'); b.focus(); }
}
const miloKetik = bukaChat;
function toggleMiloMic() {
  if (!SR) { toast('Peramban ini belum mendukung mikrofon. Ketik lewat ikon chat, atau pakai Chrome/Edge.'); return; }
  if (Milo.tolakMic) { toast('Izin mikrofon ditolak. Aktifkan lewat ikon gembok di address bar.'); return; }
  Milo.micOff = !Milo.micOff;
  if (Milo.micOff) miloJeda(); else miloLanjut();
  updVoiceUI();
}
function miloStop() {
  Milo.aktif = false; Milo.tok++;
  clearTimeout(Milo.tKirim); clearTimeout(Milo.tLanjut);
  if (Milo.unlock) { Milo.unlock(); Milo.unlock = null; }
  if (Milo.rec) { try { Milo.rec.abort(); } catch (e) {} Milo.rec = null; }
  Milo.micOn = false; Milo.sibuk = false; Milo.buf = ''; vadStop();
  hentikanSuara(); askTok++; Suara.state = 'idle'; mascotStop();
}
function miloMulai(id) {
  miloStop();
  Object.assign(Milo, { micOff: false, log: [], aktif: true, soalId: id || '', hist: [], buf: '', sibuk: false, izin: null, tolakMic: false, errN: 0, terpotong: false, pending: '', say: new Set(), sayUntil: 0 });
  const tok = ++Milo.tok;
  touchIdle(); updVoiceUI();
  const go = () => { if (!Milo.aktif || tok !== Milo.tok) return; miloIzin(); miloAwal(); };
  if (!navigator.userActivation || navigator.userActivation.hasBeenActive) { go(); return; }
  // dibuka langsung lewat alamat: peramban baru boleh bersuara setelah ada sentuhan pertama
  const el = $('#miloStart'); if (el) el.hidden = false;
  const once = () => { clean(); if (el) el.hidden = true; go(); };
  const clean = () => { document.removeEventListener('pointerdown', once, true); document.removeEventListener('keydown', once, true); };
  document.addEventListener('pointerdown', once, true); document.addEventListener('keydown', once, true);
  Milo.unlock = clean;
}
function miloIzin() {
  if (!SR) { Milo.izin = false; toast('Peramban ini belum mendukung mikrofon. Ketik lewat ikon chat, atau pakai Chrome/Edge.'); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { Milo.izin = true; miloLanjut(); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(st => { st.getTracks().forEach(t => t.stop()); if (!Milo.aktif) return; Milo.izin = true; miloLanjut(); })
    .catch(() => { if (!Milo.aktif) return; Milo.izin = false; Milo.tolakMic = true; miloKetik(); toast('Izin mikrofon ditolak. Aktifkan lewat ikon gembok di address bar, atau ketik pertanyaanmu.'); });
}
function miloAwal() {
  const q = Milo.soalId && BANK.find(x => x.id === Milo.soalId);
  if (q) askMilo('Bantu aku paham soal ini.', 'soal', 'Soal ' + q.id + ' · ' + q.topik);
  else askMilo('Halo Milo!', 'sapa', '');
}
/* ---------- Memotong Milo: mic tetap dengar saat Milo bicara, ucapan siswa (bukan gema suara Milo) menghentikan Milo ---------- */
const KATA_POTONG = new Set(['stop', 'berhenti', 'tunggu', 'bentar', 'sebentar', 'cukup', 'diam', 'wait']);
const kataNorm = t => String(t || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 1);
const kataSet = t => new Set(kataNorm(t));
function kemungkinanBarge(t) { // true bila yang terdengar kata-kata baru, bukan kata-kata yang sedang Milo ucapkan
  const k = kataNorm(t); if (!k.length) return false;
  const baru = k.filter(w => !Milo.say.has(w));
  if (k.length <= 3 && k.some(w => KATA_POTONG.has(w) && !Milo.say.has(w))) return true; // 'stop', 'tunggu', 'bentar' (kata itu bukan bagian ucapan Milo)
  return baru.length >= 4 && baru.length / k.length >= 0.7; // kalimat panjang yang hampir seluruhnya kata baru
}
function buangGema(t) { // buang awalan yang jelas gema suara Milo (3 kata berturut-turut atau lebih)
  const k = String(t).trim().split(/\s+/).filter(Boolean); let i = 0;
  while (i < k.length && Milo.say.has((kataNorm(k[i])[0]) || '')) i++;
  return i >= 3 && i < k.length ? k.slice(i).join(' ') : k.join(' ');
}
function potongMilo(suara) { // suara = true bila dipotong karena siswa mulai bicara; false bila lewat tombol/Spasi/klik
  const now = performance.now();
  Milo.terpotong = true; Milo.potongAt = now;
  Milo.terimaSampai = suara ? now + 7000 : 0; // dipotong lewat suara: ucapan siswa diterima semua; lewat tombol: gema Milo tetap disaring
  Milo.sayUntil = now + 1800;
  if (Milo.sibuk) { Milo.req++; Milo.sibuk = false; Milo.pending = ''; } // masih menunggu jawaban: dibatalkan
  cancelAnimationFrame(penRaf); document.querySelectorAll('.milo-board .pen').forEach(p => p.remove());
  document.querySelectorAll('.milo-board svg').forEach(v => { try { v.getAnimations({ subtree: true }).forEach(a => { try { a.finish(); } catch (e) {} }); } catch (e) {} }); // gambar yang sedang dibuat langsung selesai
  hentikanSuara();
  try { if (SPEECH_OK) { window.speechSynthesis.cancel(); setTimeout(() => { try { window.speechSynthesis.cancel(); } catch (e) {} }, 90); } } catch (e) {}
  bicara('');
  setState('idle'); setEmosi('netral');
}
/* Deteksi suara siswa lewat volume mikrofon (dengan peredam gema peramban): kalau siswa mulai bicara saat Milo bicara, Milo langsung diam,
   tidak menunggu pengenalan kata. Ambang mengikuti volume suara Milo sendiri supaya gemanya tidak dikira siswa. */
const VAD_OK = !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent); // di HP mic tidak bisa dipakai dua pengguna sekaligus
const vadAktif = () => VAD_OK && store.get('bsm-vad') !== '0';
function vadMulai(stream) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !stream) return;
    Milo.vadCtx = new AC(); const an = Milo.vadCtx.createAnalyser(); an.fftSize = 1024;
    Milo.vadCtx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize), kal = []; let sejak = 0, ambang = 0;
    const mulai = performance.now();
    const loop = () => {
      Milo.vadRaf = 0; if (!Milo.aktif || !Milo.vadCtx) return;
      if (Suara.state === 'speaking') {
        an.getByteTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) { const x = (buf[i] - 128) / 128; sum += x * x; }
        const rms = Math.sqrt(sum / buf.length), t = performance.now() - mulai;
        if (t < 1300) kal.push(rms); // kalibrasi: seberapa keras suara Milo sendiri masuk ke mic
        else {
          if (!ambang) { kal.sort((p, q) => p - q); const p90 = kal.length ? kal[Math.floor(kal.length * 0.9)] : 0; ambang = Math.max(0.06, p90 * 2.2 + 0.05); }
          if (rms > ambang) { if (!sejak) sejak = performance.now(); else if (performance.now() - sejak > 450) { sejak = 0; potongMilo(true); return; } } else sejak = 0;
        }
      }
      Milo.vadRaf = requestAnimationFrame(loop);
    };
    Milo.vadMulai = mulai; Milo.vadRaf = requestAnimationFrame(loop);
  } catch (e) {}
}
function vadBuka() { // mic untuk deteksi suara dibuka HANYA saat Milo bicara (pengenalan suara sedang dijeda), jadi tidak bentrok
  if (!vadAktif() || Milo.stream || Milo.vadBusy || !navigator.mediaDevices) return;
  Milo.vadBusy = true;
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(st => {
    Milo.vadBusy = false;
    if (Suara.state !== 'speaking' || !Milo.aktif) { st.getTracks().forEach(t => t.stop()); return; }
    Milo.stream = st; vadMulai(st);
  }).catch(() => { Milo.vadBusy = false; });
}
function vadStop() {
  if (Milo.vadRaf) { cancelAnimationFrame(Milo.vadRaf); Milo.vadRaf = 0; }
  if (Milo.vadCtx) { try { Milo.vadCtx.close(); } catch (e) {} Milo.vadCtx = null; }
  if (Milo.stream) { Milo.stream.getTracks().forEach(t => t.stop()); Milo.stream = null; }
}
function ringkasPapan(items) { // isi papan terakhir, supaya 'ini' atau 'itu' pada pertanyaan lanjutan nyambung
  const tulis = (items || []).filter(i => i.kind === 'text').map(i => i.text).slice(0, 8);
  const gambar = (items || []).filter(i => i.kind === 'gambar').map(i => i.apa.slice(0, 50));
  return (tulis.length ? ' [Papan: ' + tulis.join(' | ') + ']' : '') + (gambar.length ? ' [Gambar: ' + gambar.join(', ') + ']' : '');
}
function miloJeda() { // tutup mic sementara (Milo sedang berpikir atau bicara)
  clearTimeout(Milo.tKirim); Milo.buf = ''; heard('');
  if (Milo.rec) { const r = Milo.rec; Milo.rec = null; Milo.micOn = false; try { r.abort(); } catch (e) {} updVoiceUI(); }
}
function miloLanjut() {
  if (!Milo.aktif || !SR || Milo.tolakMic || Milo.micOff || Milo.izin !== true || Milo.rec) return;
  if (Suara.state === 'speaking' && store.get('bsm-barge') !== '1') return;
  let rec;
  try { rec = new SR(); } catch (e) { Milo.tolakMic = true; miloKetik(); return; }
  rec.lang = 'id-ID'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
  rec.onstart = () => { if (Milo.rec === rec) { Milo.micOn = true; Milo.errN = 0; updVoiceUI(); } };
  rec.onresult = e => {
    let fin = '', interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += ' ' + r[0].transcript; else interim += r[0].transcript; }
    const baru = (fin + ' ' + interim).replace(/\s+/g, ' ').trim();
    if (!baru) return;
    if ((Suara.state === 'speaking' || performance.now() < Milo.sayUntil) && performance.now() > Milo.terimaSampai) {
      if (!kemungkinanBarge(baru)) return; // gema suara Milo sendiri, abaikan
      if (Suara.state === 'speaking') potongMilo(true); // siswa memotong: Milo diam dan menyimak
      fin = buangGema(fin); interim = buangGema(interim);
    }
    if (fin.trim()) Milo.buf += ' ' + fin;
    heard((Milo.buf + ' ' + interim).replace(/\s+/g, ' ').trim());
    clearTimeout(Milo.tKirim);
    if (Milo.buf.trim()) Milo.tKirim = setTimeout(miloKirim, interim ? 1500 : 900);
    touchIdle();
  };
  rec.onerror = e => {
    const c = e && e.error;
    if (c === 'not-allowed' || c === 'service-not-allowed') { Milo.tolakMic = true; miloKetik(); toast('Izin mikrofon ditolak. Aktifkan lewat ikon gembok di address bar, atau ketik pertanyaanmu.'); }
    else if (c === 'audio-capture') { Milo.tolakMic = true; miloKetik(); toast('Mikrofon tidak ditemukan. Kamu bisa mengetik pertanyaan.'); }
    else if (c === 'network') { if (++Milo.errN === 1) toast('Mikrofon butuh koneksi internet.'); if (Milo.errN >= 4) { Milo.tolakMic = true; miloKetik(); } }
  };
  rec.onend = () => {
    if (Milo.rec === rec) { Milo.rec = null; Milo.micOn = false; updVoiceUI(); }
    if (Milo.aktif) { clearTimeout(Milo.tLanjut); Milo.tLanjut = setTimeout(miloLanjut, Milo.errN ? 1500 : 350); }
  };
  Milo.rec = rec;
  try { rec.start(); } catch (e) { Milo.rec = null; }
}
function miloKirim() {
  let t = Milo.buf.replace(/\s+/g, ' ').trim(); Milo.buf = ''; heard('');
  if (t.length < 3) return;
  if (Milo.sibuk && Milo.pending) t = Milo.pending + '. ' + t; // siswa menambah ucapan saat Milo masih berpikir: digabung
  askMilo(t, 'ngobrol', t);
}
function miloKonteks(mode) {
  const k = { mode, profil: profilBelajar(), obrolan: Milo.hist.slice(-5) };
  const q = Milo.soalId && BANK.find(x => x.id === Milo.soalId);
  if (q) {
    const e = ((store.get(KEY_BELAJAR) || {}).soal || {})[q.id];
    const a = (S.ans && S.ans[q.id]) || (e && e.ans) || '';
    Object.assign(k, { soal: q.soal, opsi: q.opsi, kunci: q.kunci, pembahasan: q.pembahasan, jawaban_siswa: a, status_siswa: a ? statusSoal(q, a) : (e ? e.last : 'kosong') });
  }
  k.papan = ringkasRuang();
  return k;
}
async function askMilo(teks, mode, label) {
  if (!Milo.aktif) return;
  const tok = Milo.tok, req = ++Milo.req;
  Milo.pending = mode === 'ngobrol' ? teks : '';
  Milo.sibuk = true; hentikanSuara(); setState('thinking'); touchIdle();
  if (mode === 'ngobrol') logTambah('kamu', teks); else if (mode === 'soal') logTambah('kamu', 'Bahas ' + label);
  const rl = mode === 'ngobrol' && reaksiLokal(teks); if (rl) { setEmosi(rl[0], rl[1], 6000); bicara(rl[2], 4500); }
  const q = Milo.soalId && BANK.find(x => x.id === Milo.soalId);
  try {
    if (!FB_ON()) { // tanpa Firebase: bawakan pembahasan bawaan soal
      const steps = q ? cleanSteps(q.langkah_ai) : [];
      const j = { steps: steps.length ? steps : [{ tipe: 'kesimpulan', teks: 'Milo.ai aktif setelah Firebase dan server AI tersambung.' }], papan: stepsKePapan(steps), speech: (q && narasiPelajaran(q)) || 'Halo! Aku Milo. Aku siap ngobrol kalau server AI sudah tersambung ya!', audio: null, emosi: 'senang', gerak: 'melambai', reaksi: '' };
      Milo.sibuk = false; miloTulis(label, j); return;
    }
    const ctx = miloKonteks(mode);
    if (Milo.terpotong) { ctx.terpotong = true; Milo.terpotong = false; }
    const r = await BSM_FB.tanyaAI(teks, ctx);
    if (!Milo.aktif || tok !== Milo.tok || req !== Milo.req) return; // sudah ada pertanyaan yang lebih baru
    const j = jawabanDariServer(r);
    Milo.hist.push({ u: mode === 'ngobrol' ? teks : label || teks, m: (j.speech + ringkasPapan(j.papan)).slice(0, 480) }); Milo.hist = Milo.hist.slice(-5);
    Milo.sibuk = false; Milo.pending = ''; miloTulis(label, j);
  } catch (e) {
    if (!Milo.aktif || tok !== Milo.tok || req !== Milo.req) return;
    Milo.sibuk = false; Milo.pending = '';
    setEmosi('sedih', null, 6000); bicara(String((e && e.message) || 'Aku gagal menjawab.').slice(0, 100), 7000);
    ucapkan('Aduh, aku lagi gagal menjawab. Coba lagi ya!', null);
  }
}

/* ---------- Menulis jawaban di papan tulis ---------- */
/* ---------- Peta papan: tahu bagian mana yang sudah terisi, supaya lanjutan tidak menimpa ---------- */
const PETA = { C: 16, R: 10, cw: 50, ch: 48 };
function petaPapan(host) { // grid terisi (1) atau kosong (0) dari semua tulisan dan goresan di papan
  const g = Array.from({ length: PETA.R }, () => Array(PETA.C).fill(0));
  for (let r = 7; r < PETA.R; r++) for (let c = 12; c < PETA.C; c++) g[r][c] = 1; // pojok kanan bawah = tempat maskot
  const svg = host && host.querySelector('svg.papan'); if (!svg) return g;
  svg.querySelectorAll('.sk:not(.ph)').forEach(el => {
    let b; try { b = el.getBBox(); } catch (e) { return; }
    if (!b || (!b.width && !b.height)) return;
    for (let r = Math.max(0, Math.floor(b.y / PETA.ch)); r <= Math.min(PETA.R - 1, Math.floor((b.y + b.height) / PETA.ch)); r++)
      for (let c = Math.max(0, Math.floor(b.x / PETA.cw)); c <= Math.min(PETA.C - 1, Math.floor((b.x + b.width) / PETA.cw)); c++) g[r][c] = 1;
  });
  (svg._gambar || []).forEach(q => { // kotak gambar yang sudah dipesan ikut dihitung terisi
    for (let r = Math.max(0, Math.floor(q.y / PETA.ch)); r <= Math.min(PETA.R - 1, Math.floor((q.y + q.h) / PETA.ch)); r++)
      for (let c = Math.max(0, Math.floor(q.x / PETA.cw)); c <= Math.min(PETA.C - 1, Math.floor((q.x + q.w) / PETA.cw)); c++) g[r][c] = 1;
  });
  return g;
}
function kosongTerbesar(g, tutup) { // persegi panjang kosong terluas (dalam sel), lalu piksel
  let best = null;
  for (let r1 = 0; r1 < PETA.R; r1++) for (let c1 = 0; c1 < PETA.C; c1++) {
    let maxC = PETA.C;
    for (let r2 = r1; r2 < PETA.R; r2++) {
      let c2 = c1; while (c2 < maxC && !g[r2][c2]) c2++;
      maxC = c2; if (maxC <= c1) break;
      const a = (r2 - r1 + 1) * (maxC - c1);
      if (!best || a > best.a) best = { a, r1, c1, r2, c2: maxC - 1 };
    }
  }
  if (!best || best.a < 4) return null;
  if (tutup) for (let r = best.r1; r <= best.r2; r++) for (let c = best.c1; c <= best.c2; c++) g[r][c] = 1;
  return { x: best.c1 * PETA.cw, y: best.r1 * PETA.ch, w: (best.c2 - best.c1 + 1) * PETA.cw, h: (best.r2 - best.r1 + 1) * PETA.ch };
}
function muatKotak(g, w, h) { // cari tempat kosong untuk kotak w x h (piksel); null bila tidak muat
  const nc = Math.ceil(w / PETA.cw), nr = Math.ceil(h / PETA.ch);
  for (let r = 0; r + nr <= PETA.R; r++) for (let c = 0; c + nc <= PETA.C; c++) {
    let ok = true;
    for (let i = r; i < r + nr && ok; i++) for (let j = c; j < c + nc; j++) if (g[i][j]) { ok = false; break; }
    if (ok) return { x: c * PETA.cw, y: r * PETA.ch };
  }
  return null;
}
function kotakItem(it) { // perkiraan kotak sebuah item papan
  const bb = ps => { const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
  switch (it.kind) {
    case 'text': { const w = it.text.length * it.ukuran * 0.48, h = it.ukuran * 1.1; return { x: it.rata === 'tengah' ? it.x - w / 2 : it.x, y: it.y - it.ukuran * 0.85, w, h }; }
    case 'gambar': return { x: it.x, y: it.y, w: it.w, h: it.h };
    case 'coret': return bb(it.pts);
    case 'line': case 'arrow': return bb([[it.x, it.y], [it.x2, it.y2]]);
    case 'circle': return { x: it.x - it.r, y: it.y - it.r, w: it.r * 2, h: it.r * 2 };
    case 'ellipse': return { x: it.x - it.rx, y: it.y - it.ry, w: it.rx * 2, h: it.ry * 2 };
    case 'rect': return { x: it.x, y: it.y, w: it.w, h: it.h };
  }
  return null;
}
function rectsPapan(host) { // kotak isi papan sekarang: tulisan, goresan di luar kotak gambar, kotak gambar, dan tempat maskot
  const svg = host && host.querySelector('svg.papan'); const out = [{ x: 600, y: 320, w: 200, h: 160, maskot: true }];
  if (!svg) return out;
  const gb = svg._gambar || []; gb.forEach(q => out.push({ x: q.x, y: q.y, w: q.w, h: q.h, gambar: true }));
  svg.querySelectorAll('.sk:not(.ph)').forEach(el => {
    let b; try { b = el.getBBox(); } catch (e) { return; }
    if (!b || (!b.width && !b.height)) return;
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    if (gb.some(q => cx >= q.x && cx <= q.x + q.w && cy >= q.y && cy <= q.y + q.h)) return; // sudah terwakili kotak gambar
    out.push({ x: b.x, y: b.y, w: b.width, h: b.height, teks: el.tagName === 'text' });
  });
  return out;
}
function bentrok(host, items) { // true bila item baru menimpa isi papan yang ada
  const ada = rectsPapan(host), tab = (a, b) => a.x + 4 < b.x + b.w && a.x + a.w - 4 > b.x && a.y + 4 < b.y + b.h && a.y + a.h - 4 > b.y;
  for (const it of items) {
    const k = kotakItem(it); if (!k) continue;
    for (const e of ada) {
      if (it.kind === 'text' && e.teks) continue; // teks vs teks diatur otomatis oleh tata letak
      if (it.kind === 'text' && !e.gambar && !e.maskot) continue;
      if (tab(k, e)) return true;
    }
  }
  return false;
}
function ringkasRuang() { // teks keadaan papan untuk server: isi, kotak gambar, dan area kosong terbesar
  const host = $('#miloBoard'), svg = host && host.querySelector('svg.papan');
  if (!svg || !svg.querySelector('.sk:not(.ph)')) return 'Papan kosong (bebas dipakai kecuali pojok kanan bawah x>600,y>320 tempat maskot).';
  const teks = [...svg.querySelectorAll('text.sk:not(.ph)')].slice(0, 12).map(t => `"${t.textContent.slice(0, 24)}"(${Math.round(t.getAttribute('x'))},${Math.round(t.getAttribute('y'))})`);
  const gb = (svg._gambar || []).map(q => `"${q.apa.slice(0, 40)}" di kotak (${Math.round(q.x)},${Math.round(q.y)},${Math.round(q.w)},${Math.round(q.h)})`);
  const g = petaPapan(host), pg = g.map(r => r.slice()), k1 = kosongTerbesar(g, true), k2 = kosongTerbesar(g, true);
  const f = k => k ? `(x=${k.x}, y=${k.y}, lebar=${k.w}, tinggi=${k.h})` : '';
  const penuh = Math.round(100 * pg.flat().filter(Boolean).length / (PETA.R * PETA.C));
  return ('Papan terisi sekitar ' + penuh + '%. Isi papan sekarang: teks ' + (teks.join(', ') || '-') + (gb.length ? '; gambar ' + gb.join(', ') : '') + '. Area kosong terbesar: ' + (f(k1) || 'tidak ada, papan penuh') + (k2 ? ' dan ' + f(k2) : '') + '.').slice(0, 900);
}

const nunggu = ms => new Promise(ok => setTimeout(ok, ms));
const nungguPotong = async (ms, t0) => { const akhir = performance.now() + ms; while (performance.now() < akhir && !(Milo.potongAt > t0)) await nunggu(Math.min(120, Math.max(1, akhir - performance.now()))); };
const kalimatSpeech = t => String(t || "").split(/(?<=[.!?…])\s+/).filter(x => x.trim());
async function miloTulis(pertanyaan, jwb) {
  const tok = ++askTok, t0 = performance.now();
  const host = $('#miloBoard'); if (!host) return;
  Milo.lastQ = pertanyaan || ''; Milo.heardAktif = false; const qEl = $('#miloQ'); if (qEl) { qEl.classList.remove('interim'); stripSet(qEl, Milo.lastQ); }
  if (jwb.speech) logTambah('milo', jwb.speech);
  setEmosi(jwb.emosi, jwb.gerak, 9000);
  if (jwb.reaksi) bicara(jwb.reaksi, 5500);
  ucapkan(jwb.speech, jwb.audio); // suara dan maskot langsung jalan; papan hanya disentuh bila jawabannya memang butuh visual
  if (!jwb.papan.length) return; // obrolan biasa: papan dibiarkan seperti semula
  // Waktu tampil tiap item = posisi kalimat yang menyebutnya di dalam ucapan (field "saat")
  const dur = durUcap(jwb), kal = kalimatSpeech(jwb.speech), tot = kal.join(' ').length || 1;
  const mulaiMs = n => { let c = 0; for (let i = 0; i < Math.min(n - 1, kal.length); i++) c += kal[i].length + 1; return (c / tot) * dur * 0.95; };
  const tunda = n => (Milo.potongAt > t0 ? 0 : Math.max(0, mulaiMs(n) - (performance.now() - t0)));
  const gambarItems = jwb.papan.filter(i => i.kind === 'gambar');
  let tambah = !!jwb.lanjut && !!host.querySelector('svg.papan');
  if (tambah && bentrok(host, jwb.papan)) tambah = false; // item baru menabrak isi lama: papan dibersihkan dan ditulis dari awal, tidak ditumpuk
  // pesanan gambar dikirim sekarang (butuh beberapa detik), tampilnya nanti tepat saat dibahas
  const janji = new Map();
  for (const g of gambarItems) janji.set(g, FB_ON() && BSM_FB.gambarAI ? BSM_FB.gambarAI(g.apa, { x: g.x, y: g.y, w: g.w, h: g.h, tema: String(pertanyaan || '').slice(0, 200) }).catch(() => null) : Promise.resolve(null));
  const t1 = tunda(Math.min(...jwb.papan.map(i => i.saat || 1)));
  if (t1 > 700) { await nungguPotong(t1, t0); if (tok !== askTok || !host.isConnected) return; }
  tambah = tambah && !!host.querySelector('svg.papan') && !bentrok(host, jwb.papan);
  if (!tambah && host.firstChild && !reduceMotion) { // papan lama dihapus dulu, lalu Milo menulis dari nol
    host.firstChild.style.transition = 'opacity .35s'; host.firstChild.style.opacity = 0;
    await nunggu(380);
    if (tok !== askTok || !host.isConnected) return;
  }
  const gbr = gambarPapan(host, jwb.papan, Math.max(1800, dur - (performance.now() - t0)), false, { tambah, tunda });
  const sv = host.querySelector('svg.papan'); if (sv && !sv._gambar) sv._gambar = [];
  for (const g of gbr) { if (sv) sv._gambar.push({ apa: g.apa, x: g.x, y: g.y, w: g.w, h: g.h }); tampilGambar(g, janji.get(g), tok, tunda(g.saat || 1)); }
}
async function tampilGambar(g, janji, tok, ms) { // gambar tampil bertahap saat bahasannya tiba (atau segera setelah selesai dibuat, kalau telat)
  const host = $('#miloBoard'), svg = host && host.querySelector('svg.papan'); if (!svg || !janji) return;
  const t = performance.now(); let ph = null;
  const tPh = setTimeout(() => { if (tok === askTok && svg.isConnected) { ph = svgEl('text', { x: g.x + g.w / 2, y: g.y + g.h / 2 }); ph.setAttribute('class', 'sk txt lbl ph'); ph.style.textAnchor = 'middle'; ph.textContent = '✎ Milo lagi gambar…'; svg.appendChild(ph); } }, ms);
  let r = null;
  try { r = await janji; } catch (e) {}
  clearTimeout(tPh);
  const sisa = ms - (performance.now() - t); if (sisa > 0) await nungguPotong(sisa, t);
  if (ph) ph.remove();
  if (tok !== askTok || !host.isConnected || !host.contains(svg)) return;
  const items = cleanPapan(r && r.items, 120);
  if (!items.length) return;
  const n = items.filter(i => i.kind === 'coret').length;
  gambarPapan(host, items, Math.min(16000, 3500 + n * 230), false, { tambah: true });
}

const MASKOT_SVG = `<svg class="mascot" data-state="idle" data-emosi="netral" viewBox="0 0 120 140" aria-hidden="true" focusable="false">
  <ellipse class="m-shadow" cx="60" cy="134" rx="30" ry="5"/>
  <g class="m-ring"><circle cx="60" cy="56" r="46"/></g>
  <g class="m-hop"><g class="m-body">
    <g class="m-arm-l"><path d="M34 96 Q16 104 20 120"/></g>
    <rect class="m-torso" x="34" y="86" width="52" height="44" rx="18"/>
    <g class="m-arm-r"><path d="M86 96 Q104 88 102 68"/><rect class="m-chalk" x="98" y="56" width="8" height="16" rx="2" transform="rotate(8 102 64)"/></g>
    <g class="m-head">
      <path class="m-hair m-hair-back" d="M78.5 22.0 L68.2 7.7 L53.6 17.6 L36.0 12.4 L31.7 30.2 L15.8 37.9 L23.0 54.0 L15.8 70.1 L31.7 77.8 L42.7 83.9 L54.0 88.0 L66.0 88.0 L77.2 83.9 L96.0 84.2 L94.8 66.7 L108.0 54.0 L94.8 41.3 L96.0 23.8 L78.5 22.0 Z"/>
      <circle class="m-face" cx="60" cy="54" r="34"/>
      <path class="m-hair m-bangs" d="M26.6 49 A34 34 0 0 1 54.1 20.5 L57 37 L50 31 L49 42 L42 34 L38 43 L33 36 L30 44 Z"/>
      <g class="m-cap" transform="rotate(-12 66 30)">
        <path class="m-cap-dome" d="M46 41 Q43 17 66 14 Q92 14 94 38 Q70 31 46 41 Z"/>
        <path class="m-cap-brim" d="M88 33 Q108 31 108 45 Q99 51 89 44 Z"/>
        <rect class="m-cap-emblem" x="60" y="22" width="11" height="5.5" rx="2.5" transform="rotate(-32 65 25)"/>
      </g>
      <circle class="m-cheek" cx="38" cy="68" r="5"/><circle class="m-cheek" cx="82" cy="68" r="5"/>
      <g class="m-look">
        <g class="m-eyes"><ellipse cx="47" cy="56" rx="4" ry="5"/><ellipse cx="73" cy="56" rx="4" ry="5"/></g>
        <g class="m-eyes-up"><path d="M41 59 Q47 50 53 59"/><path d="M67 59 Q73 50 79 59"/></g>
        <g class="m-eyes-sleep"><path d="M41 56 Q47 62 53 56"/><path d="M67 56 Q73 62 79 56"/></g>
      </g>
      <path class="m-lid" d="M41.5 51.5 L52.5 51.5 M67.5 51.5 L78.5 51.5"/>
      <path class="m-brow m-brow-l" d="M41 44 L53 44"/><path class="m-brow m-brow-r" d="M67 44 L79 44"/>
      <path class="m-smile" d="M52 74 Q61 77 70 71"/>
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
const GAYA_SUARA = { // variasi emosi dibuat sangat tipis supaya karakter suara tetap sama
  netral: { r: 1.02, p: 1.02 }, senang: { r: 1.05, p: 1.06 }, semangat: { r: 1.08, p: 1.08 }, bangga: { r: 1.02, p: 1.05 },
  sedih: { r: .94, p: .95 }, kesal: { r: 1.03, p: .98 }, marah: { r: 1.08, p: .95 },
  kaget: { r: 1.08, p: 1.1 }, bingung: { r: .98, p: 1.03 }, malu: { r: .96, p: 1.06, v: .9 }, ngantuk: { r: .88, p: .95, v: .8 }
};
const mascotEl = () => $('.mascot');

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
  if (/\b(males|malas|bosan|ngantuk)\b/.test(t)) return ['kesal', 'menggeleng', 'Hadeh, jangan males dong!'];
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
  if (Suara.state === 'idle') ucapkan(r[2], null);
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

async function playBoard(q) {
  const tok = ++boardTok; boardSkip = false; askTok++; hentikanSuara(); setState('idle');
  const body = $('#boardBody'); if (!body) return;
  ucapkan(narasiPelajaran(q), null);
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
  if (a === 'milo') return BANK.length ? miloHtml() : shell(emptyBox('Bank soal belum termuat', 'Milo butuh bank soal untuk tahu soal yang kamu kerjakan. Tunggu sebentar atau muat ulang.', '<br><button class="btn btn-primary btn-sm" type="button" data-action="reload" style="margin-top:14px">Muat ulang</button>'));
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
  closeModal(); closeMenus(); if (Milo.aktif) miloStop();
  const p = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (e) { return x; } });
  const a = p[0] || '', b = p[1] || '';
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
  if (a === 'milo' && BANK.length) miloMulai(b);
}
const nav = h => { if (location.hash === h) route(); else location.hash = h; };

/* =====================================================================
   RENDER & EVENT
   ===================================================================== */
function render(scroll = true) {
  Object.keys(views).forEach(k => { views[k].hidden = k !== S.view; });
  siteNav.hidden = S.view === 'exam' || (S.view === 'page' && /^#\/milo(\/|$)/.test(location.hash)); // papan Milo layar penuh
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
  if (Milo.aktif && Suara.state === 'speaking' && e.target.closest('.milo-stage')) { potongMilo(); return; } // sentuh papan saat Milo bicara = potong (mudah di HP)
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
    case 'wbSkip': boardSkip = true; break;
    case 'mascotPoke': if (Milo.aktif && Suara.state === 'speaking') potongMilo(); else colek(); break;
    case 'miloPotong': potongMilo(); break;
    case 'miloVad': { const on = !vadAktif(); store.set('bsm-vad', on ? '1' : '0'); if (!on) vadStop(); const b = $('#miloVadBtn'); if (b) { b.setAttribute('aria-pressed', String(on)); b.title = 'Potong Milo dengan suara: ' + (on ? 'nyala' : 'mati'); } toast(on ? 'Kamu bisa memotong Milo dengan bicara. Kalau Milo terpotong sendiri, matikan atau pakai headphone.' : 'Potong lewat suara dimatikan. Pakai tombol Stop atau Spasi.'); break; }
    case 'miloMic': toggleMiloMic(); break;
    case 'miloChat': { const c = $('#miloChat'); if (c && !c.hidden) tutupChat(); else bukaChat(); break; }
    case 'miloChatClose': tutupChat(); break;
    case 'goMilo': { const id = d.id; closeBoard(); nav('#/milo/' + encodeURIComponent(id)); break; }
    case 'backResult': miloStop(); S.view = 'result'; history.replaceState(null, '', '#/'); document.querySelectorAll('#mainMenu [data-nav]').forEach(el => { el.removeAttribute('aria-current'); el.classList.remove('on'); }); render(); break;
    case 'resume': resumeExam(); break;
    case 'dropResume': store.del(KEY_EXAM); renderExtras(); break;
    case 'clearHist': store.del(KEY_HIST); if (FB_ON()) BSM_FB.riwayatClear().catch(() => {}); renderExtras(); break;
    case 'report': toast('Laporan diterima. Terima kasih! (' + d.id + ')'); break;
  }
});

(function () { // strip teks suara: seret dengan mouse atau sentuh untuk menggeser
  let el = null, x0 = 0, s0 = 0;
  document.addEventListener('pointerdown', e => { const q = e.target.closest && e.target.closest('#miloQ'); if (!q) return; el = q; x0 = e.clientX; s0 = q.scrollLeft; q.classList.add('drag'); });
  document.addEventListener('pointermove', e => { if (el && e.pointerType === 'mouse') el.scrollLeft = s0 - (e.clientX - x0); });
  const stop = () => { if (el) el.classList.remove('drag'); el = null; };
  document.addEventListener('pointerup', stop); document.addEventListener('pointercancel', stop);
})();
document.addEventListener('keydown', e => {
  if (Milo.aktif && Suara.state === 'speaking' && (e.key === ' ' || e.key === 'Escape') && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) { e.preventDefault(); potongMilo(); return; }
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
    { const c = $('#miloChat'); if (c && !c.hidden) { tutupChat(); return; } }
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

document.addEventListener('submit', e => { if (e.target.id !== 'miloType') return; e.preventDefault(); const i = $('#miloIn'), t = i.value.trim(); if (t && Milo.aktif && !Milo.sibuk) { i.value = ''; askMilo(t, 'ngobrol', t); } });
window.addEventListener('beforeunload', e => { if (S.view === 'exam') { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Mulai ---------- */
$('#year').textContent = new Date().getFullYear();
syncThemeButtons();
window.addEventListener('hashchange', route);
const promoReady = loadPromos();
route();
loadQuestions();

/* ---------- Milo bisa diseret ke mana saja (halaman Milo.ai) ---------- */
(function () {
  let g = null, baruDiseret = 0;
  const batas = (v, a, b) => Math.min(b, Math.max(a, v));
  document.addEventListener('pointerdown', e => {
    const box = e.target.closest && e.target.closest('.milo-box');
    if (!box || e.button) return;
    const w = box.closest('.milo-mascot'), r = box.getBoundingClientRect(), x = w._x || 0, y = w._y || 0;
    g = { box, w, id: e.pointerId, sx: e.clientX, sy: e.clientY, x, y, geser: false,
      minX: x - r.left, maxX: x + document.documentElement.clientWidth - r.right,
      minY: y - r.top, maxY: y + window.innerHeight - r.bottom };
    try { box.setPointerCapture(e.pointerId); } catch (err) {}
  });
  document.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (!g.geser) {
      if (Math.hypot(dx, dy) < 8) return; // gerakan kecil tetap dianggap colekan
      g.geser = true; g.w.classList.add('diseret');
      touchIdle(); setEmosi('kaget', 'diam', 20000); bicara('Waa, aku terbang!', 20000);
    }
    g.w._x = batas(g.x + dx, g.minX, g.maxX); g.w._y = batas(g.y + dy, g.minY, g.maxY);
    g.w.style.translate = g.w._x + 'px ' + g.w._y + 'px';
    g.w.style.setProperty('--miring', batas((e.movementX || 0) * 2, -18, 18) + 'deg');
  });
  const lepas = e => {
    if (!g || e.pointerId !== g.id) return;
    if (g.geser) {
      baruDiseret = performance.now();
      g.w.classList.remove('diseret');
      const r = [['senang', 'melompat', 'Hehe, seru! Lagi dong.'], ['bingung', 'menggeleng', 'Aduh, pusing aku…'], ['kesal', 'menggeleng', 'Pelan-pelan dong!']][Math.floor(Math.random() * 3)];
      setEmosi(r[0], r[1], 4000); bicara(r[2], 3000); touchIdle();
    }
    g = null;
  };
  document.addEventListener('pointerup', lepas);
  document.addEventListener('pointercancel', lepas);
  document.addEventListener('click', e => { // selesai menyeret jangan dihitung colekan
    if (performance.now() - baruDiseret < 250 && e.target.closest && e.target.closest('.milo-box')) { e.stopPropagation(); e.preventDefault(); }
  }, true);
})();
