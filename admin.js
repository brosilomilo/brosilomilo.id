'use strict';
/* =====================================================================
   brosilomilo.id — admin.js
   Editor bank soal berbasis browser. Output: questions.json untuk app.js.
   Jalankan lewat server lokal (Live Server / npx serve) atau Vercel.
   ===================================================================== */

/* ---------- KONFIGURASI ---------- */
const DATA_URL = 'questions.json';
/* Admin hanya berjalan lewat Firebase: login Email/Password + klaim admin:true, data di Firestore.
   Tidak ada PIN atau rahasia lain di file ini. */
const FBMODE = !!(window.BSM_FB && window.BSM_FB.enabled);

/* Harus sama dengan SUBTES di app.js */
const SUBTES = {
  TKA:  [{ kode: 'MAT', nama: 'Matematika' }, { kode: 'BIN', nama: 'Bahasa Indonesia' }, { kode: 'IPA', nama: 'IPA' }],
  SNBT: [{ kode: 'PU', nama: 'Penalaran Umum' }, { kode: 'PPU', nama: 'Pengetahuan & Pemahaman Umum' }, { kode: 'PBM', nama: 'Pemahaman Bacaan & Menulis' },
         { kode: 'PK', nama: 'Pengetahuan Kuantitatif' }, { kode: 'LBI', nama: 'Literasi Bahasa Indonesia' }, { kode: 'LBE', nama: 'Literasi Bahasa Inggris' }, { kode: 'PM', nama: 'Penalaran Matematika' }],
  CPNS: [{ kode: 'TWK', nama: 'Tes Wawasan Kebangsaan' }, { kode: 'TIU', nama: 'Tes Intelegensia Umum' }, { kode: 'TKP', nama: 'Tes Karakteristik Pribadi' }]
};
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const TIPE = ['langkah', 'rumus', 'coretan', 'kesimpulan'];

/* ---------- HELPER ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const subNama = (j, k) => (SUBTES[j].find(s => s.kode === k) || { nama: k }).nama;
let toastT;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2800); }

/* =====================================================================
   STORAGE ADAPTER
   Antarmuka (semua async agar mudah diganti backend):
     list() -> Promise<Question[]>   upsert(q, oldId?)   remove(id)   replaceAll(arr)
   ===================================================================== */
const FirebaseAdapter = FBMODE ? {
  name: 'Firebase Firestore (koleksi soal)',
  col() { return BSM_FB.db.collection('soal'); },
  async list() { return (await this.col().get()).docs.map(d => d.data()); },
  async upsert(q, oldId) {
    if (String(q.id).includes('/')) throw new Error('ID soal tidak boleh mengandung "/".');
    const clean = JSON.parse(JSON.stringify(q)); // buang nilai undefined
    const b = BSM_FB.db.batch();
    if (oldId && oldId !== clean.id) b.delete(this.col().doc(oldId));
    b.set(this.col().doc(clean.id), clean);
    await b.commit();
  },
  async remove(id) { await this.col().doc(id).delete(); },
  async replaceAll(arr) {
    if (arr.some(q => String(q.id).includes('/'))) throw new Error('ID soal tidak boleh mengandung "/".');
    const keep = new Set(arr.map(q => q.id));
    const stale = (await this.col().get()).docs.map(d => d.id).filter(id => !keep.has(id));
    const ops = [...arr.map(q => ['set', q.id, JSON.parse(JSON.stringify(q))]), ...stale.map(id => ['del', id])];
    for (let i = 0; i < ops.length; i += 400) {
      const b = BSM_FB.db.batch();
      ops.slice(i, i + 400).forEach(o => o[0] === 'set' ? b.set(this.col().doc(o[1]), o[2]) : b.delete(this.col().doc(o[1])));
      await b.commit();
    }
  }
} : null;
const DB = FirebaseAdapter;

/* Rumus \( ... \) dirender KaTeX (dimuat hanya jika ada rumus) */
const GAMBAR_OK = /^(https?:\/\/|data:image\/(png|jpe?g|webp|gif|svg\+xml);|((\.{0,2}\/)?[\w\-./]+\.(png|jpe?g|webp|gif|svg)$))/i;
let katexP;
function loadKatex() {
  return katexP || (katexP = new Promise((ok, no) => {
    const base = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'katex.min.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = base + 'katex.min.js'; s.onerror = no;
    s.onload = () => { const a = document.createElement('script'); a.src = base + 'contrib/auto-render.min.js'; a.onload = ok; a.onerror = no; document.head.appendChild(a); };
    document.head.appendChild(s);
  }));
}
function mathRender(el) {
  if (!el || !/\\\(|\\\[/.test(el.textContent)) return;
  loadKatex().then(() => window.renderMathInElement && window.renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false })).catch(() => {});
}
const normSoal = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/* =====================================================================
   STATE
   ===================================================================== */
