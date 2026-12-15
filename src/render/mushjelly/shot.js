// The Mushroom Jelly's shot in flight (the dungeon's 'spit' vfx: render/dreamfx.js dreamShot): a baby mushroom of
// golden light, sneezed or tossed, bobbing along cap first with its spores drifting off behind it. `p` 0..1 along its
// flight, `d` the way it flies. Returns true if it drew.
const TAU = Math.PI * 2;
export function babyMushroom(ctx, x, y, r, rot, al = 1) {
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(r, r);
  ctx.lineJoin = ctx.lineCap = 'round';
  const stem = () => {
    ctx.beginPath();
    ctx.moveTo(-0.3, 0);
    ctx.bezierCurveTo(-0.28, 0.5, -0.46, 0.8, -0.3, 0.96);
    ctx.quadraticCurveTo(0, 1.12, 0.3, 0.96);
    ctx.bezierCurveTo(0.46, 0.8, 0.28, 0.5, 0.3, 0);
    ctx.closePath();
  };
  const cap = () => {
    ctx.beginPath();
    ctx.moveTo(-1, 0.1);
    ctx.bezierCurveTo(-1, -0.74, -0.5, -1, 0, -1);
    ctx.bezierCurveTo(0.5, -1, 1, -0.74, 1, 0.1);
    ctx.quadraticCurveTo(0.9, 0.3, 0.6, 0.28);
    ctx.quadraticCurveTo(0, 0.4, -0.6, 0.28);
    ctx.quadraticCurveTo(-0.9, 0.3, -1, 0.1);
    ctx.closePath();
  };
  ctx.strokeStyle = '#b9763a';
  ctx.lineWidth = 0.44;
  stem();
  ctx.stroke();
  cap();
  ctx.stroke();
  stem();
  ctx.fillStyle = '#fff6dc';
  ctx.fill();
  cap();
  const g = ctx.createLinearGradient(0, -1, 0, 0.35);
  g.addColorStop(0, '#ffc94f');
  g.addColorStop(0.65, '#ffe08a');
  g.addColorStop(1, '#fff8dc');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = '#fffbea';
  for (const [a, b, q] of [[-0.45, -0.42, 0.2], [0.12, -0.66, 0.18], [0.52, -0.24, 0.16]]) {
    ctx.beginPath();
    ctx.ellipse(a, b, q * 1.15, q, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
export function spore(ctx, x, y, r, al) {
  if (al <= 0 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
  g.addColorStop(0, 'rgba(255,207,90,0.6)');
  g.addColorStop(1, 'rgba(255,207,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = '#ffe08a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - r * 0.15, y - r * 0.2, r * 0.6, 0, TAU);
  ctx.fillStyle = '#fffbe0';
  ctx.fill();
  ctx.restore();
}
export function babyShroomShot(ctx, shot, x, y, p, d) {
  if (shot !== 'babyshroom') return false;
  for (let i = 6; i >= 1; i--) spore(ctx, x - d * (2 + i * 3.4), y + Math.sin(p * 11 - i * 1.1) * 1.8 + i * 0.35, 1.25 - i * 0.13, 0.95 * (1 - i / 7.5) * Math.min(1, p * 8));
  const g = ctx.createRadialGradient(x, y, 0, x, y, 11);
  g.addColorStop(0, 'rgba(255,226,130,0.6)');
  g.addColorStop(1, 'rgba(255,226,130,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 11, y - 11, 22, 22);
  // (small as it leaves, so it never hides the face it came out of)
  babyMushroom(ctx, x, y, 4.2 * Math.min(1, 0.3 + p * 5), d * (0.9 + Math.sin(p * 13) * 0.3));
  return true;
}
