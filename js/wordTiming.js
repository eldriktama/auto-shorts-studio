export function parseWordTimingSrt(source) {
  const blocks = String(source).replace(/\r/g, '').split(/\n\s*\n/);
  const result = [];
  const timePattern = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;
  const seconds = (h, m, s, ms) => Number(h) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;
  for (const block of blocks) {
    const lines = block.split('\n').map(line => line.trim()).filter(Boolean);
    const timeIndex = lines.findIndex(line => timePattern.test(line));
    if (timeIndex < 0) continue;
    const match = lines[timeIndex].match(timePattern);
    if (!match) continue;
    const start = seconds(...match.slice(1, 5));
    const end = seconds(...match.slice(5, 9));
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const text = lines.slice(timeIndex + 1).join(' ').replace(/<[^>]*>/g, '').replace(/\{[^}]*\}/g, '').trim();
    const tokens = text.split(/\s+/).filter(Boolean);
    if (!tokens.length) continue;
    const weightTotal = tokens.reduce((sum, word) => sum + Math.max(1, word.length), 0);
    let cursor = start;
    tokens.forEach((word, index) => {
      const duration = (end - start) * Math.max(1, word.length) / weightTotal;
      result.push({ word, start: cursor, end: index === tokens.length - 1 ? end : cursor + duration });
      cursor += duration;
    });
  }
  return result.sort((a, b) => a.start - b.start);
}