let ITEMS = [];
let editingId = null;   // id asli soal yang sedang diedit (null = soal baru)
let steps = [];         // langkah_ai di form

/* =====================================================================
   GATE LOGIN ADMIN (Firebase Auth)
   ===================================================================== */
let opened = false;
function openApp() { if (opened) return; opened = true; $('#gate').hidden = true; $('#app').hidden = false; init(); }
$('#gateForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!FBMODE) return;
  const err = $('#gateErr'), btn = $('#gateForm button');
  btn.disabled = true; err.textContent = '';
  try { await BSM_FB.adminLogin($('#email').value.trim(), $('#pin').value); $('#pin').value = ''; openApp(); }
  catch (x) { err.textContent = x.message; }
  btn.disabled = false;
});

/* =====================================================================
   TEMA
   ===================================================================== */
const ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function syncTheme() { const d = document.documentElement.getAttribute('data-theme') === 'dark'; document.querySelectorAll('.theme-btn').forEach(b => { b.innerHTML = d ? ICON_SUN + ' Light' : ICON_MOON + ' Dark'; }); }
function toggleTheme() { const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('bsm-theme', t); } catch (e) {} syncTheme(); }

/* =====================================================================
   FORM
   ===================================================================== */
const optHtml = (arr, sel) => arr.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const isTKP = () => $('#f-jalur').value === 'CPNS' && $('#f-subtes').value === 'TKP';

function fillSubtes(selId, jalur, withAll, keep) {
  const arr = (SUBTES[jalur] || []).map(s => [s.kode, s.kode + ' · ' + s.nama]);
  $(selId).innerHTML = optHtml(withAll ? [['', 'Semua subtes'], ...arr] : arr, keep);
}

function buildStatic() {
  const jal = Object.keys(SUBTES);
  $('#f-jalur').innerHTML = optHtml(jal.map(j => [j, j]));
  $('#q-jalur').innerHTML = optHtml([['', 'Semua jalur'], ...jal.map(j => [j, j])]);
  fillSubtes('#f-subtes', jal[0]);
  $('#f-kunci').innerHTML = optHtml(LETTERS.map(l => [l, l]));
  $('#opsiBox').innerHTML = LETTERS.map(l => `
    <div class="oprow"><b>${l}</b>
      <input id="o-${l}" placeholder="Teks opsi ${l}" aria-label="Opsi ${l}">
      <input id="s-${l}" type="number" min="1" max="5" step="1" placeholder="1–5" aria-label="Skor opsi ${l}" hidden></div>`).join('');
  $('#q-subtes').innerHTML = optHtml([['', 'Semua subtes']]);
}

function nextId(j, s) {
  const pre = `${j}-${s}-`;
  const mx = ITEMS.filter(q => q.id.startsWith(pre)).reduce((m, q) => Math.max(m, parseInt(q.id.slice(pre.length), 10) || 0), 0);
  return pre + String(mx + 1).padStart(3, '0');
}

function readForm() {
  const q = {
    id: $('#f-id').value.trim(),
    jalur: $('#f-jalur').value, subtes: $('#f-subtes').value,
    topik: $('#f-topik').value.trim(), tryout: $('#f-tryout').value.trim(), kesulitan: $('#f-kesulitan').value,
    soal: $('#f-soal').value.trim(),
    opsi: {}, kunci: $('#f-kunci').value,
    pembahasan: $('#f-pembahasan').value.trim(),
    langkah_ai: steps.map(s => ({ tipe: s.tipe, teks: s.teks.trim() })).filter(s => s.teks),
    status: $('#f-status').value,
    gambar: $('#f-gambar').value.trim(), gambar_alt: $('#f-galt').value.trim(), a: $('#f-a').value, b: $('#f-b').value
  };
  LETTERS.forEach(l => { q.opsi[l] = $('#o-' + l).value.trim(); });
  if (isTKP()) { q.skor_opsi = {}; LETTERS.forEach(l => { const v = $('#s-' + l).value; q.skor_opsi[l] = v === '' ? NaN : Number(v); }); }
  return q;
}

