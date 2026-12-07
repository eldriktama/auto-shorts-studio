const OPENBONE_VERSION = '0.4.18';
const CDN = 'https://esm.sh';

function basename(value) {
  return String(value || '').split('/').pop().toLowerCase();
}

export async function createOpenBoneCharacter(documentFile, assetFiles = []) {
  if (!documentFile) throw new Error('Pilih file .obone atau .obonb terlebih dahulu.');

  const [{ Player }, { parseDocument, textureAssets }] = await Promise.all([
    import(CDN + '/@openbone/player@' + OPENBONE_VERSION + '?bundle'),
    import(CDN + '/@openbone/core@' + OPENBONE_VERSION + '?bundle')
  ]);

  const doc = parseDocument(new Uint8Array(await documentFile.arrayBuffer()));
  const assetUrls = new Map();
  const objectUrls = [];

  for (const file of assetFiles) {
    if (!file.type.startsWith('image/')) continue;
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    assetUrls.set(basename(file.name), url);
  }

  const missing = textureAssets(doc)
    .filter(asset => !/^(data:|https?:|blob:|\/)/i.test(asset.src) && !assetUrls.has(basename(asset.src)))
    .map(asset => asset.src);

  if (missing.length) {
    objectUrls.forEach(URL.revokeObjectURL);
    throw new Error('Aset gambar belum dipilih: ' + missing.join(', ') + '. Upload semua gambar yang dipakai rig, atau gunakan file .obonb dengan aset tertanam.');
  }

  const renderCanvas = document.createElement('canvas');
  renderCanvas.width = 720;
  renderCanvas.height = 1280;
  renderCanvas.setAttribute('aria-hidden', 'true');
  renderCanvas.style.cssText = 'position:fixed;left:-10000px;top:0;width:720px;height:1280px;pointer-events:none;';
  document.body.append(renderCanvas);

  const stateMachine = doc.stateMachines && doc.stateMachines[0] && doc.stateMachines[0].name;
  const animation = doc.animations && doc.animations[0] && doc.animations[0].name;
  const options = {
    canvas: renderCanvas,
    src: doc,
    renderer: 'canvas',
    fit: 'contain',
    background: null,
    audio: false,
    scripts: 'none',
    autoplay: false,
    resolveImageUrl: src => {
      if (/^(data:|https?:|blob:|\/)/i.test(src)) return src;
      return assetUrls.get(basename(src)) || src;
    }
  };
  if (stateMachine) options.stateMachine = stateMachine;
  else if (animation) options.animation = animation;

  let player;
  try {
    player = new Player(options);
    await player.ready;
    return {
      canvas: renderCanvas,
      player,
      document: doc,
      animationName: animation || stateMachine || 'default',
      play() { player.play(); },
      pause() { player.pause(); },
      dispose() {
        player.dispose();
        renderCanvas.remove();
        objectUrls.forEach(URL.revokeObjectURL);
      }
    };
  } catch (error) {
    if (player) player.dispose();
    renderCanvas.remove();
    objectUrls.forEach(URL.revokeObjectURL);
    throw error;
  }
}
