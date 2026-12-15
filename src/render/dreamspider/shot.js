// The Dreamcatcher Spider's tiny dreamcatcher (2026-12-15): twirled on its foot, and thrown (the dungeon's 'spit' vfx,
// render/dreamfx.js dreamShot): a little willow hoop with a web over a night sky, spinning as it flies, two soft
// feathers and a few sleepy stars trailing behind. `p` 0..1 along its flight, `d` the way it flies.
const TAU = Math.PI * 2;
const INK = '#4b4a80';
export function dreamStar(ctx, x, y, r, rot, al, col = '#fff0b0') {
  if (al <= 0.01 || r <= 0.05) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const q = (i / 5) * TAU - Math.PI / 2;
    const q2 = q + TAU / 10;
    if (i) ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r);
    else ctx.moveTo(Math.cos(q) * r, Math.sin(q) * r);
    ctx.lineTo(Math.cos(q2) * r * 0.55, Math.sin(q2) * r * 0.55);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#8a7cc0';
  ctx.lineWidth = r * 0.75 + 0.5;
  ctx.stroke();
  ctx.strokeStyle = col;
  ctx.lineWidth = r * 0.6;
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();
}
function feather(ctx, x, y, len, q, col) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(q);
  const w = len * 0.24;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(w * 1.1, len * 0.2, w * 1.3, len * 0.7, 0, len);
  ctx.bezierCurveTo(-w * 1.3, len * 0.7, -w * 1.1, len * 0.2, 0, 0);
  ctx.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const g = ctx.createLinearGradient(0, 0, 0, len);
  g.addColorStop(0, '#fffdf6');
  g.addColorStop(0.5, '#fff0e2');
  g.addColorStop(1, col);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}
// (`hang`: the way its feathers hang, 0 straight down)
export function dreamHoop(ctx, x, y, r, rot, al = 1, hang = 0) {
  if (r < 0.3 || al <= 0) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  const len = r * 1.35;
  for (const [o, col, l] of [[0.5, '#f7a8c0', 1], [-0.5, '#8fd8c8', 0.82]]) {
    const q = Math.PI / 2 + hang + o;
    feather(ctx, Math.cos(q) * r, Math.sin(q) * r, len * l, hang + o * 0.35, col);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.36 + 1.5;
  ctx.stroke();
  ctx.fillStyle = '#39408c';
  ctx.fill();
  ctx.rotate(rot);
  ctx.strokeStyle = '#fff8ea';
  ctx.lineWidth = Math.max(0.35, r * 0.1);
  ctx.lineJoin = 'round';
  for (const [a, b, off] of [[0.92, 0.5, 0], [0.5, 0.26, 0.5]]) {
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const q = ((i + off) / 6) * TAU;
      const q1 = ((i + off - 0.5) / 6) * TAU;
      if (i) ctx.quadraticCurveTo(Math.cos(q1) * r * b, Math.sin(q1) * r * b, Math.cos(q) * r * a, Math.sin(q) * r * a);
      else ctx.moveTo(Math.cos(q) * r * a, Math.sin(q) * r * a);
    }
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.17, 0, TAU);
  ctx.fillStyle = '#f7a8c4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.strokeStyle = '#e8b06c';
  ctx.lineWidth = r * 0.34;
  ctx.stroke();
  ctx.strokeStyle = '#e88fb0';
  for (const q of [0.4, 2.5, 4.6]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, q, q + 0.45);
    ctx.stroke();
  }
  ctx.restore();
}
export function dreamHoopShot(ctx, shot, x, y, p, d) {
  if (shot !== 'dreamhoop') return false;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 13);
  g.addColorStop(0, 'rgba(214,222,255,0.55)');
  g.addColorStop(1, 'rgba(214,222,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 13, y - 13, 26, 26);
  for (let i = 4; i >= 1; i--) dreamStar(ctx, x - d * (6 + i * 5), y + Math.sin(p * 9 - i * 1.4) * 3.4, 1.9 - i * 0.28, p * 5 + i, (1 - i / 5.5) * Math.min(1, p * 9 - i), i % 2 ? '#fff0b0' : '#ffd0e0');
  dreamHoop(ctx, x, y, 4.6, d * p * 15, 1, d * 1.15);
  return true;
}
