// Vercel serverless function. Keep GEMINI_API_KEY in the host's environment variables.
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const requestCounts = new Map();

function send(res, status, payload) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.json(payload);
}

const BUILT_IN_ALLOWED_ORIGINS = new Set(['https://eldriktama.github.io']);

function allowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    if (new URL(origin).host === req.headers.host) return true;
  } catch { return false; }
  const configured = String(process.env.APP_ALLOWED_ORIGINS || '')
    .split(',').map(value => value.trim()).filter(Boolean);
  return BUILT_IN_ALLOWED_ORIGINS.has(origin) || configured.includes(origin);
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  if (!allowedOrigin(req)) return false;
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
  return true;
}

function withinRateLimit(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || 'unknown')).split(',')[0].trim();
  const now = Date.now();
  const record = requestCounts.get(ip);
  if (!record || now - record.start >= WINDOW_MS) {
    requestCounts.set(ip, { start: now, count: 1 });
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_WINDOW) return false;
  record.count += 1;
  return true;
}

function extractJson(response) {
  const text = response?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini tidak mengembalikan naskah. Coba lagi.');
  return JSON.parse(text.replace(/^\uFEFF/, '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
}

export default async function handler(req, res) {
  if (!applyCors(req, res)) return send(res, 403, { error: 'Origin tidak diizinkan.' });
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return send(res, 200, { configured: Boolean(process.env.GEMINI_API_KEY), model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' });
  if (req.method !== 'POST') return send(res, 405, { error: 'Gunakan metode POST.' });
  if (!withinRateLimit(req)) return send(res, 429, { error: 'Batas permintaan sementara tercapai. Tunggu satu menit lalu coba lagi.' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return send(res, 503, { error: 'Gemini belum dikonfigurasi. Tambahkan GEMINI_API_KEY di environment variables hosting.' });

  const topic = String(req.body?.topic || '').trim().replace(/\s+/g, ' ').slice(0, 160);
  const duration = Number(req.body?.duration);
  if (!topic) return send(res, 400, { error: 'Topik wajib diisi.' });
  if (![60, 90, 120].includes(duration)) return send(res, 400, { error: 'Durasi harus 60, 90, atau 120 detik.' });

  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const prompt = [
    'Kamu adalah penulis naskah video pendek FAP berbahasa Indonesia.',
    'Audiens muda. Gaya fun, lincah, mudah dipahami, sedikit humor yang tidak merendahkan.',
    'Sudut pandang narator orang ketiga. Jangan menulis seolah-olah penonton didiagnosis.',
    'Buat naskah untuk video vertikal 9:16 berdurasi sekitar ' + duration + ' detik.',
    'Topik: ' + topic,
    'Buat hook singkat yang kuat dan 7 sampai 11 baris adegan. Setiap baris akan menjadi satu adegan.',
    'Masukkan kalimat pembuka FAP pada awal naskah: Halo warga gemes, FAP bercerita di sini, hari ini kita membahas…',
    'Akhiri naskah dengan kalimat khas: UDAH PUASKAN? BESOK KITA BAHAS APALAGI? FOLLOW AKU YA!',
    'Sisipkan transisi naratif yang enak didengar. Hindari pengulangan dan kalimat terlalu panjang.',
    'Untuk psikologi/kesehatan, gunakan bahasa edukatif dan tidak mendiagnosis. Jangan memberi klaim medis absolut.',
    'Jangan mengarang statistik, kutipan, penelitian, nama ahli, tanggal, atau sumber. Jika klaim perlu verifikasi, tulis dengan hati-hati dan beri catatan verifikasi.',
    'Akhiri dengan CTA ringan mengikuti FAP. Jangan menyertakan markdown atau teks di luar JSON.',
    'Kembalikan JSON dengan field: category (string), hookTitle (string, maksimal 75 karakter), script (string, tiap adegan dipisah newline), notice (string).'
  ].join('\n');

  try {
    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2200,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              category: { type: 'STRING' },
              hookTitle: { type: 'STRING' },
              script: { type: 'STRING' },
              notice: { type: 'STRING' }
            },
            required: ['category', 'hookTitle', 'script', 'notice']
          }
        }
      })
    });

    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = payload?.error?.message || 'Gemini API menolak permintaan.';
      const status = upstream.status === 429 ? 429 : upstream.status === 401 || upstream.status === 403 ? 502 : 502;
      return send(res, status, { error: message });
    }

    const result = extractJson(payload);
    const category = String(result.category || 'Edukasi').slice(0, 50);
    const hookTitle = String(result.hookTitle || '').trim().slice(0, 100);
    const script = String(result.script || '').trim().split('\n').map(line => line.trim()).filter(Boolean).slice(0, 14).join('\n');
    if (!hookTitle || !script) return send(res, 502, { error: 'Format naskah dari Gemini tidak lengkap.' });

    return send(res, 200, {
      topic,
      category,
      hookTitle,
      script,
      targetDuration: duration,
      source: 'gemini-api',
      notice: String(result.notice || 'Naskah dibuat dengan Gemini. Periksa klaim faktual dan sumber sebelum publikasi.').slice(0, 400)
    });
  } catch (error) {
    return send(res, 502, { error: error?.message || 'Gagal menghubungi Gemini.' });
  }
}
