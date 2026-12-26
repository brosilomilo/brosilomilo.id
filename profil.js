'use strict';
/* Jendela akun (tombol foto di navbar) dan halaman #/profil, #/profil/progres. */
(function () {
  const user = () => { const a = window.BSM_FB && BSM_FB.enabled && BSM_FB.auth, u = a && a.currentUser; return u && !u.isAnonymous ? u : null; };
  const info = (u, k) => u[k] || (u.providerData.find(p => p[k]) || {})[k] || '';
  const namaDari = u => info(u, 'displayName') || String(info(u, 'email')).split('@')[0] || 'Pengguna';
  const ikon = d => `<svg class="pf-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const MAHKOTA = ikon('M3 8l5 4 4-7 4 7 5-4-2 10H5zM5 21h14'), PANAH = ikon('M5 12h14M13 6l6 6-6 6');
  const IK = { progres: ikon('M3 17l6-6 4 4 8-8M15 7h6v6'), profil: ikon('M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0'), keluar: ikon('M10 4H4v16h6M15 8l4 4-4 4M19 12H9') };

  /* ---------- Data profil: lokal dulu, lalu Firestore profil/{uid} ---------- */
  const kunci = u => 'bsm-profil-' + u.uid;
  const data = u => store.get(kunci(u)) || {};
  const dimuat = {};
  function muat(u) {
    return dimuat[u.uid] || (dimuat[u.uid] = BSM_FB.profilGet().then(d => { if (d) store.set(kunci(u), d); return !!d; }).catch(() => false));
  }
  function simpan(u, ubah) {
    const d = Object.assign(data(u), ubah); store.set(kunci(u), d);
    return BSM_FB.profilSet(d).then(() => toast('Tersimpan.'), () => toast('Tersimpan di perangkat ini saja.'));
  }

  const fotoUrl = u => { const f = data(u).foto; return /^data:image\/jpeg;base64,/.test(f || '') ? f : info(u, 'photoURL'); };
  const foto = u => {
    const h = esc(namaDari(u).charAt(0).toUpperCase()), url = fotoUrl(u);
    return url ? `<img class="ava" src="${esc(url)}" alt="" referrerpolicy="no-referrer" data-huruf="${h}">` : `<span class="ava">${h}</span>`;
  };
  document.addEventListener('error', e => {
    const t = e.target; if (!t.matches || !t.matches('img.ava')) return;
    const s = document.createElement('span'); s.className = 'ava'; s.textContent = t.dataset.huruf; t.replaceWith(s);
  }, true);

  /* ---------- Status paket: premium/{uid}, hanya diisi admin ---------- */
  const PAKET = { membership: 'Membership', eceran: 'Eceran' };
  function isiStatus(el, u) {
    const tampil = (nama, ket, naik) => {
      el.innerHTML = `<div class="pf-paket">${MAHKOTA}<div><small>Paket kamu</small><b>${nama}</b>${ket ? `<small>${ket}</small>` : ''}</div></div>
        ${naik ? `<a class="btn btn-primary pf-naik" href="#/premium">${MAHKOTA} Upgrade Premium ${PANAH}</a>` : ''}`;
      const lencana = document.getElementById('pfLencana'); if (lencana) lencana.textContent = nama;
    };
    tampil('Mengecek…');
    BSM_FB.premium().then(p => {
      const habis = p && p.sampai && new Date(p.sampai + 'T23:59:59') < new Date();
      if (!p || !PAKET[p.paket] || habis) return tampil('Gratis', '', true);
      tampil('Premium ' + PAKET[p.paket], p.sampai ? 'Berlaku sampai ' + esc(p.sampai) : '');
    }).catch(e => e && e.code === 'permission-denied' ? tampil('Gratis', '', true) : tampil('Belum bisa dicek', 'Periksa koneksi internet.'));
  }

  const keluar = () => BSM_FB.auth.signOut().then(() => { location.hash = '#/'; akunTombol(); });

  /* ---------- Jendela akun ---------- */
  let kotak = null;
  const tombol = () => document.getElementById('tombolAkun');
  function tutup() { if (!kotak) return; kotak.remove(); kotak = null; tombol().setAttribute('aria-expanded', 'false'); }
  const kepala = u => `<div class="pf-kepala">${foto(u)}<div><b>${esc(namaDari(u))}</b><small>${esc(info(u, 'email'))}</small></div></div>`;
  function buka() {
    const u = user(), b = tombol().getBoundingClientRect();
    kotak = document.createElement('div');
    kotak.className = 'card pf-pop'; kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-label', 'Akun');
    kotak.style.top = b.bottom + 12 + 'px';
    kotak.style.right = Math.max(12, document.documentElement.clientWidth - b.right) + 'px';
    kotak.innerHTML = `${kepala(u)}<div class="pf-kotak" id="pfStatus"></div>
      <a class="pf-menu" href="#/profil/progres">${IK.progres} Progresku</a><a class="pf-menu" href="#/profil">${IK.profil} Profilku</a>
      <button class="pf-menu pf-merah" type="button">${IK.keluar} Keluar</button>`;
    document.body.appendChild(kotak);
    tombol().setAttribute('aria-expanded', 'true');
    kotak.querySelector('button').onclick = keluar;
    isiStatus(kotak.querySelector('#pfStatus'), u);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#tombolAkun')) {
      if (!user()) return;
      e.preventDefault(); return kotak ? tutup() : buka();
    }
    if (kotak && (!kotak.contains(e.target) || e.target.closest('a'))) tutup();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && kotak) { tutup(); tombol().focus(); } });
  ['hashchange', 'resize'].forEach(ev => window.addEventListener(ev, tutup));
  window.addEventListener('scroll', tutup, { passive: true });

  window.akunTombol = () => {
    const a = tombol(); if (!a) return;
    const u = user(); tutup();
    a.classList.toggle('berfoto', !!u);
    if (u) { a.innerHTML = foto(u); a.setAttribute('aria-label', 'Buka akun ' + namaDari(u)); }
    else { a.textContent = 'Masuk'; a.removeAttribute('aria-label'); }
  };

  /* ---------- Halaman profil ---------- */
  const KELAS = ['10', '11', '12', 'Gap Year / Lulusan'];
  const isian = (d, k, label, maks, tipe) => `<label class="pf-isi"><span>${label}</span><input data-k="${k}" type="${tipe || 'text'}" maxlength="${maks}" value="${esc(d[k] || '')}" placeholder="Isi"></label>`;
  const bidang = (label, v) => `<div><small>${label}</small><b>${esc(v || 'Belum diisi')}</b></div>`;
  function kartu(u) {
    const d = data(u), n = [fotoUrl(u), d.bio, d.kelas, d.sekolah, d.kampus, d.prodi].filter(Boolean).length;
    return `<div class="pf-atas"><b>Kartu pejuang PTN</b><span class="pf-lencana" id="pfLencana">${document.getElementById('pfLencana') ? esc(document.getElementById('pfLencana').textContent) : ''}</span></div>
      ${kepala(u)}<p>${esc(d.bio || 'Belum ada bio.')}</p><hr>
      <div class="pf-dua">${bidang('Kelas', d.kelas)}${bidang('Sekolah', d.sekolah)}${bidang('Kampus impian', d.kampus)}${bidang('Prodi', d.prodi)}</div>
      <div class="pf-baris"><span>Kelengkapan profil</span><b>${n}/6</b></div><div class="bar"><i style="width:${n / 6 * 100}%"></i></div>`;
  }
  function progres() {
    const h = (store.get(KEY_HIST) || []).slice(-5).reverse(), soal = Object.values((store.get(KEY_BELAJAR) || {}).soal || {});
    const benar = soal.reduce((a, x) => a + x.b, 0), total = soal.reduce((a, x) => a + x.n, 0), pct = total ? Math.round(benar / total * 100) : 0;
    const p = typeof profilBelajar === 'function' && profilBelajar();
    if (!total && !h.length) return '<p class="pf-kecil">Belum ada progres. Kerjakan satu latihan dulu.</p><a class="btn btn-primary" href="#/latihan">Mulai latihan</a>';
    return `<div class="pf-baris"><span>Jawaban benar (${benar} dari ${total})</span><b>${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div>
      ${p && p.topik_lemah.length ? '<b>Perlu dilatih lagi</b>' + p.topik_lemah.map(t => `<div class="pf-baris"><span>${esc(t.topik)}</span><b>${t.benar}/${t.benar + t.salah + t.kosong}</b></div>`).join('') : ''}
      ${h.length ? '<b>Skor terakhir</b>' + h.map(x => `<div class="pf-baris"><span>${esc(x.j)} ${esc(paketLabel(x.paket))}</span><b>${nf(x.total)}</b></div>`).join('') : ''}`;
  }

  async function gantiFoto(u, f) {
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size > 5 * 1024 * 1024) return toast('Pakai JPG, PNG, atau WebP maksimal 5 MB.');
    let img; try { img = await createImageBitmap(f); } catch (e) { return toast('Foto tidak bisa dibuka.'); }
    const s = Math.min(img.width, img.height); if (s < 100) return toast('Ukuran minimal 100 x 100 piksel.');
    const c = document.createElement('canvas'); c.width = c.height = 200;
    c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 200, 200);
    await simpan(u, { foto: c.toDataURL('image/jpeg', .82) }); akunTombol(); profilMulai();
  }

  window.profilHtml = () => '<div class="akun-wrap pf-hal" id="profil"></div>';
  window.profilMulai = () => {
    const el = document.getElementById('profil'); if (!el) return;
    const u = user();
    if (!u) { el.innerHTML = '<div class="card akun"><h1>Profilku</h1><p>Masuk dulu untuk melihat profil.</p><a class="btn btn-primary" href="#/daftar">Masuk</a></div>'; return; }
    const d = data(u);
    el.innerHTML = `<section class="card pf-kartu" id="pfKartu">${kartu(u)}</section>
      <section class="card akun" id="pfHalStatus"></section>
      <div class="akun-dua"><a class="btn btn-ghost" href="#/premium">Langganan</a><button class="btn btn-ghost pf-merah" type="button" data-pf="keluar">Keluar</button></div>
      <section class="card akun"><h3>Target kuliah</h3>${isian(d, 'kampus', 'Kampus impian', 60)}${isian(d, 'prodi', 'Prodi', 60)}</section>
      <section class="card akun" id="pfProgres"><h3>Progresku</h3>${progres()}</section>
      <section class="card akun"><h3>Foto dan bio</h3><p class="pf-kecil">Muncul di kartu kamu.</p>
        <div class="pf-foto">${foto(u)}<div><button class="btn btn-ghost btn-sm" type="button" data-pf="foto">Ganti foto</button>${d.foto ? '<button class="akun-link" type="button" data-pf="hapusFoto">Hapus foto</button>' : ''}</div></div>
        <input type="file" id="pfFile" accept="image/jpeg,image/png,image/webp" hidden><p class="pf-kecil">JPG, PNG, atau WebP. Maksimal 5 MB, minimal 100 x 100 piksel.</p>
        <textarea data-k="bio" maxlength="150" rows="3" aria-label="Bio" placeholder="Contoh: Kejar FK UI, lagi fokus PK.">${esc(d.bio || '')}</textarea></section>
      <section class="card akun"><h3>Sekolah</h3><label class="pf-isi"><span>Kelas</span><select data-k="kelas"><option value="">Pilih</option>${KELAS.map(k => `<option ${d.kelas === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>${isian(d, 'sekolah', 'Sekolah', 60)}</section>
      <section class="card akun"><h3>Kontak</h3>${isian(d, 'wa', 'WhatsApp', 15, 'tel')}${isian(d, 'ig', 'Instagram', 30)}<p class="pf-kecil">Opsional.</p></section>
      <section class="card akun"><h3>Info Premium</h3><p class="pf-kecil">Lihat paket dan fiturnya.</p><a class="btn btn-primary" href="#/premium">${MAHKOTA} Buka halaman Premium</a></section>
      <section class="card akun"><h3>Hapus akun</h3><p class="pf-kecil">Permanen dan tidak bisa dibatalkan.</p><button class="btn btn-ghost pf-merah" type="button" data-pf="hapus">Hapus akun</button></section>`;
    isiStatus(el.querySelector('#pfHalStatus'), u);
    el.onchange = async e => {
      const t = e.target;
      if (t.id === 'pfFile') return t.files[0] && gantiFoto(u, t.files[0]);
      if (!t.dataset.k) return;
      await simpan(u, { [t.dataset.k]: t.value.trim() });
      const k = document.getElementById('pfKartu'); if (k) k.innerHTML = kartu(u);
    };
    el.onclick = async e => {
      const b = e.target.closest('[data-pf]'); if (!b) return;
      const aksi = b.dataset.pf;
      if (aksi === 'keluar') keluar();
      if (aksi === 'foto') el.querySelector('#pfFile').click();
      if (aksi === 'hapusFoto') { await simpan(u, { foto: '' }); akunTombol(); profilMulai(); }
      if (aksi === 'hapus') {
        if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.textContent = 'Tekan sekali lagi untuk menghapus'; return; }
        b.disabled = true;
        try {
          await BSM_FB.hapusAkun();
          [kunci(u), KEY_HIST, KEY_BELAJAR, 'bsm-chat'].forEach(k => store.del(k));
          location.hash = '#/'; akunTombol(); toast('Akun sudah dihapus.');
        } catch (er) { b.disabled = false; toast(er.message || 'Gagal menghapus akun.'); }
      }
    };
    if (location.hash === '#/profil/progres') el.querySelector('#pfProgres').scrollIntoView();
    if (!dimuat[u.uid]) muat(u).then(ada => { if (ada) { akunTombol(); profilMulai(); } });
  };
  if (window.BSM_FB && BSM_FB.enabled) BSM_FB.auth.onAuthStateChanged(() => {
    akunTombol(); const u = user();
    if (u) muat(u).then(ada => ada && akunTombol());
    if (location.hash.startsWith('#/profil')) profilMulai();
  });
})();
