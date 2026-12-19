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
  "Jawab dalam Bahasa Indonesia, ringkas, ramah, dan langkah demi langkah.",
  "Jika ada soal sebagai konteks, jelaskan cara berpikirnya, bukan hanya kuncinya.",
  "Tulis rumus dalam teks biasa. Jangan mengarang fakta; jika tidak yakin, katakan terus terang.",
  "Tolak permintaan di luar topik belajar dengan sopan."
].join(" ");

const potong = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const hariWIB = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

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
        generationConfig: { maxOutputTokens: 2048 }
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
    const jawaban = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map(x => x.text || "").join("").trim();
    if (!jawaban) return out(502, { error: "Model tidak mengembalikan jawaban." });
    return out(200, { jawaban, model: MODEL });
  } catch (e) {
    return out(500, { error: "Terjadi kesalahan saat memproses permintaan." });
  }
};