function validate(q) {
  const e = [];
  if (!q.soal) e.push('Soal masih kosong.');
  LETTERS.forEach(l => { if (!q.opsi[l]) e.push(`Opsi ${l} masih kosong.`); });
  if (!q.kunci || !q.opsi[q.kunci]) e.push('Pilih kunci yang opsinya terisi.');
  if (q.skor_opsi) {
    const bad = LETTERS.filter(l => !Number.isInteger(q.skor_opsi[l]) || q.skor_opsi[l] < 1 || q.skor_opsi[l] > 5);
    if (bad.length) e.push('Skor TKP harus bilangan bulat 1–5 (periksa opsi ' + bad.join(', ') + ').');
  }
  const id = q.id || nextId(q.jalur, q.subtes);
  if (ITEMS.some(x => x.id === id && x.id !== editingId)) e.push(`ID ${id} sudah dipakai soal lain.`);
  if (/\s/.test(id)) e.push('ID tidak boleh mengandung spasi.');
  const dup = q.soal && ITEMS.find(x => x.id !== editingId && normSoal(x.soal) === normSoal(q.soal));
  if (dup) e.push('Isi soal sama dengan soal ' + dup.id + '.');
  if (q.gambar && !GAMBAR_OK.test(q.gambar)) e.push('Gambar harus URL https, path file gambar, atau unggahan.');
  if (q.gambar.length > 400000) e.push('Gambar terlalu besar. Kompres atau pakai URL.');
  if (q.a !== '' && !(Number(q.a) > 0)) e.push('IRT a harus lebih dari 0.');
  if (q.b !== '' && !Number.isFinite(Number(q.b))) e.push('IRT b harus berupa angka.');
  return e;
}

function syncTKP() {
  const t = isTKP();
  LETTERS.forEach(l => { $('#s-' + l).hidden = !t; });
  $('#skorHint').hidden = !t;
  $('#f-kunci').disabled = t;
  if (t) { // kunci TKP = opsi dengan skor tertinggi
    let best = null, bv = -1;
    LETTERS.forEach(l => { const v = Number($('#s-' + l).value); if ($('#s-' + l).value !== '' && v > bv) { bv = v; best = l; } });
    if (best) $('#f-kunci').value = best;
  }
}

function refresh() {
  syncTKP();
  const q = readForm();
  const err = validate(q);
  $('#f-id').placeholder = editingId ? '' : 'otomatis: ' + nextId(q.jalur, q.subtes);
  $('#errs').className = 'errs' + (err.length ? '' : ' ok');
  $('#errs').innerHTML = err.length ? err.map(x => `<li>• ${esc(x)}</li>`).join('') : '<li>Siap disimpan.</li>';
  $('#saveBtn').disabled = err.length > 0;
  $('#saveBtn').textContent = editingId ? 'Simpan perubahan' : 'Simpan soal';
  $('#formTitle').textContent = editingId ? 'Edit soal ' + editingId : 'Soal baru';
  renderPreview(q);
  mathRender($('#preview'));
}

function renderPreview(q) {
  const tkp = !!q.skor_opsi;
  const opts = LETTERS.map(l => `
    <div class="opt static ${l === q.kunci ? 'correct' : ''}"><span class="k">${l}</span><span class="t">${esc(q.opsi[l] || '…')}</span>
    ${l === q.kunci || tkp ? `<span class="lbl">${[l === q.kunci ? (tkp ? 'Terbaik' : 'Kunci') : '', tkp && Number.isFinite(q.skor_opsi[l]) ? '+' + q.skor_opsi[l] : ''].filter(Boolean).join(' · ')}</span>` : ''}</div>`).join('');
  const kes = q.kesulitan === 'mudah' ? 'ok' : q.kesulitan === 'sulit' ? 'bad' : 'warn';
  $('#preview').innerHTML = `
    <article class="card q-card">
      <div class="q-top"><span class="chip">${esc(subNama(q.jalur, q.subtes))}</span><span class="chip">${esc(q.topik || subNama(q.jalur, q.subtes))}</span><span class="chip ${kes}">${esc(q.kesulitan)}</span><span class="chip ${q.status === 'live' ? 'ok' : 'warn'}">${esc(q.status)}</span></div>
      <p class="q-text kv">${esc(q.soal || 'Teks soal akan tampil di sini.')}</p>
      ${q.gambar && GAMBAR_OK.test(q.gambar) ? `<img class="q-img" src="${esc(q.gambar)}" alt="${esc(q.gambar_alt || 'Gambar soal')}">` : ''}
      <div class="opts">${opts}</div>
      <div class="expl" style="margin-top:12px"><b>Pembahasan</b>${esc(q.pembahasan || 'Belum ada pembahasan.')}</div>
      ${q.langkah_ai.length ? `<ol class="stp-pv">${q.langkah_ai.map(s => `<li><b>${esc(s.tipe)}:</b> <span class="kv">${esc(s.teks)}</span></li>`).join('')}</ol>` : ''}
    </article>`;
}

