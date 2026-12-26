'use strict';
/* Masuk / Daftar: Google, email + kata sandi, dan nomor HP (Firebase Auth). Halaman #/daftar.
   Akun anonim yang sudah ada ditautkan, supaya riwayat latihan tidak hilang. */
(function () {
  const FBA = () => window.BSM_FB && BSM_FB.enabled ? BSM_FB.auth : null;
  const masuk = () => { const a = FBA(), u = a && a.currentUser; return u && !u.isAnonymous ? u : null; };
  let konfirmasi = null, verifier = null, sibuk = false;
  const PESAN = {
    'auth/invalid-credential': 'Email atau kata sandi salah.', 'auth/wrong-password': 'Email atau kata sandi salah.', 'auth/user-not-found': 'Email atau kata sandi salah.',
    'auth/email-already-in-use': 'Email ini sudah terdaftar. Tekan Masuk.', 'auth/invalid-email': 'Format email tidak valid.', 'auth/weak-password': 'Kata sandi minimal 6 karakter.',
    'auth/popup-closed-by-user': 'Jendela Google ditutup sebelum selesai.', 'auth/popup-blocked': 'Jendela Google diblokir peramban. Izinkan pop-up lalu coba lagi.',
    'auth/unauthorized-domain': 'Domain ini belum diizinkan di Firebase Authentication.', 'auth/operation-not-allowed': 'Cara masuk ini belum diaktifkan di Firebase.',
    'auth/billing-not-enabled': 'Login nomor HP belum aktif (perlu paket Blaze).', 'auth/invalid-phone-number': 'Nomor HP tidak valid.',
    'auth/invalid-verification-code': 'Kode salah.', 'auth/code-expired': 'Kode sudah kedaluwarsa. Kirim ulang.', 'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.'
  };
  const galat = e => PESAN[e && e.code] || 'Gagal: ' + ((e && (e.code || e.message)) || 'tidak diketahui');
  const anonim = () => { const u = FBA().currentUser; return u && u.isAnonymous ? u : null; };
  // Jika akun tujuan sudah ada, penautan ditolak: langsung masuk ke akun itu
  const pindah = e => { if (e.code === 'auth/credential-already-in-use' && e.credential) return FBA().signInWithCredential(e.credential); throw e; };

  window.akunHtml = () => `<div class="akun-wrap"><div class="card akun" id="akun"></div></div>`;

  function gambar() {
    const el = $('#akun'); if (!el) return;
    const u = masuk();
    if (!FBA()) { el.innerHTML = '<h1>Masuk</h1><p>Login aktif setelah Firebase tersambung.</p>'; return; }
    if (u) {
      el.innerHTML = `<h1>Halo!</h1><p>Kamu masuk sebagai <b>${esc(u.displayName || u.email || u.phoneNumber || 'pengguna')}</b>.</p>
        <a class="btn btn-primary" href="#/latihan">Mulai latihan</a><button class="btn btn-ghost" type="button" id="akunKeluar">Keluar</button>`;
      return;
    }
    el.innerHTML = `<h1>Masuk atau daftar</h1>
      <button class="btn btn-ghost" type="button" id="akunGoogle"><b class="g">G</b> Lanjut dengan Google</button>
      <p class="atau">atau pakai email</p>
      <form id="akunEmail" novalidate>
        <input type="email" name="email" placeholder="Email" autocomplete="email" aria-label="Email" required>
        <input type="password" name="sandi" placeholder="Kata sandi (min. 6 karakter)" autocomplete="current-password" aria-label="Kata sandi" required>
        <div class="akun-dua"><button class="btn btn-primary" type="submit" value="masuk">Masuk</button><button class="btn btn-ghost" type="submit" value="daftar">Daftar</button></div>
        <button class="akun-link" type="button" id="akunLupa">Lupa kata sandi?</button>
      </form>
      <p class="atau">atau pakai nomor HP</p>
      <form id="akunHp" novalidate><input type="tel" name="hp" placeholder="08xxxxxxxxxx" autocomplete="tel" aria-label="Nomor HP"><button class="btn btn-ghost" type="submit">Kirim kode SMS</button></form>
      <form id="akunKode" hidden novalidate><input name="kode" inputmode="numeric" maxlength="6" placeholder="6 digit kode" autocomplete="one-time-code" aria-label="Kode SMS"><button class="btn btn-primary" type="submit">Verifikasi</button></form>
      <p class="akun-pesan" id="akunPesan" role="alert"></p><div id="akunRc"></div>`;
  }
  const pesan = t => { const p = $('#akunPesan'); if (p) p.textContent = t; };

  async function jalan(fn) {
    if (sibuk) return; sibuk = true; pesan('Sebentar…');
    try { await fn(); } catch (e) { pesan(galat(e)); }
    sibuk = false;
  }
  const beres = () => { konfirmasi = null; gambar(); label(); };
  function label() { const a = $('#tombolAkun'); if (a) a.textContent = masuk() ? 'Akun' : 'Masuk'; }

  window.akunMulai = () => {
    konfirmasi = null;
    if (verifier) { try { verifier.clear(); } catch (e) {} verifier = null; }
    gambar();
    if (FBA()) BSM_FB.ready().then(() => { if (masuk()) gambar(); }, () => {});
    const akar = $('#akun');
    akar.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'akunGoogle') jalan(async () => {
        const p = new firebase.auth.GoogleAuthProvider(), u = anonim();
        // popup harus dipanggil langsung dari klik, tanpa menunggu apa pun dulu
        await (u ? u.linkWithPopup(p).catch(pindah) : FBA().signInWithPopup(p));
        beres();
      });
      if (b.id === 'akunLupa') jalan(async () => {
        const email = $('#akunEmail').email.value.trim(); if (!email) return pesan('Isi email dulu.');
        await FBA().sendPasswordResetEmail(email); pesan('Kalau email itu terdaftar, tautan reset sudah dikirim.');
      });
      if (b.id === 'akunKeluar') jalan(async () => { await FBA().signOut(); beres(); });
    };
    akar.onsubmit = e => {
      e.preventDefault();
      const f = e.target, tombol = e.submitter && e.submitter.value;
      if (f.id === 'akunEmail') jalan(async () => {
        const email = f.email.value.trim(), sandi = f.sandi.value, u = anonim();
        if (!email || !sandi) return pesan('Isi email dan kata sandi.');
        if (tombol === 'daftar') await (u ? u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(email, sandi)) : FBA().createUserWithEmailAndPassword(email, sandi));
        else await FBA().signInWithEmailAndPassword(email, sandi);
        beres();
      });
      if (f.id === 'akunHp') jalan(async () => {
        const hp = f.hp.value.replace(/[\s-]/g, '').replace(/^0/, '+62').replace(/^62/, '+62');
        if (!/^\+\d{9,15}$/.test(hp)) return pesan('Nomor HP tidak valid.');
        FBA().languageCode = 'id';
        if (!verifier) verifier = new firebase.auth.RecaptchaVerifier('akunRc', { size: 'invisible' });
        try { const u = anonim(); konfirmasi = await (u ? u.linkWithPhoneNumber(hp, verifier) : FBA().signInWithPhoneNumber(hp, verifier)); }
        catch (er) { try { verifier.clear(); } catch (x) {} verifier = null; $('#akunRc').innerHTML = ''; throw er; }
        $('#akunKode').hidden = false; pesan('Kode dikirim ke ' + hp + '.');
      });
      if (f.id === 'akunKode') jalan(async () => {
        if (!konfirmasi) return pesan('Kirim kode dulu.');
        await konfirmasi.confirm(f.kode.value.trim()).catch(pindah);
        beres();
      });
    };
  };

  if (FBA()) FBA().onAuthStateChanged(label);
})();
