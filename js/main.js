import { buildStoryboard } from './autoDirector.js';
import { createAutoPackage } from './autoPackage.js';
import { generateWithGemini, getGeminiApiBaseUrl, getGeminiApiEndpoint, setGeminiApiBaseUrl } from './aiProvider.js';
import { drawCharacter } from './characterAnimator.js';
import { createOpenBoneCharacter } from './openBoneAdapter.js';
import { parseWordTimingSrt } from './wordTiming.js';

const $ = (id) => document.getElementById(id);
const canvas = $('stageCanvas');
let ctx = canvas.getContext('2d', { alpha: false });
const state = { images: [], imageUrls: [], audioUrl: null, audio: null, audioContext: null, mediaSource: null, previewing: false, rendering: false, raf: 0, recorder: null, chunks: [], lastSpoken: -1, objectUrl: null, openBone: null, openBoneFile: null, openBoneAssets: [], wordTimings: [], transitionEngine: null, transitionEngineLoading: null, transitionFromCanvas: null, transitionToCanvas: null, transitionFromCtx: null, transitionToCtx: null, autoPackage: null };
const W = canvas.width, H = canvas.height;
const setStatus = (message) => { $('statusBadge').textContent = message; };
const lines = () => $('scriptInput').value.split('\n').map(s => s.trim()).filter(Boolean);
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function fitText(text, maxWidth, font) {
  ctx.font = font;
  const words = String(text).split(/\s+/);
  const rows = []; let row = '';
  for (const word of words) {
    const next = row ? row + ' ' + word : word;
    if (ctx.measureText(next).width > maxWidth && row) { rows.push(row); row = word; }
    else row = next;
  }
  if (row) rows.push(row);
  return rows;
}

function roundedRect(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

function drawCover(time = 0) {
  const previousAlpha = ctx.globalAlpha;
  const theme = $('themeStyle').value;
  const palettes = {
    cyber: ['#080b20', '#30206b', '#05c7ff'],
    crimson: ['#18070d', '#6d1028', '#ff375f'],
    emerald: ['#031b18', '#075b45', '#00e6a0'],
    sunset: ['#27102d', '#78345c', '#ff9b54']
  };
  const [a, b, accent] = palettes[theme] || palettes.cyber;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.12; ctx.strokeStyle = accent; ctx.lineWidth = 2;
  for (let i = 0; i < 13; i++) { const x = (i * 83 + time * 8) % W; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 250, H); ctx.stroke(); }
  ctx.globalAlpha = previousAlpha;
  const glow = ctx.createRadialGradient(W * .5, H * .38, 20, W * .5, H * .38, 600);
  glow.addColorStop(0, accent + '33'); glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
}