/* ---------- Langkah AI ---------- */
function renderSteps() {
  $('#stepsBox').innerHTML = steps.length ? steps.map((s, i) => `
    <div class="stp">
      <select data-i="${i}" data-f="tipe" aria-label="Tipe langkah ${i + 1}">${optHtml(TIPE.map(t => [t, t]), s.tipe)}</select>
      <textarea data-i="${i}" data-f="teks" rows="2" aria-label="Teks langkah ${i + 1}">${esc(s.teks)}</textarea>
      <button class="btn btn-ghost btn-sm" type="button" data-action="delStep" data-i="${i}" aria-label="Hapus langkah ${i + 1}">Hapus</button>
    </div>`).join('') : '<p style="font-size:.84rem;color:var(--muted)">Belum ada langkah. Tambah manual atau buat draft dari pembahasan.</p>';
}

function genDraft() {
  const q = readForm();
  if (!q.pembahasan && !q.soal) return toast('Isi soal atau pembahasan dulu.');
  if (steps.some(s => s.teks.trim()) && !confirm('Ganti langkah yang sudah ada dengan draft baru?')) return;
  /* PLACEHOLDER: ganti isi fungsi ini dengan panggilan ke API AI di server (jangan simpan API key di file ini). */
  const kalimat = q.pembahasan.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
  steps = [{ tipe: 'langkah', teks: 'Pahami soal: ' + (q.soal.split('\n')[0].slice(0, 110) || '…') }]
    .concat(kalimat.map((t, i) => ({ tipe: i === 0 ? 'rumus' : 'langkah', teks: t })))
    .concat([{ tipe: 'kesimpulan', teks: `Jawaban yang benar adalah ${q.kunci}.` }]);
  renderSteps(); refresh();
  toast('Draft dibuat dari pembahasan. Rapikan manual sebelum dipakai.');
}

/* ---------- Isi / kosongkan form ---------- */
function loadForm(q) {
  $('#f-jalur').value = q.jalur; fillSubtes('#f-subtes', q.jalur, false, q.subtes);
  $('#f-id').value = q.id || ''; $('#f-status').value = q.status || 'draft';
  $('#f-kesulitan').value = q.kesulitan || 'sedang'; $('#f-topik').value = q.topik || ''; $('#f-tryout').value = q.tryout || '';
  $('#f-soal').value = q.soal || ''; $('#f-pembahasan').value = q.pembahasan || '';
  LETTERS.forEach(l => { $('#o-' + l).value = (q.opsi || {})[l] || ''; $('#s-' + l).value = (q.skor_opsi || {})[l] ?? ''; });
  $('#f-kunci').value = q.kunci || 'A';
  $('#f-gambar').value = q.gambar || ''; $('#f-galt').value = q.gambar_alt || ''; $('#f-a').value = q.a ?? ''; $('#f-b').value = q.b ?? '';
  steps = (q.langkah_ai || []).map(s => ({ tipe: TIPE.includes(s.tipe) ? s.tipe : 'langkah', teks: s.teks || '' }));
  renderSteps(); refresh();
}
function resetForm() { editingId = null; loadForm({ jalur: $('#f-jalur').value, subtes: $('#f-subtes').value, status: 'draft', kesulitan: 'sedang' }); }

/* =====================================================================
   SIMPAN, EDIT, HAPUS
   ===================================================================== */
