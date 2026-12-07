const VALID_DURATIONS = new Set([60, 90, 120]);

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

  let response;
  try {
    response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: cleanTopic, duration })
    });
  } catch {
    throw new Error('Backend Gemini tidak tersedia. Memakai template lokal.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Gemini gagal (' + response.status + '). Memakai template lokal.');
  return normalizeAiPackage(payload, cleanTopic, duration);
}