function drawImage(img, x, y, w, h, scale = 1) {
  const ratio = Math.min(w / img.width, h / img.height) * scale;
  const dw = img.width * ratio, dh = img.height * ratio;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function drawScene(scene, elapsed, total) {
  const motion = prefersReducedMotion ? 0 : Math.min(1, elapsed / Math.max(.1, scene.duration));
  drawCover(elapsed);
  const isHook = scene.type === 'hook';
  const accent = $('themeStyle').value === 'crimson' ? '#ff526f' : $('themeStyle').value === 'emerald' ? '#2fffc0' : $('themeStyle').value === 'sunset' ? '#ffb16b' : '#56d9ff';
  const img = state.images.length ? state.images[(scene.charIndex || 0) % state.images.length] : null;
  if (state.openBone) {
    drawImage(state.openBone.canvas, 95, 145, W - 190, 790, 1);
  } else if (img) {
    const zoom = 1 + (isHook ? .08 : .035) * Math.sin(motion * Math.PI);
    drawImage(img, 55, 155, W - 110, 760, zoom);
  } else {
    drawCharacter(ctx, 170, 300, 380, 570, scene.startTime + elapsed, isHook ? 'surprised' : 'happy');
  }
  ctx.textAlign = 'center';
  roundedRect(70, 78, W - 140, 70, 24, 'rgba(0,0,0,.48)');
  ctx.fillStyle = accent; ctx.font = 'bold 30px system-ui'; ctx.fillText('AUTO SHORTS STUDIO', W / 2, 123);
  const badgeW = Math.min(W - 100, Math.max(220, ctx.measureText(scene.callout || '').width + 64));
  roundedRect((W - badgeW) / 2, 900, badgeW, 58, 18, accent);
  ctx.fillStyle = '#07111b'; ctx.font = 'bold 25px system-ui'; ctx.fillText(scene.callout || 'FAKTA', W / 2, 938);
  const font = isHook ? '900 58px system-ui' : '800 42px system-ui';
  const rows = fitText(scene.text, W - 100, font);
  const lineHeight = isHook ? 68 : 54;
  const boxH = rows.length * lineHeight + 54;
  roundedRect(42, 980 - boxH / 2, W - 84, boxH, 26, 'rgba(2,5,15,.86)');
  ctx.fillStyle = '#fff'; ctx.font = font;
  rows.forEach((row, i) => {
    ctx.shadowColor = accent; ctx.shadowBlur = 12;
    ctx.fillText(row, W / 2, 980 - (rows.length - 1) * lineHeight / 2 + i * lineHeight);
  });
  ctx.shadowBlur = 0;
  drawKaraoke(scene, elapsed, scene.startTime + elapsed);
  ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = '22px system-ui';
  ctx.fillText('FAKTA • CERITA • PENGETAHUAN', W / 2, 1195);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(55, 1230, W - 110, 8);
  ctx.fillStyle = accent; ctx.fillRect(55, 1230, (W - 110) * Math.max(0, Math.min(1, total ? (scene.startTime + elapsed) / total : 0)), 8);
}


function drawAlignedKaraoke(globalTime) {
  const timings = state.wordTimings;
  if (!timings.length) return;
  let activeIndex = timings.findIndex(item => globalTime <= item.end);
  if (activeIndex < 0) activeIndex = timings.length - 1;
  const first = Math.max(0, activeIndex - 2);
  const last = Math.min(timings.length, activeIndex + 3);
  const words = timings.slice(first, last);
  const font = 'bold 30px system-ui', gap = 12;
  ctx.font = font;
  const measured = words.map((item, offset) => ({
    word: item.word, active: first + offset === activeIndex, width: ctx.measureText(item.word).width
  }));
  const totalWidth = measured.reduce((sum, item) => sum + item.width, 0) + gap * (measured.length - 1);
  const boxH = 70, top = 1085;
  roundedRect(34, top, W - 68, boxH, 18, 'rgba(3,7,18,.9)');
  let x = (W - totalWidth) / 2;
  measured.forEach(item => {
    ctx.textAlign = 'left'; ctx.font = font;
    ctx.fillStyle = item.active ? '#ffe45c' : 'rgba(255,255,255,.78)';
    if (item.active) { ctx.shadowColor = '#ffbd2e'; ctx.shadowBlur = 15; }
    ctx.fillText(item.word, x, top + 44);
    ctx.shadowBlur = 0;
    x += item.width + gap;
  });
}

function drawKaraoke(scene, elapsed, globalTime = scene.startTime + elapsed) {
  if (state.wordTimings.length) return drawAlignedKaraoke(globalTime);
  const words = String(scene.text || '').trim().split(/\\s+/).filter(Boolean);
  if (!words.length) return;
  const totalWeight = words.reduce((sum, word) => sum + Math.max(1, word.length), 0);
  let elapsedWeight = Math.max(0, Math.min(1, elapsed / Math.max(.05, scene.duration))) * totalWeight;
  let active = 0;
  for (let i = 0; i < words.length; i++) {
    const weight = Math.max(1, words[i].length);
    if (elapsedWeight >= weight) { elapsedWeight -= weight; active = i + 1; }
    else break;
  }
  const maxWidth = W - 92, font = 'bold 30px system-ui', gap = 12;
  ctx.font = font;
  const rows = []; let row = [], width = 0;
  words.forEach((word, index) => {
    const wordWidth = ctx.measureText(word).width;
    if (row.length && width + gap + wordWidth > maxWidth) { rows.push(row); row = []; width = 0; }
    row.push({ word, index, width: wordWidth }); width += (row.length > 1 ? gap : 0) + wordWidth;
  });
  if (row.length) rows.push(row);
  const lineH = 43, boxH = rows.length * lineH + 24, top = 1120 - boxH / 2;
  roundedRect(34, top, W - 68, boxH, 18, 'rgba(3,7,18,.88)');
  rows.forEach((items, ri) => {
    const rowWidth = items.reduce((sum, item) => sum + item.width, 0) + gap * (items.length - 1);
    let x = (W - rowWidth) / 2;
    items.forEach(item => {
      const isActive = item.index === Math.min(active, words.length - 1);
      ctx.textAlign = 'left'; ctx.font = font;
      ctx.fillStyle = isActive ? '#ffe45c' : 'rgba(255,255,255,.68)';
      if (isActive) { ctx.shadowColor = '#ffbd2e'; ctx.shadowBlur = 15; }
      ctx.fillText(item.word, x, top + 37 + ri * lineH);
      ctx.shadowBlur = 0; x += item.width + gap;
    });
  });
}

async function ensureBrainCutTransitions() {
  if (state.transitionEngine) return true;
  if (state.transitionEngineLoading) return state.transitionEngineLoading;
  state.transitionEngineLoading = (async () => {
    const engine = await createBrainCutTransitionEngine(W, H);
    const fromCanvas = document.createElement('canvas');
    const toCanvas = document.createElement('canvas');
    fromCanvas.width = toCanvas.width = W;
    fromCanvas.height = toCanvas.height = H;
    state.transitionFromCanvas = fromCanvas;
    state.transitionToCanvas = toCanvas;
    state.transitionFromCtx = fromCanvas.getContext('2d', { alpha: false });
    state.transitionToCtx = toCanvas.getContext('2d', { alpha: false });
    state.transitionEngine = engine;
    $('transitionStatus').textContent = 'Paket transisi GPU siap • ' + engine.catalog.length + ' shader MIT';
    return true;
  })().catch(error => {
    console.warn('brainCUT transition pack unavailable:', error);
    $('transitionStatus').textContent = 'Transisi GPU tidak tersedia; memakai transisi klasik. ' + (error?.message || '');
    return false;
  }).finally(() => { state.transitionEngineLoading = null; });
  return state.transitionEngineLoading;
}

function drawBrainCutTransition(previous, scene, elapsed, progress, total) {
  const stageContext = ctx;
  try {
    ctx = state.transitionFromCtx;
    ctx.clearRect(0, 0, W, H);
    drawScene(previous, Math.max(0, previous.duration - Math.min(.48, previous.duration * .22) + elapsed), total);
    ctx = state.transitionToCtx;
    ctx.clearRect(0, 0, W, H);
    drawScene(scene, elapsed, total);
    ctx = stageContext;
    const selected = $('transitionStyle').value;
    const transitionName = selected === 'braincut-auto' ? 'auto' : selected;
    const ok = state.transitionEngine.render(state.transitionFromCanvas, state.transitionToCanvas, progress, transitionName, scene.index);
    if (ok) {
      stageContext.drawImage(state.transitionEngine.canvas, 0, 0, W, H);
      return true;
    }
  } catch (error) {
    console.warn('Could not render GPU transition:', error);
  } finally {
    ctx = stageContext;
  }
  return false;
}

function drawStoryboardFrame(board, time) {
  const index = board.scenes.findIndex(s => time >= s.startTime && time < s.endTime);
  if (index < 0) return;
  const scene = board.scenes[index], elapsed = time - scene.startTime;
  const transitionDuration = Math.min(.48, scene.duration * .22);
  if (index > 0 && elapsed < transitionDuration) {
    const progress = Math.max(0, elapsed / transitionDuration);
    const previous = board.scenes[index - 1];
    if (state.transitionEngine && $('transitionStyle').value !== 'classic' && drawBrainCutTransition(previous, scene, elapsed, progress, board.totalDuration)) return;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.filter = 'blur(' + (progress * 5).toFixed(1) + 'px)';
    drawScene(previous, Math.max(0, previous.duration - transitionDuration + elapsed), board.totalDuration);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = progress;
    ctx.translate(W / 2, H / 2);
    const scale = 1.045 - progress * .045;
    ctx.scale(scale, scale); ctx.translate(-W / 2, -H / 2);
    ctx.filter = 'blur(' + ((1 - progress) * 5).toFixed(1) + 'px)';
    drawScene(scene, elapsed, board.totalDuration);
    ctx.restore();
  } else {
    ctx.filter = 'none';
    drawScene(scene, elapsed, board.totalDuration);
  }
}

function makeTimeline(duration = null) {
  const targetDuration = duration || Number($('targetDuration')?.value) || 90;
  return buildStoryboard($('hookTitle').value, $('scriptInput').value, targetDuration);
}

async function createFromTopic() {
  try {
    const topic = $('topicInput').value;
    const duration = $('targetDuration').value;
    let pack;
    let generationMode;
    try {
      pack = await generateWithGemini(topic, { duration });
      generationMode = 'Gemini aktif';
    } catch (aiError) {
      const reason = aiError?.message || 'Gemini belum dapat memproses permintaan.';
      console.error('Gemini generation failed:', aiError);
      $('autoPackageStatus').textContent = 'GEMINI GAGAL — ' + reason + ' Naskah lokal tidak digunakan. Coba lagi beberapa saat.';
      setStatus('Koneksi/generasi Gemini gagal');
      return;
    }
    stopPreview();
    if (state.audio) { state.audio.pause(); state.audio.removeAttribute('src'); state.audio.load(); }
    state.mediaSource?.disconnect();
    state.audio = null;
    state.mediaSource = null;
    if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
    state.audioUrl = null;
    state.wordTimings = [];
    $('voInput').value = '';
    $('voLabel').textContent = '🎵 Pilih File Audio Voiceover';
    $('wordTimingInput').value = '';
    $('wordTimingLabel').textContent = '⏱️ Import subtitle WordAlign (word-level .srt)';
    $('wordTimingStatus').textContent = 'Belum ada audio untuk disinkronkan. Upload VO dan import SRT jika ingin subtitle presisi.';
    $('voiceMode').value = 'auto_tts';
    $('voUploadBox').classList.add('hidden');
    $('hookTitle').value = pack.hookTitle;
    $('scriptInput').value = pack.script;
    $('targetDuration').value = String(pack.targetDuration);
    state.autoPackage = pack;
    $('themeStyle').value = pack.category === 'Teknologi' ? 'emerald' : pack.category === 'Keuangan' ? 'sunset' : 'cyber';
    $('downloadArea').classList.add('hidden');
    if (state.objectUrl) { URL.revokeObjectURL(state.objectUrl); state.objectUrl = null; }
    $('autoPackageStatus').textContent = generationMode + '. ' + pack.notice + ' Kategori: ' + pack.category + '. Preview akan dimulai otomatis.';
    setStatus('Naskah dan storyboard siap');
    await startPreview();
  } catch (error) {
    $('autoPackageStatus').textContent = error?.message || 'Gagal membuat paket video.';
    setStatus('Topik belum diproses');
  }
}

function speakScene(scene) {
  if (!('speechSynthesis' in window) || $('voiceMode').value !== 'auto_tts' || state.audio) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(scene.text);
  utterance.lang = 'id-ID'; utterance.rate = 1.08; utterance.pitch = 1.03;
  const voices = speechSynthesis.getVoices();
  utterance.voice = voices.find(v => /^id(-|_)/i.test(v.lang)) || null;
  speechSynthesis.speak(utterance);
}

function stopPreview() {
  state.previewing = false; cancelAnimationFrame(state.raf);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (state.audio) { state.audio.pause(); state.audio.currentTime = 0; }
  state.openBone?.pause();
}

async function startPreview() {
  if (state.rendering) return;
  stopPreview();
  if ($('transitionStyle').value !== 'classic') {
    setStatus('Memuat paket transisi GPU…');
    await ensureBrainCutTransitions();
  }
  state.previewing = true; state.lastSpoken = -1;
  const duration = state.audio?.duration && Number.isFinite(state.audio.duration) ? state.audio.duration : null;
  const board = makeTimeline(duration);
  const start = performance.now();
  if (state.audio) { state.audio.currentTime = 0; state.audio.play().catch(() => setStatus('Ketuk layar untuk audio')); }
  state.openBone?.play();
  setStatus('Preview berjalan');
  const tick = (now) => {
    if (!state.previewing) return;
    const t = (now - start) / 1000;
    const scene = board.scenes.find(s => t >= s.startTime && t < s.endTime);
    if (!scene) { if (t >= board.totalDuration) { stopPreview(); setStatus('Preview selesai'); return; } }
    else {
      drawStoryboardFrame(board, t);
      if (scene.index !== state.lastSpoken) { state.lastSpoken = scene.index; if (!state.audio) speakScene(scene); }
    }
    state.raf = requestAnimationFrame(tick);
  };
  state.raf = requestAnimationFrame(tick);
}

function audioContext() {
  if (!state.audioContext) state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  return state.audioContext;
}

async function renderVideo() {
  if (state.rendering || state.previewing) stopPreview();
  if (!canvas.captureStream || !window.MediaRecorder) {
    setStatus('Browser tidak mendukung ekspor video'); alert('Browser ini belum mendukung Canvas captureStream / MediaRecorder. Coba Chrome versi terbaru.'); return;
  }
  if (!$('scriptInput').value.trim()) { alert('Isi naskah terlebih dahulu.'); return; }
  const voiceMode = $('voiceMode').value;
  if (voiceMode === 'upload_vo' && !state.audio) { alert('Pilih file voice-over terlebih dahulu, atau ubah Sumber Suara ke Otomatis.'); return; }
  if (voiceMode === 'auto_tts' && !state.audio) {
    const proceed = confirm('Catatan: suara AI bawaan browser hanya bisa diputar saat preview dan tidak dapat direkam secara konsisten ke file video. Video ekspor akan berisi musik/SFX, tanpa narasi. Lanjutkan?');
    if (!proceed) return;
  }
  state.rendering = true; $('btnRender').disabled = true; $('btnPreview').disabled = true;
  $('downloadArea').classList.add('hidden'); setStatus('Menyiapkan render…');
  let audioCtx, destination, bgmGain, oscillator, mediaStream, recorder;
  try {
    if ($('transitionStyle').value !== 'classic') {
      setStatus('Menyiapkan transisi GPU…');
      await ensureBrainCutTransitions();
    }
    const audioDuration = state.audio ? state.audio.duration : null;
    const board = makeTimeline(audioDuration);
    const duration = board.totalDuration;
    audioCtx = audioContext(); await audioCtx.resume();
    destination = audioCtx.createMediaStreamDestination();
    bgmGain = audioCtx.createGain(); bgmGain.gain.value = $('bgmToggle').value === 'on' ? 0.035 : 0;
    bgmGain.connect(destination);
    if ($('bgmToggle').value !== 'off') {
      oscillator = audioCtx.createOscillator(); oscillator.type = 'sine'; oscillator.frequency.value = 82;
      const lfo = audioCtx.createOscillator(); const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 2.1; lfoGain.gain.value = 16; lfo.connect(lfoGain); lfoGain.connect(oscillator.frequency);
      oscillator.connect(bgmGain); oscillator.start(); lfo.start();
      setTimeout(() => { try { oscillator.stop(); lfo.stop(); } catch {} }, (duration + 1) * 1000);
    }
    if (state.audio) {
      if (!state.mediaSource) state.mediaSource = audioCtx.createMediaElementSource(state.audio);
      // Disconnect the previous render destination before routing this render.
      state.mediaSource.disconnect();
      state.mediaSource.connect(destination);
      state.mediaSource.connect(audioCtx.destination);
    }
    const canvasStream = canvas.captureStream(30);
    mediaStream = new MediaStream([...canvasStream.getVideoTracks(), ...destination.stream.getAudioTracks()]);
    const mime = ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    recorder = new MediaRecorder(mediaStream, mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : undefined);
    state.chunks = [];
    recorder.ondataavailable = e => { if (e.data?.size) state.chunks.push(e.data); };
    const finished = new Promise((resolve, reject) => { recorder.onstop = resolve; recorder.onerror = e => reject(e.error || new Error('Gagal merekam')); });
    recorder.start(500);
    state.openBone?.play();
    state.audio?.pause(); if (state.audio) { state.audio.currentTime = 0; await state.audio.play(); }
    const start = performance.now();
    let previousSceneIndex = -1;
    const playScenePop = () => {
      if ($('bgmToggle').value === 'off') return;
      const pop = audioCtx.createOscillator();
      const envelope = audioCtx.createGain();
      pop.type = 'triangle';
      pop.frequency.setValueAtTime(620, audioCtx.currentTime);
      pop.frequency.exponentialRampToValueAtTime(170, audioCtx.currentTime + 0.11);
      envelope.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      envelope.gain.exponentialRampToValueAtTime(0.055, audioCtx.currentTime + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.13);
      pop.connect(envelope); envelope.connect(destination);
      pop.start(); pop.stop(audioCtx.currentTime + 0.14);
    };
    await new Promise((resolve) => {
      const frame = (now) => {
        const t = (now - start) / 1000;
        const scene = board.scenes.find(s => t >= s.startTime && t < s.endTime);
        if (scene) {
          drawStoryboardFrame(board, t);
          if (scene.index !== previousSceneIndex) { previousSceneIndex = scene.index; playScenePop(); }
        }
        setStatus('Merender ' + Math.min(100, Math.floor(t / duration * 100)) + '%');
        if (t >= duration) resolve(); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    recorder.stop(); await finished;
    const blob = new Blob(state.chunks, { type: recorder.mimeType || 'video/webm' });
    if (!blob.size) throw new Error('File hasil render kosong.');
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = URL.createObjectURL(blob);
    $('downloadLink').href = state.objectUrl;
    $('downloadLink').download = 'auto-shorts-' + new Date().toISOString().slice(0,10) + '.webm';
    $('downloadArea').classList.remove('hidden');
    setStatus('Render selesai • ' + (blob.size / 1024 / 1024).toFixed(1) + ' MB');
  } catch (error) {
    console.error(error); setStatus('Render gagal');
    alert('Render gagal: ' + (error?.message || 'Kesalahan tidak diketahui') + '. Coba kurangi durasi atau ukuran file audio/gambar.');
    try { if (recorder?.state === 'recording') recorder.stop(); } catch {}
  } finally {
    state.audio?.pause();
    state.openBone?.pause();
    mediaStream?.getTracks().forEach(t => t.stop());
    destination?.stream.getTracks().forEach(t => t.stop());
    try { oscillator?.stop(); } catch {}
    state.rendering = false; $('btnRender').disabled = false; $('btnPreview').disabled = false;
  }
}

function loadCharacters(files) {
  state.imageUrls.forEach(URL.revokeObjectURL); state.imageUrls = []; state.images = [];
  const selected = [...files].filter(f => f.type.startsWith('image/')).slice(0, 5);
  $('charPreview').replaceChildren();
  selected.forEach(file => {
    const url = URL.createObjectURL(file); state.imageUrls.push(url);
    const img = new Image(); img.onload = () => state.images.push(img); img.src = url;
    const thumb = document.createElement('img'); thumb.src = url; thumb.alt = 'Pratinjau karakter'; $('charPreview').append(thumb);
  });
  $('charLabel').textContent = selected.length ? selected.length + ' gambar karakter dipilih' : '📁 Pilih Gambar Karakter';
  if (files.length > 5) alert('Maksimal 5 gambar. Lima gambar pertama digunakan.');
}

async function loadOpenBone(file) {
  state.openBoneFile = file;
  if (state.openBone) { state.openBone.dispose(); state.openBone = null; }
  $('openBoneStatus').textContent = 'Memuat runtime dan rig OpenBone…';
  $('openBoneLabel').textContent = file.name;
  try {
    state.openBone = await createOpenBoneCharacter(file, state.openBoneAssets);
    $('openBoneStatus').textContent = 'Rig OpenBone aktif • ' + state.openBone.animationName;
    setStatus('Karakter OpenBone siap');
    drawScene({ type: 'hook', text: 'RIG OPENBONE AKTIF', callout: 'KARAKTER SIAP', duration: 3, startTime: 0 }, 0, 1);
  } catch (error) {
    console.error(error);
    $('openBoneStatus').textContent = 'Gagal memuat rig: ' + (error?.message || 'kesalahan tidak diketahui');
    alert('OpenBone gagal dimuat: ' + (error?.message || 'Kesalahan tidak diketahui'));
  }
}

function loadVoice(file) {
  state.wordTimings = [];
  $('wordTimingLabel').textContent = '⏱️ Import subtitle WordAlign (word-level .srt)';
  $('wordTimingStatus').textContent = 'Audio voice-over berubah. Import ulang SRT WordAlign yang dibuat dari audio ini.';
  if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
  state.audioUrl = URL.createObjectURL(file);
  if (state.audio) { state.audio.pause(); state.audio.removeAttribute('src'); }
  state.audio = new Audio(state.audioUrl); state.audio.preload = 'auto';
  state.audio.onloadedmetadata = () => { $('voLabel').textContent = file.name + ' • ' + state.audio.duration.toFixed(1) + ' detik'; setStatus('Voice-over siap'); };
  state.audio.onerror = () => { setStatus('Audio tidak dapat dibaca'); alert('File audio tidak dapat dibaca browser. Coba MP3 atau WAV.'); };
}

$('charInput').addEventListener('change', e => loadCharacters(e.target.files));
$('openBoneInput').addEventListener('change', e => { const f = e.target.files?.[0]; if (f) loadOpenBone(f); });
$('openBoneAssetsInput').addEventListener('change', e => { state.openBoneAssets = [...(e.target.files || [])]; $('openBoneAssetsLabel').textContent = state.openBoneAssets.length ? state.openBoneAssets.length + ' aset gambar dipilih' : '🖼️ Pilih gambar aset rig (jika diperlukan)'; if (state.openBoneFile) loadOpenBone(state.openBoneFile); });
$('voInput').addEventListener('change', e => { const f = e.target.files?.[0]; if (f) loadVoice(f); });
$('wordTimingInput').addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const timings = parseWordTimingSrt(await file.text());
    if (!timings.length) throw new Error('Tidak menemukan cue bertimestamp. Pilih file WordAlign *_word_level.srt.');
    state.wordTimings = timings;
    $('wordTimingLabel').textContent = file.name;
    $('wordTimingStatus').textContent = timings.length + ' kata bertimestamp berhasil dimuat. Pastikan SRT berasal dari voice-over yang sama dengan audio video.';
    setStatus('Timing subtitle WordAlign siap');
  } catch (error) {
    state.wordTimings = [];
    $('wordTimingStatus').textContent = error.message || 'File subtitle tidak valid.';
    alert('Gagal membaca subtitle: ' + (error.message || 'Format tidak valid'));
  }
});
$('voiceMode').addEventListener('change', e => $('voUploadBox').classList.toggle('hidden', e.target.value !== 'upload_vo'));
$('btnPreview').addEventListener('click', startPreview);
$('btnAutoCreate').addEventListener('click', createFromTopic);
$('btnRefreshGeminiStatus')?.addEventListener('click', refreshGeminiStatus);
$('copyGeminiEnv')?.addEventListener('click', async () => {
  const button = $('copyGeminiEnv');
  try { await navigator.clipboard.writeText('GEMINI_API_KEY'); button.textContent = 'Tersalin ✓'; }
  catch { button.textContent = 'Salin manual: GEMINI_API_KEY'; }
});
const geminiApiUrlInput = $('geminiApiBaseUrl');
if (geminiApiUrlInput) geminiApiUrlInput.value = getGeminiApiBaseUrl();
$('btnSaveGeminiApiUrl')?.addEventListener('click', () => {
  try {
    setGeminiApiBaseUrl(geminiApiUrlInput?.value || '');
    if (geminiApiUrlInput) geminiApiUrlInput.value = getGeminiApiBaseUrl();
    refreshGeminiStatus();
  } catch (error) {
    const status = $('geminiConnectionStatus');
    if (status) { status.textContent = error.message; status.classList.add('is-missing'); }
  }
});
async function refreshGeminiStatus() {
  const status = $('geminiConnectionStatus');
  if (!status) return;
  status.textContent = 'Memeriksa backend…';
  status.classList.remove('is-ready', 'is-missing');
  try {
    if (location.hostname.endsWith('.github.io') && !getGeminiApiBaseUrl()) {
      throw new Error('Isi domain backend Vercel di atas agar GitHub Pages dapat terhubung.');
    }
    const response = await fetch(getGeminiApiEndpoint(), {
      headers: { Accept: 'application/json' }, cache: 'no-store', mode: 'cors'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Backend merespons HTTP ' + response.status);
    status.textContent = data.configured
      ? 'Backend terhubung • API Key terdeteksi • ' + data.model
      : 'Backend aktif, tetapi GEMINI_API_KEY belum terdeteksi';
    status.classList.toggle('is-ready', Boolean(data.configured));
    status.classList.toggle('is-missing', !data.configured);
  } catch (error) {
    status.textContent = error?.message || 'Backend belum terhubung';
    status.classList.add('is-missing');
  }
}
refreshGeminiStatus();
$('btnRender').addEventListener('click', renderVideo);
$('btnSampleTech').addEventListener('click', () => { $('hookTitle').value = 'WOI! TEKNOLOGI MAKIN GILA!'; $('scriptInput').value = 'AI sekarang bisa membantu membuat gambar, suara, bahkan video dari perintah teks.\nInternet menghubungkan miliaran perangkat dalam hitungan detik.\nJangan asal klik tautan, karena penipuan digital makin canggih.\nTeknologi itu alat; cara kita memakainya yang menentukan.\nFollow untuk fakta teknologi lainnya!'; });
$('btnSamplePsych').addEventListener('click', () => { $('hookTitle').value = 'OTAK KAMU PUNYA RAHASIA!'; $('scriptInput').value = 'Otak bisa tetap aktif memilah dan menyimpan informasi saat kamu tidur.\nStres berkepanjangan dapat mengganggu fokus dan kualitas tidur.\nMenunda tugas kadang muncul karena kita takut hasilnya tidak sempurna.\nMemecah tugas besar menjadi langkah kecil membuatnya terasa lebih mudah.\nFollow untuk bahasan psikologi berikutnya!'; });
$('btnSampleFinance').addEventListener('click', () => { $('hookTitle').value = 'UANG KOK CEPAT HABIS?'; $('scriptInput').value = 'Pengeluaran kecil yang berulang bisa menggerus anggaran bulanan.\nCatat pengeluaran agar kamu tahu ke mana uang pergi.\nSisihkan tabungan di awal, bukan menunggu uang tersisa.\nBandingkan kebutuhan dan keinginan sebelum checkout.\nFollow untuk tips finansial lainnya!'; });

drawScene({ type: 'hook', text: 'VIDEO KAMU DIMULAI DI SINI', callout: 'UPLOAD KARAKTER', icon: '⚡', duration: 3, startTime: 0 }, 0, 1);
setStatus('Siap membuat video');
window.addEventListener('beforeunload', () => {
  stopPreview(); state.openBone?.dispose(); state.transitionEngine?.dispose(); state.imageUrls.forEach(URL.revokeObjectURL);
  if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
});
