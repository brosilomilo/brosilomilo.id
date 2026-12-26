'use strict';
/* =====================================================================
   brosilomilo.id — fb.js
   Penyambung Firebase (SDK compat via CDN). Dipakai app.js dan admin.js.
   Jika FIREBASE_CONFIG masih placeholder, BSM_FB.enabled = false dan
   semua kode lain jatuh kembali ke mode lokal.
   ===================================================================== */
(function () {
  const cfg = window.FIREBASE_CONFIG || {};
  const FB = { enabled: false };
  window.BSM_FB = FB;
  if (!window.firebase || !cfg.apiKey || /^YOUR_|^GANTI/.test(cfg.apiKey) || /^GANTI/.test(cfg.projectId || '')) return;

  try { firebase.initializeApp(cfg); } catch (e) { console.error('Firebase gagal diinisialisasi:', e); return; }
  // App Check (opsional): isi window.APPCHECK_SITE_KEY di firebase-config.js (reCAPTCHA v3 / Enterprise)
  if (window.APPCHECK_SITE_KEY && firebase.appCheck) {
    try {
      if (window.APPCHECK_DEBUG_TOKEN) self.FIREBASE_APPCHECK_DEBUG_TOKEN = window.APPCHECK_DEBUG_TOKEN;
      firebase.appCheck().activate(window.APPCHECK_SITE_KEY, true);
    } catch (e) { console.warn('App Check gagal diaktifkan:', e); }
  }
  const auth = firebase.auth();
  const db = firebase.firestore();
  const fns = firebase.app().functions(window.FIREBASE_REGION || 'asia-southeast2');
  Object.assign(FB, { enabled: true, auth, db });

  /* ---------- Auth anonim (untuk Tanya AI, promo, riwayat) ---------- */
  let authP = null;
  FB.ready = function () {
    if (auth.currentUser) return Promise.resolve(auth.currentUser); // selalu akun yang sedang aktif
    if (authP) return authP;
    authP = new Promise((ok, no) => {
      let tried = false;
      const off = auth.onAuthStateChanged(u => {
        if (u) { off(); authP = null; ok(u); }
        else if (!tried) {
          tried = true;
          auth.signInAnonymously().catch(e => { off(); authP = null; no(new Error('Gagal masuk anonim. Aktifkan Anonymous di Firebase Authentication.')); });
        }
      });
    });
    return authP;
  };

  /* ---------- Bank soal (hanya status live) ---------- */
  FB.soalLive = () => db.collection('soal').where('status', '==', 'live').get().then(s => s.docs.map(d => d.data()));

  /* ---------- Cloud Functions ---------- */
  const call = (nama, data) => FB.ready().then(() => fns.httpsCallable(nama)(data)).then(r => r.data);
  FB.cekPromo = kode => call('cekPromo', { kode });
  // Tanya AI dan suara: jika AI_ENDPOINT diisi (Vercel Function) pakai itu; kalau kosong pakai Cloud Function.
  const viaServer = (nama, data) => {
    if (!window.AI_ENDPOINT) return call(nama, data);
    return FB.ready().then(u => u.getIdToken()).then(tok => fetch(window.AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
      body: JSON.stringify(data)
    })).then(async r => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Gagal menghubungi server AI.');
      return d;
    });
  };
  // ekstra: { profil, riwayat } untuk obrolan Milo (catatan belajar + percakapan sebelumnya)
  FB.tanyaAI = (pertanyaan, konteks, ekstra) => viaServer('tanyaAI', Object.assign({}, ekstra, { pertanyaan, konteks }));
  // Ilustrator: server menggambar satu kotak papan sebagai goresan tangan (konteks: x, y, w, h, tema)
  FB.gambarAI = (apa, konteks) => viaServer('tanyaAI', { mode: 'gambar', pertanyaan: apa, konteks });
  // Suara ekspresif dari server (Gemini TTS). Gagal = pemanggil memakai suara bawaan peramban.
  FB.tts = (teks, emosi) => viaServer('ttsAI', { mode: 'tts', teks, emosi });

  /* ---------- Status Premium (premium/{uid}: { paket, sampai }) ---------- */
  FB.premium = () => FB.ready().then(u => db.collection('premium').doc(u.uid).get()).then(d => d.exists ? d.data() : null);

  /* ---------- Profil (profil/{uid}) dan hapus akun ---------- */
  const pdoc = u => db.collection('profil').doc(u.uid);
  FB.profilGet = () => FB.ready().then(u => pdoc(u).get()).then(d => d.exists ? d.data() : null);
  FB.profilSet = data => FB.ready().then(u => pdoc(u).set(data));
  FB.hapusAkun = async () => {
    const u = await FB.ready();
    // Firebase hanya mengizinkan hapus akun tak lama setelah masuk; cek dulu supaya data tidak terhapus setengah jalan
    if (Date.now() - Date.parse(u.metadata.lastSignInTime) > 5 * 60 * 1000) throw new Error('Demi keamanan, keluar lalu masuk lagi, kemudian hapus akun.');
    for (;;) {
      const s = await db.collection('users').doc(u.uid).collection('riwayat').limit(100).get();
      if (s.empty) break;
      const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit();
    }
    await pdoc(u).delete().catch(e => { if (e.code !== 'permission-denied') throw e; });
    await u.delete();
  };

  /* ---------- Riwayat skor ---------- */
  const rcol = u => db.collection('users').doc(u.uid).collection('riwayat');
  FB.riwayatAdd = item => FB.ready().then(u => rcol(u).add(Object.assign({}, item, { skor: Number(item.total) || 0 })));
  FB.riwayatList = () => FB.ready().then(u => rcol(u).orderBy('t', 'desc').limit(20).get()).then(s => s.docs.map(d => d.data()));
  FB.riwayatClear = () => FB.ready().then(u => rcol(u).limit(100).get().then(s => { const b = db.batch(); s.docs.forEach(d => b.delete(d.ref)); return b.commit(); }));

  /* ---------- Login admin (Email/Password; hak admin ditentukan Firestore Rules via UID) ---------- */
  // Tes hak admin: koleksi promos hanya bisa dibaca admin. Ditolak server = bukan admin.
  const cekAdmin = () => db.collection('promos').limit(1).get().then(() => true, e => { if (e && e.code === 'permission-denied') return false; throw e; });
  FB.adminLogin = async (email, pw) => {
    let cred;
    try { cred = await auth.signInWithEmailAndPassword(email, pw); }
    catch (e) {
      const m = { 'auth/invalid-credential': 'Email atau kata sandi salah.', 'auth/invalid-email': 'Format email tidak valid.', 'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.', 'auth/operation-not-allowed': 'Aktifkan Email/Password di Firebase Authentication.' };
      throw new Error(m[e.code] || 'Gagal masuk: ' + (e.code || e.message));
    }
    let ok;
    try { ok = await cekAdmin(); }
    catch (e) { await auth.signOut(); throw new Error('Gagal memeriksa hak admin: ' + (e.code || e.message)); }
    if (!ok) { await auth.signOut(); throw new Error('Akun ini bukan admin. Pastikan UID akun ada di firestore.rules lalu deploy rules.'); }
    return cred.user;
  };
  FB.adminLogout = () => auth.signOut();
  FB.onAdmin = cb => auth.onAuthStateChanged(async u => {
    if (!u || u.isAnonymous) return;
    try { if (await cekAdmin()) cb(u); } catch (e) {}
  });
})();
