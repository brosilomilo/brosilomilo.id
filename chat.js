'use strict';
/* Chat Milo: obrolan teks biasa, terpisah dari Papan AI (#/milo). Riwayat disimpan di peramban. */
(function () {
  const KUNCI = 'bsm-chat';
  const SARAN = ['Analisis hasil latihanku', 'Tips Penalaran Matematika', 'Strategi belajar efektif', 'Bantu aku di Literasi Inggris', 'Jelasin persamaan linear'];
  let daftar = [], aktif = null, sibuk = false;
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
      </header>
      <div class="chat-isi" id="chatIsi" aria-live="polite"></div>
      <form class="chat-ketik" id="chatForm">
        <input id="chatInput" maxlength="500" placeholder="Mau bahas apa?" autocomplete="off" aria-label="Pesan untuk Milo">
        <button class="btn btn-primary" type="submit">Kirim</button>
      </form>
      <p class="chat-catatan">Milo bisa salah. Cek info penting secara mandiri.</p>
    </section>
  </div>`;

  function gambar() {
    const isi = $('#chatIsi'); if (!isi) return;
    const c = daftar.find(x => x.id === aktif);
    isi.innerHTML = c ? c.pesan.map(p => `<div class="gelembung ${p.u ? 'saya' : 'milo'}">${esc(p.t)}</div>`).join('') + (sibuk ? '<div class="gelembung milo">Milo lagi ngetik…</div>' : '')
      : `<div class="chat-sapa"><div class="chat-milo">${MASKOT_SVG}</div><h1>Udah belajar belum hari ini?</h1><p>Jangan cuma dibuka doang. Tanya sekarang.</p>
         <div class="chat-saran">${SARAN.map(s => `<button type="button" class="btn btn-ghost btn-sm">${s}</button>`).join('')}</div></div>`;
    isi.scrollTop = c ? isi.scrollHeight : 0;
    const q = ($('#chatCari').value || '').toLowerCase();
    $('#chatRiwayat').innerHTML = daftar.filter(x => x.judul.toLowerCase().includes(q)).map(x =>
      `<div class="chat-item ${x.id === aktif ? 'on' : ''}"><button type="button" data-id="${esc(x.id)}">${esc(x.judul)}</button><button type="button" data-hapus="${esc(x.id)}" aria-label="Hapus chat">×</button></div>`).join('') || '<p>Belum ada chat.</p>';
  }

  async function kirim(teks) {
    teks = teks.trim(); if (!teks || sibuk) return;
    let c = daftar.find(x => x.id === aktif);
    if (!c) { c = { id: String(Date.now()), judul: teks.slice(0, 40), pesan: [] }; daftar.unshift(c); aktif = c.id; }
    const riwayat = c.pesan.slice(-6).map(p => ({ u: p.u, t: p.t.slice(0, 600) }));
    c.pesan.push({ u: true, t: teks }); sibuk = true; simpan(); gambar();
    let jawab;
    try {
      if (!FB_ON()) throw new Error('Chat aktif setelah Firebase dan server AI tersambung.');
      const r = await BSM_FB.tanyaAI(teks, {}, { mode: 'chat', riwayat, profil: profilBelajar() });
      jawab = r.teks || r.speech || 'Aku belum punya jawabannya.';
    } catch (e) { jawab = (e && e.message) || 'Gagal menjawab. Coba lagi.'; }
    c.pesan.push({ u: false, t: jawab }); sibuk = false; simpan(); gambar();
  }

  window.chatMulai = () => {
    muat(); gambar();
    const akar = $('.chat');
    $('#chatForm').addEventListener('submit', e => { e.preventDefault(); if (sibuk) return; const i = $('#chatInput'); kirim(i.value); i.value = ''; });
    $('#chatCari').addEventListener('input', gambar);
    akar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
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