async function save() {
  const q = readForm(); const err = validate(q);
  if (err.length) return refresh();
  q.id = q.id || nextId(q.jalur, q.subtes);
  q.topik = q.topik || subNama(q.jalur, q.subtes);
  const out = { id: q.id, jalur: q.jalur, subtes: q.subtes, topik: q.topik, kesulitan: q.kesulitan, soal: q.soal, opsi: q.opsi, kunci: q.kunci };
  if (q.skor_opsi) out.skor_opsi = q.skor_opsi;
  if (q.tryout) out.tryout = q.tryout;
  if (q.gambar) { out.gambar = q.gambar; if (q.gambar_alt) out.gambar_alt = q.gambar_alt; }
  if (q.a !== '') out.a = Number(q.a);
  if (q.b !== '') out.b = Number(q.b);
  Object.assign(out, { pembahasan: q.pembahasan, langkah_ai: q.langkah_ai, status: q.status });
  try { await DB.upsert(out, editingId); await reload(); toast((editingId ? 'Perubahan disimpan: ' : 'Soal disimpan: ') + out.id); resetForm(); }
  catch (e) { toast(e.message); }
}
function edit(id) {
  const q = ITEMS.find(x => x.id === id); if (!q) return;
  editingId = id; loadForm(q); $('#formBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
async function del(id) {
  if (!confirm('Hapus soal ' + id + '? Tindakan ini tidak bisa dibatalkan (export backup dulu bila ragu).')) return;
  try { await DB.remove(id); if (editingId === id) resetForm(); await reload(); toast('Soal dihapus: ' + id); } catch (e) { toast(e.message); }
}
async function toggleStatus(id) {
  const q = ITEMS.find(x => x.id === id); if (!q) return;
  try { await DB.upsert({ ...q, status: q.status === 'live' ? 'draft' : 'live' }, id); await reload(); } catch (e) { toast(e.message); }
}

/* =====================================================================
   DAFTAR & FILTER
   ===================================================================== */
async function reload() { try { ITEMS = await DB.list(); } catch (e) { ITEMS = []; toast(e.message); } renderList(); refresh(); }

function renderList() {
  const fj = $('#q-jalur').value, fs = $('#q-subtes').value, fst = $('#q-status').value, c = $('#q-cari').value.trim().toLowerCase();
  const rows = ITEMS.filter(q => (!fj || q.jalur === fj) && (!fs || q.subtes === fs) && (!fst || q.status === fst) && (!c || (q.id + ' ' + q.soal).toLowerCase().includes(c)));
  const live = ITEMS.filter(q => q.status !== 'draft').length;
  $('#stat').textContent = `${ITEMS.length} soal · ${live} live · ${ITEMS.length - live} draft`;
  $('#adapterChip').textContent = DB.name;
  $('#tryoutList').innerHTML = [...new Set(ITEMS.map(q => q.tryout).filter(Boolean))].map(n => `<option value="${esc(n)}">`).join('');
  $('#list').innerHTML = rows.length ? rows.map(q => `
    <div class="li">
      <div style="min-width:0">
        <div class="bar-row"><b>${esc(q.id)}</b><span class="chip">${esc(q.subtes)}</span><span class="chip">${esc(q.kesulitan)}</span><span class="chip ${q.status === 'draft' ? 'warn' : 'ok'}">${esc(q.status)}</span>${q.tryout ? `<span class="chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1"/></svg>${esc(q.tryout)}</span>` : ''}</div>
        <p>${esc(q.soal.length > 140 ? q.soal.slice(0, 140) + '…' : q.soal)}</p>
      </div>
      <div class="grp">
        <button class="btn btn-ghost btn-sm" type="button" data-action="toggle" data-id="${esc(q.id)}">${q.status === 'draft' ? 'Jadikan live' : 'Jadikan draft'}</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="edit" data-id="${esc(q.id)}">Edit</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="del" data-id="${esc(q.id)}">Hapus</button>
      </div>
    </div>`).join('')
    : `<p style="color:var(--muted);font-size:.9rem;padding:8px 0">${ITEMS.length ? 'Tidak ada soal yang cocok dengan filter.' : 'Belum ada soal. Isi form di atas, atau klik "Ambil dari questions.json" / "Import JSON".'}</p>`;
}

/* =====================================================================
   EXPORT / IMPORT
   ===================================================================== */
function download(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function exportLive() {
  const live = ITEMS.filter(q => q.status !== 'draft').map(({ status, ...rest }) => rest);
  if (!live.length) return toast('Belum ada soal berstatus live.');
  download('questions.json', live); toast(live.length + ' soal live diexport. Timpa questions.json di proyekmu.');
}
function exportAll() { download('backup-soal-' + new Date().toISOString().slice(0, 10) + '.json', ITEMS); toast('Backup (termasuk draft) diunduh.'); }

function normalize(q) {
  if (!q || typeof q !== 'object' || !q.id || !q.soal || !q.opsi || !q.kunci || !SUBTES[q.jalur] || !SUBTES[q.jalur].some(s => s.kode === q.subtes) || q.opsi[q.kunci] === undefined) return null;
  const o = { id: String(q.id), jalur: q.jalur, subtes: q.subtes, topik: q.topik || subNama(q.jalur, q.subtes), kesulitan: ['mudah', 'sedang', 'sulit'].includes(q.kesulitan) ? q.kesulitan : 'sedang', soal: String(q.soal), opsi: q.opsi, kunci: q.kunci };
  if (q.skor_opsi && typeof q.skor_opsi === 'object') o.skor_opsi = q.skor_opsi;
  if (typeof q.gambar === 'string' && GAMBAR_OK.test(q.gambar)) { o.gambar = q.gambar; if (q.gambar_alt) o.gambar_alt = String(q.gambar_alt); }
  if (typeof q.tryout === 'string' && q.tryout.trim()) o.tryout = q.tryout.trim().slice(0, 80);
  if (Number(q.a) > 0) o.a = Number(q.a);
  if (q.b != null && q.b !== '' && Number.isFinite(Number(q.b))) o.b = Number(q.b);
  o.pembahasan = q.pembahasan || ''; o.langkah_ai = Array.isArray(q.langkah_ai) ? q.langkah_ai : [];
  o.status = q.status === 'draft' ? 'draft' : 'live';
  return o;
}
async function importData(data, mode) {
  const list = Array.isArray(data) ? data : (data && data.soal) || [];
  const ok = list.map(normalize).filter(Boolean), skip = list.length - ok.length;
  if (!ok.length) return toast('Tidak ada soal valid di file itu.');
  if (mode === 'replace' && !confirm(`Ganti semua ${ITEMS.length} soal tersimpan dengan ${ok.length} soal dari file?`)) return;
  const base = mode === 'replace' ? [] : ITEMS.slice();
  ok.forEach(q => { const i = base.findIndex(x => x.id === q.id); if (i >= 0) base[i] = q; else base.push(q); });
  try { await DB.replaceAll(base); await reload(); toast(`${ok.length} soal diimport${skip ? `, ${skip} dilewati karena tidak valid` : ''}.`); } catch (e) { toast(e.message); }
}
async function fetchJson() {
  try { const r = await fetch(DATA_URL, { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); await importData(await r.json(), 'merge'); }
  catch (e) { toast('Gagal membaca ' + DATA_URL + ': ' + e.message + ' (buka lewat server lokal, bukan file://)'); }
}

/* =====================================================================
   EVENT
   ===================================================================== */
const form = () => $('#formBox');
document.addEventListener('click', e => {
  const b = e.target.closest('[data-action]'); if (!b) return; const d = b.dataset;
  switch (d.action) {
    case 'theme': toggleTheme(); break;
    case 'lock': BSM_FB.adminLogout().finally(() => location.reload()); break;
    case 'save': save(); break;
    case 'reset': resetForm(); break;
    case 'addStep': steps.push({ tipe: 'langkah', teks: '' }); renderSteps(); refresh(); break;
    case 'delStep': steps.splice(+d.i, 1); renderSteps(); refresh(); break;
    case 'genDraft': genDraft(); break;
    case 'edit': edit(d.id); break;
    case 'del': del(d.id); break;
    case 'toggle': toggleStatus(d.id); break;
    case 'exportLive': exportLive(); break;
    case 'exportAll': exportAll(); break;
    case 'import': $('#impFile').click(); break;
    case 'fetchJson': fetchJson(); break;
    case 'pickImg': $('#f-gfile').click(); break;
  }
});

function onForm(e) {
  const t = e.target;
  if (t.dataset && t.dataset.f) steps[+t.dataset.i][t.dataset.f] = t.value;
  if (t.id === 'f-jalur') fillSubtes('#f-subtes', t.value);
  refresh();
}
function init() {
  buildStatic(); syncTheme();
  form().addEventListener('input', onForm); form().addEventListener('change', onForm);
  $('#q-jalur').addEventListener('change', () => { fillSubtes('#q-subtes', $('#q-jalur').value, true); renderList(); });
  ['#q-subtes', '#q-status'].forEach(s => $(s).addEventListener('change', renderList));
  $('#q-cari').addEventListener('input', renderList);
  $('#impFile').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { await importData(JSON.parse(await f.text()), $('#impMode').value); } catch (x) { toast('File bukan JSON yang valid.'); }
  });
  $('#f-gfile').addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > 300000) return toast('Gambar maksimal 300 KB. Kompres dulu atau pakai URL.');
    const r = new FileReader(); r.onload = () => { $('#f-gambar').value = r.result; refresh(); }; r.readAsDataURL(f);
  });
  window.addEventListener('beforeunload', e => { const q = readForm(); if (q.soal && !editingId && !ITEMS.some(x => x.soal === q.soal)) { e.preventDefault(); e.returnValue = ''; } });
  promoInit();
  reload().then(resetForm);
}

