'use strict';
/* Chat Milo: obrolan teks biasa, terpisah dari Papan AI (#/milo). Riwayat disimpan di peramban. */
(function () {
  const KUNCI = 'bsm-chat';
  const SARAN = ['Analisis hasil latihanku', 'Tips Penalaran Matematika', 'Strategi belajar efektif', 'Bantu aku di Literasi Inggris', 'Jelasin persamaan linear'];
  let daftar = [], aktif = null, sibuk = false, berkas = null;
  // Sikap Milo: 'motivasi' (galak, default) atau 'friendly' (baik dan sopan)
  const SAPA = { motivasi: ['Udah belajar belum hari ini?', 'Jangan cuma dibuka doang. Tanya sekarang.'], friendly: ['Halo, mau belajar apa hari ini?', 'Santai saja, tanyakan apa pun. Aku bantu pelan-pelan.'] };
  let sikap = 'motivasi';
  try { if (localStorage.getItem('bsm-sikap') === 'friendly') sikap = 'friendly'; } catch (e) {}
  function tampilSikap() { document.querySelectorAll('[data-sikap]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sikap === sikap)); }
  // Wajah Milo sesuai sikap: marah untuk motivasi, berhalo untuk friendly
  function wajah(el, gaya, kepalaSaja) {
    el.innerHTML = MASKOT_SVG;
    const s = el.firstElementChild;
    s.dataset.emosi = gaya === 'friendly' ? 'senang' : 'marah';
    if (kepalaSaja) s.setAttribute('viewBox', '4 -10 112 118');
    if (gaya === 'friendly' && kepalaSaja) s.insertAdjacentHTML('beforeend', `<ellipse class="halo" cx="60" cy="${kepalaSaja ? 6 : 8}" rx="24" ry="7"/>`);
  }
  // Jawaban Milo: baris "1." atau "-" jadi daftar, **kata** jadi tebal. Semua teks di-escape dulu.
  function rapikan(t) {
    let html = '', daftarBuka = '';
    const tutup = () => { if (daftarBuka) html += `</${daftarBuka}>`; daftarBuka = ''; };
    for (const baris of String(t).split('\n')) {
      const m = baris.match(/^\s*(?:(\d+)[.)]|[-*•])\s+(.*)$/);
      const isi = esc(m ? m[2] : baris.replace(/^#+\s*/, '').trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      if (m) {
        const tag = m[1] ? 'ol' : 'ul';
        if (daftarBuka !== tag) { tutup(); html += m[1] ? `<ol start="${Number(m[1])}">` : '<ul>'; daftarBuka = tag; }
        html += `<li>${isi}</li>`;
      } else if (isi) { tutup(); html += `<p>${isi}</p>`; }
    }
    tutup(); return html;
  }
  const MAKS = 3 * 1024 * 1024;   // batas unggah server Vercel ±4,5 MB setelah base64
  const bacaUrl = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('File gagal dibaca.')); r.readAsDataURL(f); });
  // Foto dikecilkan dulu (maks sisi 1600px) supaya ringan dikirim
  async function siapkan(f) {
    if (/^image\//.test(f.type)) {
      const img = new Image(), url = URL.createObjectURL(f);
      try { img.src = url; await img.decode(); } catch (e) { throw new Error('Gambar tidak bisa dibuka.'); } finally { URL.revokeObjectURL(url); }
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      return { nama: f.name, mime: 'image/jpeg', data: c.toDataURL('image/jpeg', .85).split(',')[1] };
    }
    const mime = /\.pdf$/i.test(f.name) ? 'application/pdf' : /\.(txt|md|csv)$/i.test(f.name) ? 'text/plain' : '';
    if (!mime) throw new Error('Yang bisa diunggah: foto, PDF, atau file teks.');
    if (f.size > MAKS) throw new Error('File terlalu besar. Maksimal 3 MB.');
    return { nama: f.name, mime, data: (await bacaUrl(f)).split(',')[1] };
  }
  function tampilLampiran() {
    const el = $('#chatLampiran'); if (!el) return;
    el.hidden = !berkas;
    el.innerHTML = berkas ? `<span>📎 ${esc(berkas.nama)}</span><button type="button" id="lepasFile" aria-label="Hapus file">×</button>` : '';
  }
  const muat = () => { try { daftar = JSON.parse(localStorage.getItem(KUNCI)) || []; } catch (e) { daftar = []; } };
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(daftar.slice(0, 30))); } catch (e) {} };

  window.chatHtml = () => `<div class="chat">
    <aside class="chat-samping" id="chatSamping">
      <h2>Riwayat Chat</h2>
      <button class="btn btn-primary" type="button" id="chatBaru">+ Chat Baru</button>
      <input id="chatCari" type="search" placeholder="Cari chat..." aria-label="Cari chat">
      <div class="chat-riwayat" id="chatRiwayat"></div>
      <a href="#/">← Kembali ke beranda</a>
    </aside>
    <section class="chat-utama">
      <header class="chat-atas">
        <a href="#/" aria-label="Kembali">←</a><b>Milo Chat</b>
        <button class="btn btn-ghost btn-sm chat-buka" type="button" id="chatBuka">Riwayat</button>
        <div class="chat-opsi">
          <a class="chat-jelasin" href="#/milo">✎ Milo Jelasin</a>
          <div class="chat-sikap" role="group" aria-label="Sikap Milo">
            <button type="button" data-sikap="friendly"><span class="ikon-milo" data-wajah="friendly"></span>Friendly</button>
            <button type="button" data-sikap="motivasi"><span class="ikon-milo" data-wajah="motivasi"></span>Motivasi</button>
          </div>
        </div>
      </header>
      <div class="chat-isi" id="chatIsi" aria-live="polite"></div>
      <div class="chat-lampiran" id="chatLampiran" hidden></div>
      <form class="chat-ketik" id="chatForm">
        <input type="file" id="chatFile" accept="image/*,.pdf,.txt,.md,.csv" hidden>
        <button class="chat-klip" type="button" id="chatKlip" aria-label="Unggah file"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11l-8.5 8.5a5 5 0 01-7-7L14 4a3.3 3.3 0 014.7 4.7l-8.6 8.5a1.7 1.7 0 01-2.4-2.4L15.5 7"/></svg></button>
        <input id="chatInput" maxlength="500" placeholder="Mau bahas apa?" autocomplete="off" aria-label="Pesan untuk Milo">
        <button class="btn btn-primary" type="submit">Kirim</button>
      </form>
      <p class="chat-catatan">Milo bisa salah. Cek info penting secara mandiri.</p>
    </section>
  </div>`;

  function gambar() {
    const isi = $('#chatIsi'); if (!isi) return;
    const c = daftar.find(x => x.id === aktif);
    isi.innerHTML = c ? c.pesan.map(p => `<div class="gelembung ${p.u ? 'saya' : 'milo'}">${p.u ? esc(p.t) : rapikan(p.t)}</div>`).join('') + (sibuk ? '<div class="gelembung milo">Milo lagi ngetik…</div>' : '')
      : `<div class="chat-sapa"><div class="chat-milo"></div><h1>${SAPA[sikap][0]}</h1><p>${SAPA[sikap][1]}</p>
         <div class="chat-saran">${SARAN.map(s => `<button type="button" class="btn btn-ghost btn-sm">${s}</button>`).join('')}</div></div>`;
    const besar = $('.chat-milo'); if (besar) wajah(besar, sikap);
    isi.scrollTop = c ? isi.scrollHeight : 0;
    const q = ($('#chatCari').value || '').toLowerCase();
    $('#chatRiwayat').innerHTML = daftar.filter(x => x.judul.toLowerCase().includes(q)).map(x =>
      `<div class="chat-item ${x.id === aktif ? 'on' : ''}"><button type="button" data-id="${esc(x.id)}">${esc(x.judul)}</button><button type="button" data-hapus="${esc(x.id)}" aria-label="Hapus chat">×</button></div>`).join('') || '<p>Belum ada chat.</p>';
  }

  async function kirim(teks) {
    teks = teks.trim(); if (sibuk || (!teks && !berkas)) return;
    const file = berkas; berkas = null; tampilLampiran();
    if (!teks) teks = 'Tolong jelaskan isi file ini.';
    let c = daftar.find(x => x.id === aktif);
    if (!c) { c = { id: String(Date.now()), judul: teks.slice(0, 40), pesan: [] }; daftar.unshift(c); aktif = c.id; }
    const riwayat = c.pesan.slice(-6).map(p => ({ u: p.u, t: p.t.slice(0, 600) }));
    c.pesan.push({ u: true, t: file ? `${teks}\n📎 ${file.nama}` : teks }); sibuk = true; simpan(); gambar();
    let jawab;
    try {
      if (!FB_ON()) throw new Error('Chat aktif setelah Firebase dan server AI tersambung.');
      const r = await BSM_FB.tanyaAI(teks, {}, { mode: 'chat', sikap, riwayat, profil: profilBelajar(), berkas: file ? { mime: file.mime, data: file.data } : undefined });
      jawab = r.teks || r.speech || 'Aku belum punya jawabannya.';
    } catch (e) { jawab = (e && e.message) || 'Gagal menjawab. Coba lagi.'; }
    c.pesan.push({ u: false, t: jawab }); sibuk = false; simpan(); gambar();
  }

  window.chatMulai = () => {
    muat(); berkas = null; gambar(); tampilSikap();
    document.querySelectorAll('.ikon-milo').forEach(el => wajah(el, el.dataset.wajah, true));
    $('#chatFile').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try { berkas = await siapkan(f); tampilLampiran(); } catch (er) { berkas = null; tampilLampiran(); toast(er.message); }
    });
    const akar = $('.chat');
    $('#chatForm').addEventListener('submit', e => { e.preventDefault(); if (sibuk) return; const i = $('#chatInput'); kirim(i.value); i.value = ''; });
    $('#chatCari').addEventListener('input', gambar);
    akar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sikap) {
        sikap = b.dataset.sikap;
        try { localStorage.setItem('bsm-sikap', sikap); } catch (er) {}
        tampilSikap(); return gambar();
      }
      if (b.id === 'chatKlip') return void $('#chatFile').click();
      if (b.id === 'lepasFile') { berkas = null; return tampilLampiran(); }
      if (b.id === 'chatBuka') return void $('#chatSamping').classList.toggle('buka');
      if (b.id === 'chatBaru') aktif = null;
      else if (b.dataset.id) aktif = b.dataset.id;
      else if (b.dataset.hapus) { daftar = daftar.filter(x => x.id !== b.dataset.hapus); if (aktif === b.dataset.hapus) aktif = null; simpan(); return gambar(); }
      else if (b.closest('.chat-saran')) return void kirim(b.textContent);
      else return;
      $('#chatSamping').classList.remove('buka'); gambar();
    });
  };
})();
