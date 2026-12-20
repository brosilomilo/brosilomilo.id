// Vercel Function: Tanya AI (Gemini) untuk brosilomilo.id
// API key Gemini disimpan di Environment Variables Vercel (GEMINI_API_KEY), bukan di kode ini.
const PROJECT_ID = "brosilomiloid";
// Model bisa diganti tanpa ubah kode: isi variabel GEMINI_MODEL di Vercel. gemini-2.5-flash sudah deprecated.
const MODEL_DEFAULT = "gemini-3.5-flash-lite";
const LIMIT_DEFAULT = 20;
const MAX_PERTANYAAN = 1000, MAX_KONTEKS = 3000;
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const ORIGIN_DEFAULT = [
  "https://brosilomilo.id",
  "https://www.brosilomilo.id",
  "https://brosilomilo.github.io",
  "https://brosilomiloid.vercel.app",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
];

const SYSTEM = [
  "Kamu adalah tutor di brosilomilo.id untuk persiapan TKA, SNBT, dan CPNS.",
  "Jawab dalam Bahasa Indonesia, ramah, singkat, dan langkah demi langkah. Jelaskan cara berpikirnya, bukan hanya kuncinya.",
  "Jangan mengarang fakta; jika tidak yakin, katakan terus terang. Tolak permintaan di luar topik belajar dengan sopan.",
  "Balas HANYA dengan JSON valid (tanpa teks lain) berbentuk: {\"langkah\":[{\"tipe\":\"...\",\"teks\":\"...\"}]}.",
  "Nilai tipe: langkah (penjelasan 1-2 kalimat), rumus (rumus atau konsep inti), coretan (hitungan ala coretan tangan, satu baris per perhitungan dipisah \\n, singkat), kesimpulan (jawaban akhir), gambar (sketsa).",
  "Maksimal 7 langkah dan selalu akhiri dengan satu kesimpulan.",
  "Semua teks harus polos: JANGAN memakai tanda **, *, #, backtick, tabel, atau LaTeX. Tulis rumus biasa, misalnya 2 × 3, x², 3/4, √9.",
  "Pakai tipe gambar hanya jika sketsa benar-benar membantu (geometri, garis bilangan, diagram sederhana).",
  "Untuk gambar, tambahkan field bentuk berisi daftar bentuk pada kanvas 300 lebar × 180 tinggi (x 0-300, y 0-180, titik 0,0 di kiri atas), maksimal 30 bentuk.",
  "Bentuk yang boleh: {\"t\":\"garis\",\"x1\":0,\"y1\":0,\"x2\":0,\"y2\":0}, {\"t\":\"panah\",\"x1\":0,\"y1\":0,\"x2\":0,\"y2\":0}, {\"t\":\"persegi\",\"x\":0,\"y\":0,\"w\":0,\"h\":0}, {\"t\":\"lingkaran\",\"cx\":0,\"cy\":0,\"r\":0}, {\"t\":\"segitiga\",\"x1\":0,\"y1\":0,\"x2\":0,\"y2\":0,\"x3\":0,\"y3\":0}, {\"t\":\"titik\",\"x\":0,\"y\":0}, {\"t\":\"teks\",\"x\":0,\"y\":0,\"s\":\"label pendek\"}.",
  "Contoh gambar: {\"tipe\":\"gambar\",\"teks\":\"Garis bilangan\",\"bentuk\":[{\"t\":\"panah\",\"x1\":20,\"y1\":90,\"x2\":280,\"y2\":90},{\"t\":\"teks\",\"x\":20,\"y\":115,\"s\":\"0\"}]}."
].join(" ");

const potong = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const hariWIB = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

