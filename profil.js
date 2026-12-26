'use strict';
/* Jendela akun (dari tombol foto di navbar) dan halaman #/profil. */
(function () {
  const user = () => { const a = window.BSM_FB && BSM_FB.enabled && BSM_FB.auth, u = a && a.currentUser; return u && !u.isAnonymous ? u : null; };
  const info = (u, k) => u[k] || (u.providerData.find(p => p[k]) || {})[k] || '';
  const namaDari = u => info(u, 'displayName') || String(info(u, 'email')).split('@')[0] || 'Pengguna';
  const foto = u => {
    const huruf = `<span class="ava">${esc(namaDari(u).charAt(0).toUpperCase())}</span>`, url = info(u, 'photoURL');
    return url ? `<img class="ava" src="${esc(url)}" alt="" referrerpolicy="no-referrer" data-huruf="${esc(namaDari(u))}">` : huruf;
  };
  // Foto gagal dimuat: ganti dengan huruf pertama nama
  document.addEventListener('error', e => {
    const t = e.target; if (!t.matches || !t.matches('img.ava')) return;
    const s = document.createElement('span'); s.className = 'ava'; s.textContent = t.dataset.huruf.charAt(0).toUpperCase(); t.replaceWith(s);
  }, true);

  /* ---------- Status paket: dokumen premium/{uid}, hanya diisi admin ---------- */
  const PAKET = { membership: 'Membership bulanan', eceran: 'Eceran per try out' };
  function isiStatus(el, u) {
    const gratis = () => { el.innerHTML = '<div class="pf-baris"><span>Status paket</span><b class="chip">Gratis</b></div><a class="btn btn-primary btn-sm" href="#/premium">Jadi Premium</a>'; };
    el.innerHTML = '<p class="pf-kecil">Mengecek status paket…</p>';
    BSM_FB.premium().then(p => {
      const habis = p && p.sampai && new Date(p.sampai + 'T23:59:59') < new Date();
      if (!p || !PAKET[p.paket] || habis) return gratis();
      el.innerHTML = `<div class="pf-baris"><span>Status paket</span><b class="chip ok">Premium</b></div>
        <p class="pf-kecil">${PAKET[p.paket]}${p.sampai ? ', berlaku sampai ' + esc(p.sampai) : ''}</p>`;
    }).catch(e => {
      if (e && e.code === 'permission-denied') return gratis();
      el.innerHTML = '<p class="pf-kecil">Status paket belum bisa dicek. Periksa koneksi internet.</p>';
    });
  }

  function progres() {
    const h = store.get(KEY_HIST) || [], soal = Object.values((store.get(KEY_BELAJAR) || {}).soal || {});
    const benar = soal.reduce((a, x) => a + x.b, 0), total = soal.reduce((a, x) => a + x.n, 0);
    const pct = total ? Math.round(benar / total * 100) : 0, akhir = h[h.length - 1];
    return total || h.length ? `<div class="pf-baris"><span>Jawaban benar</span><b>${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div>
      <p class="pf-kecil">${benar} dari ${total} jawaban, ${soal.length} soal berbeda.${akhir ? ` Skor terakhir ${nf(akhir.total)} (${esc(akhir.j)}).` : ''}</p>`
      : '<p class="pf-kecil">Belum ada progres. Kerjakan satu latihan dulu.</p>';
  }

  /* ---------- Jendela akun ---------- */
  let kotak = null;
  const tombol = () => document.getElementById('tombolAkun');
  function tutup() { if (!kotak) return; kotak.remove(); kotak = null; tombol().setAttribute('aria-expanded', 'false'); }
  function buka() {
    const u = user(), b = tombol().getBoundingClientRect();
    kotak = document.createElement('div');
    kotak.className = 'card pf-pop'; kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-label', 'Akun');
    kotak.style.top = b.bottom + 12 + 'px';
    kotak.style.right = Math.max(12, document.documentElement.clientWidth - b.right) + 'px';
    kotak.innerHTML = `<div class="pf-kepala">${foto(u)}<div><b>${esc(namaDari(u))}</b><small>${esc(info(u, 'email'))}</small></div></div>
      <div class="pf-blok" id="pfStatus"></div><div class="pf-blok">${progres()}</div>
      <a class="btn btn-ghost btn-sm" href="#/profil">Profilku</a>`;
    document.body.appendChild(kotak);
    tombol().setAttribute('aria-expanded', 'true');
    isiStatus(kotak.querySelector('#pfStatus'), u);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#tombolAkun')) {
      if (!user()) return; // belum masuk: tautan tetap ke halaman masuk
      e.preventDefault(); return kotak ? tutup() : buka();
    }
    if (kotak && (!kotak.contains(e.target) || e.target.closest('a'))) tutup();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && kotak) { tutup(); tombol().focus(); } });
  ['hashchange', 'resize'].forEach(ev => window.addEventListener(ev, tutup));
  window.addEventListener('scroll', tutup, { passive: true });

  /* ---------- Tombol navbar ---------- */
  window.akunTombol = () => {
    const a = tombol(); if (!a) return;
    const u = user(); tutup();
    a.classList.toggle('berfoto', !!u);
    if (u) { a.innerHTML = foto(u); a.setAttribute('aria-label', 'Buka akun ' + namaDari(u)); a.setAttribute('aria-haspopup', 'dialog'); }
    else { a.textContent = 'Masuk'; a.removeAttribute('aria-label'); a.removeAttribute('aria-haspopup'); }
  };

  /* ---------- Halaman profil ---------- */
  window.profilHtml = () => '<div class="akun-wrap pf-hal" id="profil"></div>';
  window.profilMulai = () => {
    const el = document.getElementById('profil'); if (!el) return;
    const u = user();
    if (!u) { el.innerHTML = '<div class="card akun"><h1>Profilku</h1><p>Masuk dulu untuk melihat profil.</p><a class="btn btn-primary" href="#/daftar">Masuk</a></div>'; return; }
    const p = typeof profilBelajar === 'function' && profilBelajar();
    const h = (store.get(KEY_HIST) || []).slice(-10).reverse();
    el.innerHTML = `<div class="card akun"><div class="pf-kepala">${foto(u)}<div><b>${esc(namaDari(u))}</b><small>${esc(info(u, 'email'))}</small></div></div>
        <div class="pf-blok" id="pfHalStatus"></div></div>
      <div class="card akun"><h3>Progres</h3>${progres()}</div>
      <div class="card akun"><h3>Perlu dilatih lagi</h3>${p && p.topik_lemah.length ? p.topik_lemah.map(t => `<div class="pf-baris"><span>${esc(t.topik)}</span><b>${t.benar}/${t.benar + t.salah + t.kosong} benar</b></div>`).join('') : '<p class="pf-kecil">Belum ada topik yang tercatat lemah.</p>'}</div>
      <div class="card akun"><h3>Riwayat skor</h3>${h.length ? h.map(x => `<div class="pf-baris"><span>${new Date(x.t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, ${esc(x.j)} ${esc(paketLabel(x.paket))}</span><b>${nf(x.total)}</b></div>`).join('') : '<p class="pf-kecil">Belum ada riwayat.</p>'}</div>
      <button class="btn btn-ghost" type="button" id="pfKeluar">Keluar</button>`;
    isiStatus(el.querySelector('#pfHalStatus'), u);
    el.querySelector('#pfKeluar').onclick = () => BSM_FB.auth.signOut().then(() => { location.hash = '#/'; });
  };
  // Status masuk baru diketahui setelah halaman dimuat: gambar ulang
  if (window.BSM_FB && BSM_FB.enabled) BSM_FB.auth.onAuthStateChanged(() => { akunTombol(); if (location.hash === '#/profil') profilMulai(); });
})();