/* =====================================================================
   KODE PROMO (disimpan di Firestore, koleksi promos)
   ===================================================================== */
const UNTUK = { semua: 'Eceran & Membership', eceran: 'Eceran saja', membership: 'Membership saja' };
let PROMOS = [], promoEdit = null;
let promoQ = Promise.resolve();
function promoSyncFB() {
  const snap = JSON.parse(JSON.stringify(PROMOS));
  promoQ = promoQ.then(async () => {
    const col = BSM_FB.db.collection('promos');
    const keep = new Set(snap.map(p => p.kode));
    const stale = (await col.get()).docs.map(d => d.id).filter(id => !keep.has(id));
    const ops = [...snap.map(p => ['set', p]), ...stale.map(id => ['del', id])];
    for (let i = 0; i < ops.length; i += 400) {
      const b = BSM_FB.db.batch();
      ops.slice(i, i + 400).forEach(o => o[0] === 'set' ? b.set(col.doc(o[1].kode), o[1]) : b.delete(col.doc(o[1])));
      await b.commit();
    }
  }).catch(e => toast('Gagal menyimpan promo ke Firebase: ' + e.message));
  return true;
}
function promoStore() { return promoSyncFB(); }
const promoExpired = p => !!p.berlaku_sampai && new Date(p.berlaku_sampai + 'T23:59:59') < new Date();
function promoRead() {
  return { kode: $('#p-kode').value.trim().toUpperCase(), persen: Number($('#p-persen').value), untuk: $('#p-untuk').value,
    berlaku_sampai: $('#p-sampai').value, keterangan: $('#p-ket').value.trim(), aktif: $('#p-aktif').value === '1' };
}
function promoErrors(p) {
  const e = [];
  if (!/^[A-Z0-9_-]{3,20}$/.test(p.kode)) e.push('Kode 3–20 karakter: huruf, angka, - atau _ (tanpa spasi).');
  if (!Number.isInteger(p.persen) || p.persen < 1 || p.persen > 100) e.push('Diskon harus bilangan bulat 1–100 (%).');
  if (PROMOS.some(x => x.kode === p.kode && x.kode !== promoEdit)) e.push('Kode "' + p.kode + '" sudah dipakai promo lain.');
  return e;
}
function promoReset() {
  promoEdit = null; $('#p-kode').value = ''; $('#p-persen').value = ''; $('#p-untuk').value = 'semua'; $('#p-sampai').value = ''; $('#p-aktif').value = '1'; $('#p-ket').value = '';
  $('#pErrs').innerHTML = ''; $('#promoSaveBtn').textContent = 'Simpan promo';
}
function promoSave() {
  const p = promoRead(), err = promoErrors(p);
  $('#pErrs').innerHTML = err.map(x => `<li>${esc(x)}</li>`).join('');
  if (err.length) return;
  const i = PROMOS.findIndex(x => x.kode === (promoEdit || p.kode));
  if (i >= 0) PROMOS[i] = p; else PROMOS.push(p);
  if (!promoStore()) return;
  toast((promoEdit ? 'Perubahan disimpan: ' : 'Promo dibuat: ') + p.kode); promoReset(); promoRender();
}
function promoRender() {
  const aktif = PROMOS.filter(p => p.aktif && !promoExpired(p)).length;
  $('#promoStat').textContent = `${PROMOS.length} promo · ${aktif} aktif`;
  $('#promoList').innerHTML = PROMOS.length ? PROMOS.map(p => {
    const st = !p.aktif ? ['warn', 'nonaktif'] : promoExpired(p) ? ['bad', 'kedaluwarsa'] : ['ok', 'aktif'];
    return `<div class="li"><div style="min-width:0"><div class="bar-row"><b>${esc(p.kode)}</b><span class="chip ok">Diskon ${esc(p.persen)}%</span><span class="chip">${esc(UNTUK[p.untuk] || UNTUK.semua)}</span>${p.berlaku_sampai ? `<span class="chip">s/d ${esc(p.berlaku_sampai)}</span>` : ''}<span class="chip ${st[0]}">${st[1]}</span></div>${p.keterangan ? `<p>${esc(p.keterangan)}</p>` : ''}</div>
      <div class="grp"><button class="btn btn-ghost btn-sm" type="button" data-action="promoToggle" data-k="${esc(p.kode)}">${p.aktif ? 'Nonaktifkan' : 'Aktifkan'}</button><button class="btn btn-ghost btn-sm" type="button" data-action="promoEditBtn" data-k="${esc(p.kode)}">Edit</button><button class="btn btn-ghost btn-sm" type="button" data-action="promoDel" data-k="${esc(p.kode)}">Hapus</button></div></div>`;
  }).join('') : '<p style="color:var(--muted);font-size:.9rem">Belum ada promo. Isi form di atas lalu klik "Simpan promo".</p>';
}
function promoExport() {
  const out = PROMOS.filter(p => p.aktif).map(p => { const o = { kode: p.kode, persen: p.persen, untuk: p.untuk }; if (p.berlaku_sampai) o.berlaku_sampai = p.berlaku_sampai; if (p.keterangan) o.keterangan = p.keterangan; return o; });
  if (!out.length) return toast('Belum ada promo berstatus aktif.');
  download('promos.json', out); toast(out.length + ' promo aktif diexport. Simpan sebagai promos.json di folder index.html.');
}
function promoImport(data) {
  if (!Array.isArray(data)) return toast('promos.json harus berupa daftar (array).');
  let n = 0;
  data.forEach(x => {
    if (!x || typeof x !== 'object') return;
    const p = { kode: String(x.kode || '').trim().toUpperCase(), persen: Number(x.persen), untuk: ['eceran', 'membership'].includes(x.untuk) ? x.untuk : 'semua',
      berlaku_sampai: /^\d{4}-\d{2}-\d{2}$/.test(x.berlaku_sampai || '') ? x.berlaku_sampai : '', keterangan: String(x.keterangan || '').slice(0, 120), aktif: x.aktif !== false };
    if (!/^[A-Z0-9_-]{3,20}$/.test(p.kode) || !Number.isInteger(p.persen) || p.persen < 1 || p.persen > 100) return;
    const i = PROMOS.findIndex(y => y.kode === p.kode); if (i >= 0) PROMOS[i] = p; else PROMOS.push(p); n++;
  });
  if (n && promoStore()) promoRender();
  toast(n ? n + ' promo diimpor.' : 'Tidak ada promo valid di file.');
}
function promoInit() {
  PROMOS = []; promoRender(); promoReset();
  BSM_FB.db.collection('promos').get().then(sn => { PROMOS = sn.docs.map(d => d.data()); promoRender(); }).catch(e => toast('Gagal membaca promo: ' + e.message));
  $('#p-kode').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''); });
  $('#promoFile').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { promoImport(JSON.parse(await f.text())); } catch (x) { toast('File bukan JSON yang valid.'); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action^="promo"]'); if (!b) return; const k = b.dataset.k;
    switch (b.dataset.action) {
      case 'promoSave': promoSave(); break;
      case 'promoReset': promoReset(); break;
      case 'promoExport': promoExport(); break;
      case 'promoImport': $('#promoFile').click(); break;
      case 'promoToggle': { const p = PROMOS.find(x => x.kode === k); if (p) { p.aktif = !p.aktif; promoStore(); promoRender(); } break; }
      case 'promoEditBtn': { const p = PROMOS.find(x => x.kode === k); if (!p) break; promoEdit = p.kode;
        $('#p-kode').value = p.kode; $('#p-persen').value = p.persen; $('#p-untuk').value = p.untuk; $('#p-sampai').value = p.berlaku_sampai || ''; $('#p-aktif').value = p.aktif ? '1' : '0'; $('#p-ket').value = p.keterangan || '';
        $('#promoSaveBtn').textContent = 'Simpan perubahan'; $('#promoBox').scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      case 'promoDel': if (confirm('Hapus promo ' + k + '?')) { PROMOS = PROMOS.filter(x => x.kode !== k); if (promoEdit === k) promoReset(); promoStore(); promoRender(); } break;
    }
  });
}

syncTheme();
if (!FBMODE) {
  $('#gateErr').textContent = 'Firebase belum dikonfigurasi. Isi firebase-config.js lalu muat ulang halaman.';
  $('#gateForm button').disabled = true;
} else {
  BSM_FB.onAdmin(() => openApp()); // sesi admin yang masih aktif langsung masuk
  $('#email').focus();
}
