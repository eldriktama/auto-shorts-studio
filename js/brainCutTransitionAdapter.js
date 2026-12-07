const PACKAGE_VERSION = '1.71.0';
const CDN = 'https://esm.sh';
const AUTO_NAMES = ['fade', 'wipeLeft', 'wipeRight', 'wipeUp', 'wipeDown', 'Directional', 'crosswarp', 'cube', 'Dreamy', 'circleopen', 'windowblinds', 'chessboard', 'hexagonalize', 'wind'];

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL gagal membuat shader.');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader tidak dapat dikompilasi.';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function colorArray(value, size) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)) return null;
  const values = value.slice(1).match(/.{2}/g).map(part => parseInt(part, 16) / 255);
  if (values.length === 3 && size === 4) values.push(1);
  return values.slice(0, size);
}

function setParam(gl, program, name, type, value) {
  const location = gl.getUniformLocation(program, name);
  if (location === null || value === undefined) return;
  if (type === 'float') gl.uniform1f(location, Number(value));
  else if (type === 'int' || type === 'bool') gl.uniform1i(location, type === 'bool' ? (value ? 1 : 0) : Number(value));
  else if (type === 'vec2' || type === 'ivec2') {
    const v = colorArray(value, 2) || value;
    if (type === 'ivec2') gl.uniform2iv(location, v); else gl.uniform2fv(location, v);
  } else if (type === 'vec3' || type === 'ivec3') {
    const v = colorArray(value, 3) || value;
    if (type === 'ivec3') gl.uniform3iv(location, v); else gl.uniform3fv(location, v);
  } else if (type === 'vec4' || type === 'ivec4') {
    const v = colorArray(value, 4) || value;
    if (type === 'ivec4') gl.uniform4iv(location, v); else gl.uniform4fv(location, v);
  }
}

export async function createBrainCutTransitionEngine(width = 720, height = 1280) {
  const imported = await import(CDN + '/gl-transitions@' + PACKAGE_VERSION + '?bundle');
  const catalog = imported.default || imported.GLTransitions || imported.transitions;
  if (!Array.isArray(catalog) || !catalog.length) throw new Error('Katalog gl-transitions tidak tersedia.');
  const permitted = catalog.filter(item => {
    const license = String(item.license || 'MIT').toUpperCase();
    return (license === 'MIT' || license === 'MIT LICENSE') && !Object.values(item.paramsTypes || {}).includes('sampler2D');
  });
  if (!permitted.length) throw new Error('Tidak ada shader MIT yang kompatibel di katalog transisi.');

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL tidak tersedia di browser ini.');

  const vertexSource = 'attribute vec2 aPosition; varying vec2 vUv; void main(){ vUv=(aPosition+1.0)*0.5; gl_Position=vec4(aPosition,0.0,1.0); }';
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const programs = new Map();
  const textures = [gl.createTexture(), gl.createTexture()];
  if (!textures[0] || !textures[1]) throw new Error('WebGL gagal membuat texture.');
  textures.forEach((texture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

  function getTransition(name, sceneIndex) {
    let selectedName = name;
    if (!selectedName || selectedName === 'auto') selectedName = AUTO_NAMES[(Math.max(0, sceneIndex) + 1) % AUTO_NAMES.length];
    return permitted.find(item => item.name.toLowerCase() === String(selectedName).toLowerCase())
      || permitted.find(item => item.name.toLowerCase() === 'fade')
      || permitted[0];
  }

  function getProgram(item) {
    if (programs.has(item.name)) return programs.get(item.name);
    const fragmentSource =
      'precision highp float; varying vec2 vUv; uniform sampler2D uFromTexture; uniform sampler2D uToTexture; uniform float progress; uniform float ratio; ' +
      'vec4 getFromColor(vec2 uv){ return texture2D(uFromTexture,uv); } vec4 getToColor(vec2 uv){ return texture2D(uToTexture,uv); } ' +
      item.glsl +
      ' void main(){ gl_FragColor=transition(vUv); }';
    const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!program) throw new Error('WebGL gagal membuat program transisi.');
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program) || 'Program transisi tidak dapat di-link.';
      gl.deleteProgram(program);
      throw new Error(item.name + ': ' + message);
    }
    const position = gl.getAttribLocation(program, 'aPosition');
    const record = { program, position, item };
    programs.set(item.name, record);
    return record;
  }

  function render(fromCanvas, toCanvas, progress, name = 'auto', sceneIndex = 0) {
    try {
      const item = getTransition(name, sceneIndex);
      const record = getProgram(item);
      gl.viewport(0, 0, width, height);
      gl.useProgram(record.program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(record.position);
      gl.vertexAttribPointer(record.position, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[0]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fromCanvas);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[1]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, toCanvas);
      gl.uniform1i(gl.getUniformLocation(record.program, 'uFromTexture'), 0);
      gl.uniform1i(gl.getUniformLocation(record.program, 'uToTexture'), 1);
      gl.uniform1f(gl.getUniformLocation(record.program, 'progress'), Math.max(0, Math.min(1, progress)));
      gl.uniform1f(gl.getUniformLocation(record.program, 'ratio'), width / height);
      const params = item.defaultParams || {};
      const types = item.paramsTypes || {};
      for (const [key, value] of Object.entries(params)) setParam(gl, record.program, key, types[key], value);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    } catch (error) {
      console.warn('brainCUT transition fallback:', error);
      return false;
    }
  }

  return {
    canvas,
    catalog: permitted.map(item => item.name),
    render,
    dispose() {
      for (const record of programs.values()) gl.deleteProgram(record.program);
      textures.forEach(texture => gl.deleteTexture(texture));
      if (buffer) gl.deleteBuffer(buffer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
}