/* ---------- Pembersih jawaban AI: teks polos + bentuk gambar yang aman ---------- */
const TIPE_OK = ["langkah", "rumus", "coretan", "kesimpulan", "gambar"];
const stripMd = s => String(s == null ? "" : s)
  .replace(/```[a-z]*\n?/gi, "").replace(/\*\*|__|`/g, "")
  .replace(/\*(\S[^*\n]*?)\*/g, "$1")
  .replace(/^\s{0,3}#{1,6}\s*/gm, "").replace(/^\s*[*•]\s+/gm, "- ");
const NUM = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v * 10) / 10)) : 0; };
function bersihBentuk(arr) {
  const out = [];
  for (const b of (Array.isArray(arr) ? arr : []).slice(0, 30)) {
    if (!b || typeof b !== "object") continue;
    const X = k => NUM(b[k], 0, 300), Y = k => NUM(b[k], 0, 180);
    switch (b.t) {
      case "garis": case "panah": out.push({ t: b.t, x1: X("x1"), y1: Y("y1"), x2: X("x2"), y2: Y("y2") }); break;
      case "persegi": out.push({ t: "persegi", x: X("x"), y: Y("y"), w: NUM(b.w, 1, 300), h: NUM(b.h, 1, 180) }); break;
      case "lingkaran": out.push({ t: "lingkaran", cx: X("cx"), cy: Y("cy"), r: NUM(b.r, 1, 150) }); break;
      case "segitiga": out.push({ t: "segitiga", x1: X("x1"), y1: Y("y1"), x2: X("x2"), y2: Y("y2"), x3: X("x3"), y3: Y("y3") }); break;
      case "titik": out.push({ t: "titik", x: X("x"), y: Y("y") }); break;
      case "teks": { const t = stripMd(b.s).trim().slice(0, 24); if (t) out.push({ t: "teks", x: X("x"), y: Y("y"), s: t }); break; }
    }
  }
  return out;
}
function bersihLangkah(arr) {
  const out = [];
  for (const st of (Array.isArray(arr) ? arr : []).slice(0, 10)) {
    if (!st || typeof st !== "object") continue;
    const tipe = TIPE_OK.includes(st.tipe) ? st.tipe : "langkah";
    const teks = stripMd(st.teks).trim().slice(0, 700);
    if (tipe === "gambar") {
      const bentuk = bersihBentuk(st.bentuk);
      if (bentuk.length) out.push({ tipe, teks, bentuk }); else if (teks) out.push({ tipe: "langkah", teks });
    } else if (teks) out.push({ tipe, teks });
  }
  return out;
}
function urai(teksMentah) {
  let t = String(teksMentah || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  try {
    const j = JSON.parse(t);
    const l = bersihLangkah(Array.isArray(j) ? j : j && j.langkah);
    if (l.length) return l;
  } catch (e) {}
  const polos = stripMd(teksMentah).trim();
  return polos ? [{ tipe: "langkah", teks: polos.slice(0, 1500) }] : [];
}

/* ---------- Verifikasi ID token Firebase (login anonim tetap valid) ---------- */
let jwksCache = null, jwksExp = 0;
async function getJwks() {
  if (jwksCache && Date.now() < jwksExp) return jwksCache;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error("jwks");
  jwksCache = (await r.json()).keys; jwksExp = Date.now() + 3600e3;
  return jwksCache;
}
const b64u = s => Uint8Array.from(Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64"));
const jsonPart = s => JSON.parse(Buffer.from(b64u(s)).toString("utf8"));

async function verifyToken(token) {
  const p = token.split(".");
  if (p.length !== 3) throw new Error("format");
  const header = jsonPart(p[0]), payload = jsonPart(p[1]);
  if (header.alg !== "RS256") throw new Error("alg");
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== PROJECT_ID || payload.iss !== "https://securetoken.google.com/" + PROJECT_ID) throw new Error("aud");
  if (!payload.sub || payload.exp <= now || payload.iat > now + 300) throw new Error("exp");
  const jwk = (await getJwks()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("kid");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(p[2]), new TextEncoder().encode(p[0] + "." + p[1]));
  if (!ok) throw new Error("sig");
  return payload.sub;
}

/* ---------- Kuota harian (opsional, butuh Upstash Redis dari Vercel Marketplace) ---------- */
async function pakaiKuota(uid, limit) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const tok = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !tok) return true; // belum dipasang = tanpa batas harian
  const k = encodeURIComponent(uid + "_" + hariWIB());
  const h = { Authorization: "Bearer " + tok };
  try {
    const n = Number((await (await fetch(`${url}/incr/${k}`, { headers: h })).json()).result) || 0;
    if (n === 1) await fetch(`${url}/expire/${k}/259200`, { headers: h });
    return n <= limit;
  } catch (e) { return true; }
}

