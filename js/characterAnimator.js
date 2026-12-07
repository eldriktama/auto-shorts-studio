// Procedural 2D character rig: vector shapes, articulated limbs, blink and mouth animation.
export function drawCharacter(ctx, x, y, width, height, time = 0, mood = 'happy') {
  const s = Math.min(width / 360, height / 520);
  const cx = x + width / 2;
  const bob = Math.sin(time * 5.2) * 7 * s;
  const wave = Math.sin(time * 7.5);
  const blink = Math.pow(Math.max(0, Math.sin(time * 2.1 + 1.2)), 28);
  const skin = '#f2bd91', outline = '#25213b', shirt = '#ffd43b', pants = '#34456b';
  ctx.save(); ctx.translate(cx, y + bob); ctx.scale(s, s);
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 492, 112, 17, 0, 0, Math.PI * 2); ctx.fill();
  // Legs with jointed knees
  const limb = (ax, ay, bx, by, width, color) => {
    ctx.strokeStyle = outline; ctx.lineWidth = width + 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  };
  limb(-43, 340, -58 + wave * 5, 430, 28, pants);
  limb(43, 340, 58 - wave * 5, 430, 28, pants);
  // Shoes
  ctx.fillStyle = outline; ctx.beginPath(); ctx.ellipse(-67 + wave * 5, 441, 37, 17, -.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(67 - wave * 5, 441, 37, 17, .12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-88 + wave * 5, 438, 31, 5); ctx.fillRect(55 - wave * 5, 438, 31, 5);
  // Arms, one expressive waving arm
  ctx.save(); ctx.translate(-82, 230); ctx.rotate(-.22 + wave * .1);
  limb(0, 0, -30, 83, 25, shirt); ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-31, 92, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(82, 230); ctx.rotate(-.8 + wave * .22);
  limb(0, 0, 30, 77, 25, shirt); ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(31, 87, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  // Torso and neck
  ctx.fillStyle = skin; ctx.fillRect(-20, 165, 40, 45);
  ctx.fillStyle = outline; ctx.beginPath(); ctx.roundRect(-91, 198, 182, 164, 42); ctx.fill();
  ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(-84, 202, 168, 151, 36); ctx.fill();
  ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(-22, 205); ctx.lineTo(0, 238); ctx.lineTo(22, 205); ctx.fill();
  // Head
  ctx.fillStyle = outline; ctx.beginPath(); ctx.ellipse(0, 112, 105, 112, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, 119, 96, 101, 0, 0, Math.PI * 2); ctx.fill();
  // Hair silhouette + fringe
  ctx.fillStyle = '#30243c'; ctx.beginPath(); ctx.arc(0, 65, 100, Math.PI, Math.PI * 2); ctx.lineTo(92, 92);
  ctx.quadraticCurveTo(60, 55, 35, 91); ctx.quadraticCurveTo(7, 48, -18, 88); ctx.quadraticCurveTo(-49, 53, -91, 104); ctx.closePath(); ctx.fill();
  // Ears
  ctx.fillStyle = skin; ctx.strokeStyle = outline; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(-94, 127, 16, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(94, 127, 16, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Eyes and eyebrows
  for (const ex of [-37, 37]) {
    ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ex - 13, 94); ctx.quadraticCurveTo(ex, 85 - (mood === 'surprised' ? 8 : 0), ex + 12, 94); ctx.stroke();
    if (blink > .75) { ctx.beginPath(); ctx.moveTo(ex - 11, 119); ctx.lineTo(ex + 11, 119); ctx.stroke(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, 119, 13, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#28213b'; ctx.beginPath(); ctx.arc(ex + 2, 122, 7, 0, Math.PI * 2); ctx.fill(); }
  }
  // Nose, cheeks and animated mouth
  ctx.strokeStyle = '#bd806c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 143, 8, .2, 2.7); ctx.stroke();
  ctx.fillStyle = 'rgba(239,105,112,.3)'; ctx.beginPath(); ctx.ellipse(-62, 151, 15, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(62, 151, 15, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = outline; ctx.beginPath();
  if (mood === 'surprised') ctx.ellipse(0, 171, 11, 15 + Math.abs(Math.sin(time * 8)) * 5, 0, 0, Math.PI * 2);
  else ctx.ellipse(0, 166, 24, 8 + Math.abs(Math.sin(time * 8)) * 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shirt emblem
  ctx.fillStyle = '#30243c'; ctx.font = 'bold 25px system-ui'; ctx.textAlign = 'center'; ctx.fillText('F', 0, 294);
  ctx.restore();
}
