// Otak Sutradara Otomatis: Memecah naskah menjadi adegan, memilih ikon, callout komik, & gerakan kamera
const KEYWORD_ICONS = [
  { keys: ['otak', 'pikiran', 'psikologi', 'memori', 'fokus', 'mental'], icon: '🧠', badge: 'FAKTA OTAK!' },
  { keys: ['stres', 'cemas', 'takut', 'panik', 'lelah', 'malas'], icon: '⚡', badge: 'AWAS STRES!' },
  { keys: ['tidur', 'mimpi', 'malam', 'istirahat'], icon: '💤', badge: 'UNIK KAN?' },
  { keys: ['jantung', 'darah', 'tubuh', 'energi', 'sehat'], icon: '❤️', badge: 'PENTING BRO!' },
  { keys: ['uang', 'kaya', 'gaji', 'investasi', 'hemat', 'bisnis', 'cuan'], icon: '💸', badge: 'RAHASIA CUAN!' },
  { keys: ['ai', 'teknologi', 'hp', 'internet', 'robot', 'data'], icon: '🤖', badge: 'TECH FACT!' },
  { keys: ['musik', 'suara', 'bahagia', 'hormon', 'dopamin'], icon: '🔥', badge: 'MANTAP!' },
  { keys: ['follow', 'besok', 'komen', 'subscribe', 'tahu sekarang'], icon: '👉', badge: 'FOLLOW YUK!' }
];

const CAMERA_MOVES = ['punch_in', 'shake_zoom', 'pan_left', 'pan_right', 'zoom_out'];

export function buildStoryboard(hookTitle, rawScript, totalDurationSec = null) {
  const lines = rawScript
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);

  const scenes = [];

  // Scene 0: Hook Agresif (0 - 2.6 detik)
  const hookDuration = 2.6;
  scenes.push({
    index: 0,
    type: 'hook',
    text: hookTitle || 'WOI! FAKTA UNIK!',
    callout: 'SIAP-SIAP!',
    icon: '💥',
    camera: 'shake_zoom',
    charIndex: 0,
    duration: hookDuration
  });

  // Hitung durasi tiap baris berdasarkan jumlah kata
  const bodyLines = lines.length > 0 ? lines : ['Fakta pertama yang jarang diketahui banyak orang!'];
  const wordCounts = bodyLines.map(line => Math.max(3, line.split(/\s+/).length));
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  // Jika ada totalDurationSec dari audio VO yang diupload, sesuaikan proporsinya
  const availableBodyDuration = totalDurationSec
    ? Math.max(bodyLines.length * 1.8, totalDurationSec - hookDuration)
    : null;

  bodyLines.forEach((line, idx) => {
    const lower = line.toLowerCase();
    let matchedIcon = '✨';
    let matchedBadge = idx === bodyLines.length - 1 ? 'GIMANA?' : `FAKTA #${idx + 1}`;

    for (const rule of KEYWORD_ICONS) {
      if (rule.keys.some(k => lower.includes(k))) {
        matchedIcon = rule.icon;
        if (idx === bodyLines.length - 1 && rule.keys.includes('follow')) {
          matchedBadge = rule.badge;
        } else if (idx < bodyLines.length - 1) {
          matchedBadge = `FAKTA #${idx + 1} • ${rule.badge}`;
        }
        break;
      }
    }

    const dur = availableBodyDuration
      ? (wordCounts[idx] / totalWords) * availableBodyDuration
      : Math.max(2.4, wordCounts[idx] * 0.34);

    scenes.push({
      index: idx + 1,
      type: 'body',
      text: line,
      callout: matchedBadge,
      icon: matchedIcon,
      camera: CAMERA_MOVES[(idx + 1) % CAMERA_MOVES.length],
      charIndex: idx + 1,
      duration: dur
    });
  });

  // Hitung startTime & endTime kumulatif
  let cursor = 0;
  for (const s of scenes) {
    s.startTime = cursor;
    s.endTime = cursor + s.duration;
    cursor = s.endTime;
  }

  return {
    scenes,
    totalDuration: cursor
  };
}