module.exports = async (req, res) => {
  const origin = req.headers.origin || "";
  const allowed = (process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : ORIGIN_DEFAULT)
    .map(s => s.trim()).filter(Boolean);
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  const sameOrigin = origin === "https://" + host;
  const okOrigin = !origin || sameOrigin || allowed.includes(origin);

  if (origin && okOrigin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Max-Age", "86400");
  res.setHeader("Vary", "Origin");
  const out = (status, obj) => res.status(status).json(obj);

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return out(405, { error: "Metode tidak didukung." });
  if (!okOrigin) return out(403, { error: "Asal permintaan tidak diizinkan." });
  if (!process.env.GEMINI_API_KEY) return out(500, { error: "Server AI belum dikonfigurasi." });

  // 1) Harus login (anonim boleh)
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  let uid;
  try { uid = await verifyToken(m ? m[1] : ""); }
  catch (e) { return out(401, { error: "Masuk dulu (boleh anonim) untuk memakai Tanya AI." }); }

  // 2) Isi permintaan
  let data = req.body;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch (e) { data = {}; } }
  data = data || {};
  const pertanyaan = potong(data.pertanyaan, MAX_PERTANYAAN);
  if (!pertanyaan) return out(400, { error: "Pertanyaan tidak boleh kosong." });

  // 3) Kuota harian
  const limit = Number(process.env.LIMIT_HARIAN) || LIMIT_DEFAULT;
  if (!(await pakaiKuota(uid, limit))) return out(429, { error: `Batas ${limit} pertanyaan per hari sudah tercapai. Coba lagi besok.` });

  // 4) Konteks soal
  let konteks = "";
  const q = data.konteks;
  if (q && typeof q === "object") {
    const opsi = q.opsi && typeof q.opsi === "object" ? Object.entries(q.opsi).map(([k, v]) => `${k}. ${potong(v, 300)}`).join("\n") : "";
    konteks = potong(`Soal: ${potong(q.soal, 1500)}\nOpsi:\n${opsi}\nKunci: ${potong(q.kunci, 5)}\nPembahasan: ${potong(q.pembahasan, 800)}`, MAX_KONTEKS);
  }
  const prompt = konteks ? `Konteks soal:\n${konteks}\n\nPertanyaan siswa: ${pertanyaan}` : pertanyaan;

  // 5) Panggil Gemini
  const MODEL = (process.env.GEMINI_MODEL || MODEL_DEFAULT).trim();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 4096, responseMimeType: "application/json" }
      })
    });
    if (r.status === 429) return out(429, { error: "Jatah AI gratis sedang penuh. Coba lagi beberapa saat." });
    if (!r.ok) {
      let msg = "";
      try { const e = await r.json(); msg = (e.error && (e.error.message || e.error.status)) || ""; } catch (x) {}
      console.error("Gemini menolak", r.status, MODEL, msg);
      return out(502, { error: `Permintaan ditolak oleh layanan AI (kode ${r.status}, model ${MODEL}): ${String(msg).slice(0, 160)}` });
    }
    const j = await r.json();
    const mentah = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(x => x.text || "").join("").trim();
    const langkah = urai(mentah);
    if (!langkah.length) return out(502, { error: "Model tidak mengembalikan jawaban." });
    const jawaban = langkah.map(l => l.teks).filter(Boolean).join("\n\n");
    return out(200, { jawaban, langkah, model: MODEL });
  } catch (e) {
    return out(500, { error: "Terjadi kesalahan saat memproses permintaan." });
  }
};
