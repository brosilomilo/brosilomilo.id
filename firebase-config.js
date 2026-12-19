/* Config web app Firebase (project: brosilomiloid).
   Nilai ini BOLEH publik (bukan rahasia); keamanan ada di Firestore Rules.
   Kembalikan ke placeholder jika ingin situs jalan tanpa Firebase (questions.json + localStorage). */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDY4nrXs1lFAgvyCPIHn4FLPpE4XknJei8",
  authDomain: "brosilomiloid.firebaseapp.com",
  projectId: "brosilomiloid",
  storageBucket: "brosilomiloid.firebasestorage.app",
  messagingSenderId: "876417622458",
  appId: "1:876417622458:web:dda226da062e29e7a1bd83",
  measurementId: "G-5H1Q98DQSN"
};
window.FIREBASE_REGION = "asia-southeast2"; // harus sama dengan region di functions/index.js
/* App Check (anti-penyalahgunaan Tanya AI). Isi site key reCAPTCHA v3 dari Console > App Check, lalu
   ubah WAJIB_APP_CHECK = true di functions/index.js dan deploy ulang functions. Kosong = nonaktif. */
window.APPCHECK_SITE_KEY = "";
/* Alamat Tanya AI (Cloudflare Worker), diisi setelah deploy worker. Contoh: "https://brosilomilo-ai.namamu.workers.dev"
   Kosong = pakai Firebase Cloud Function (butuh paket Blaze). */
window.AI_ENDPOINT = "https://brosilomilo-ai.brosilomilo.workers.dev";
