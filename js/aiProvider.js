const VALID_DURATIONS = new Set([60, 90, 120]);
const API_URL_STORAGE_KEY = 'autoShortsGeminiApiBaseUrl';

export function normalizeGeminiApiBaseUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  let parsed;
  try { parsed = new URL(raw); } catch { throw new Error('Masukkan URL Vercel yang valid, contoh https://nama-proyek.vercel.app'); }
  if (!['https:', 'http:'].includes(parsed.protocol) || (parsed.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(parsed.hostname))) {
    throw new Error('URL backend harus menggunakan HTTPS.');
  }
  if (parsed.pathname !== '/' || parsed.search || parsed.hash || parsed.username || parsed.password) {
    throw new Error('Masukkan domain utama Vercel saja, tanpa path atau parameter.');
  }
  return parsed.origin;
}

export function getGeminiApiBaseUrl() {
  try { return normalizeGeminiApiBaseUrl(localStorage.getItem(API_URL_STORAGE_KEY) || ''); }
  catch { return ''; }
}

export function setGeminiApiBaseUrl(value) {
  const normalized = normalizeGeminiApiBaseUrl(value);
  try {
    if (normalized) localStorage.setItem(API_URL_STORAGE_KEY, normalized);
    else localStorage.removeItem(API_URL_STORAGE_KEY);
  } catch { throw new Error('Browser tidak mengizinkan penyimpanan pengaturan.'); }
  return normalized;
}

export function getGeminiApiEndpoint() {
  return (getGeminiApiBaseUrl() || '') + '/api/generate';
}

function requireBackendConfiguration() {
  if (location.hostname.endsWith('.github.io') && !getGeminiApiBaseUrl()) {
    throw new Error('Aplikasi sedang dibuka dari GitHub Pages. Isi alamat domain deployment Vercel pada panel Koneksi Gemini terlebih dahulu.');
  }
}

export function normalizeAiPackage(data, topic, duration = 90) {
  if (!data || typeof data !== 'object') throw new Error('Respons AI tidak valid.');
  const hookTitle = String(data.hookTitle || '').trim().slice(0, 100);
  const script = String(data.script || '').split('\n').map(line => line.trim()).filter(Boolean).slice(0, 14).join('\n');
  if (!hookTitle || !script) throw new Error('Gemini belum menghasilkan hook dan naskah yang lengkap.');
  return {
    topic: String(data.topic || topic).trim(),
    category: String(data.category || 'Edukasi').slice(0, 50),
    hookTitle,
    script,
    targetDuration: VALID_DURATIONS.has(Number(duration)) ? Number(duration) : 90,
    source: 'gemini-api',
    notice: String(data.notice || 'Naskah dibuat dengan Gemini. Periksa klaim faktual dan sumber sebelum publikasi.')
  };
}

export async function generateWithGemini(topic, options = {}) {
  const cleanTopic = String(topic || '').trim().replace(/\s+/g, ' ').slice(0, 160);
  const duration = Number(options.duration);
  if (!cleanTopic) throw new Error('Masukkan topik video terlebih dahulu.');
  if (!VALID_DURATIONS.has(duration)) throw new Error('Pilih durasi 60, 90, atau 120 detik.');
  requireBackendConfiguration();

  let response;
  try {
    response = await fetch(getGeminiApiEndpoint(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: cleanTopic, duration })
    });
  } catch {
    throw new Error('Tidak dapat menjangkau backend Vercel. Periksa koneksi internet dan alamat backend.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.error || 'Permintaan Gemini gagal.';
    if (response.status === 429) throw new Error('Gemini sedang sibuk atau kuota sementara tercapai. Tunggu sebentar lalu coba lagi. Detail: ' + detail);
    if (response.status >= 500) throw new Error('Layanan Gemini sedang bermasalah. Coba lagi beberapa saat. Detail: ' + detail);
    throw new Error(detail + ' (HTTP ' + response.status + ')');
  }
  return normalizeAiPackage(payload, cleanTopic, duration);
}
