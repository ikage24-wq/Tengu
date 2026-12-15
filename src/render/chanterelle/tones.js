// Lady Chanterelle's colours and the small painting tools her body, clothes and props share (index.js, limbs.js,
// trug.js; 2026-12-15, split out of index.js as her limbs and trug were redrawn).
import { cr } from '../bossart/kit.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, u) => a + (b - a) * u;

export const L = {
  ink: '#86584a',
  skin: ['#fffaf4', '#fdede0', '#f2d0c0', '#dcac9a'],
  apron: ['#fffef8', '#fcf4e4', '#eedfc4', '#d2bc9c'],
  rust: ['#f08a6a', '#cc5a40', '#9a3a26'],
  glove: ['#6a6476', '#453f50', '#302b38', '#1e1a24'],
  stock: ['#5a5466', '#3a3544', '#26222e'],
  boot: ['#c48a58', '#9a6438', '#6a4024', '#3e2414'],
  willow: ['#f0cc8a', '#d4a462', '#a8743e', '#6e4622'],
  steel: ['#ffffff', '#e2e6f0', '#a8b0c4', '#6e768c'],
  cap: ['#fff0b8', '#ffd270', '#f4aa3e', '#c87a26'],
  // (2026-11-29: her forager's dungarees, moss green, so her gold hair stands out)
  moss: ['#c8d8a0', '#94ae66', '#6a8446', '#485e2e', '#2e3e1c'],
  brass: ['#fff2b8', '#f0c860', '#c8962c', '#7a5214'],
};
export const INK = L.ink;
// (drawn BIGK times her base's size; her lines thinned to match, so they're as fine on screen as the
// other bosses')
// (2026-11-29: a little smaller than the others, short and stocky; her legs 7 shorter in body.js, the rig
// drawn DROP lower so her feet stay on the ground)
export const BIGK = 1.66;
export const LW = 2 / BIGK;

export const rgbaOf = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
export const flashed = (a, c) => {
  const f = clamp((a.flash ?? 0) * 6, 0, 0.85);
  if (f <= 0.01 || c[0] !== '#') return c;
  const n = parseInt(c.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
export const paint = (ctx, a, mode, col, ink = INK, w = LW) => {
  if (mode === 'line') {
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink;
    ctx.stroke();
  } else {
    ctx.fillStyle = typeof col === 'string' ? flashed(a, col) : col;
    ctx.fill();
  }
};

// ---------- Shapes that bend ----------
// A smooth open line through points.
export const curve = (pts, n = 5) => cr(pts, false, n);
// A shape laid down as one path (runs of points joined straight, so a corner between two runs stays crisp).
export const trace = (ctx, ...runs) => {
  ctx.beginPath();
  let first = true;
  for (const r of runs) for (const [x, y] of r) {
    if (first) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
    first = false;
  }
  ctx.closePath();
};
const run = (ctx, pts) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
};
// A soft band of shade or light along a line (no blur filter: widening strokes, each faint), for a form's turn along
// its own edge, so it follows any bend with no stripe and no seam. `al` how strong in its middle; `fade` [from, to, u0,
// u1]: nothing until u0 of the way from one point to the other, full from u1, so it has no end to show.
// (as many strokes as its width in pixels can show, never more: small on the screen it costs little)
export function soft(ctx, pts, col, w, al, most = 9, fade = null) {
  const M = ctx.getTransform();
  const steps = clamp(Math.ceil(w * Math.hypot(M.a, M.b) * 0.6) + 1, 2, most);
  run(ctx, pts);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const k = 1 - (1 - al) ** (1 / steps);
  ctx.strokeStyle = rgbaOf(col, k);
  if (fade) {
    const g = ctx.createLinearGradient(...fade[0], ...fade[1]);
    g.addColorStop(fade[2], rgbaOf(col, 0));
    g.addColorStop(fade[3], rgbaOf(col, k));
    ctx.strokeStyle = g;
  }
  for (let i = 1; i <= steps; i++) {
    ctx.lineWidth = (w * i) / steps;
    ctx.stroke();
  }
}
// One fine line, its ends round.
export function fine(ctx, pts, col, w) {
  run(ctx, pts);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}
// A crease: full in its middle, thinning to nothing at both ends.
export function crease(ctx, pts, col, w) {
  const p = curve(pts, 6);
  const n = p.length - 1;
  const l = [];
  const r = [];
  p.forEach((q, i) => {
    const A = p[Math.max(0, i - 1)];
    const B = p[Math.min(n, i + 1)];
    const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
    const h = (w / 2) * Math.sin((Math.PI * i) / n);
    l.push([q[0] - ((B[1] - A[1]) / d) * h, q[1] + ((B[0] - A[0]) / d) * h]);
    r.push([q[0] + ((B[1] - A[1]) / d) * h, q[1] - ((B[0] - A[0]) / d) * h]);
  });
  trace(ctx, l, r.reverse());
  ctx.fillStyle = col;
  ctx.fill();
}
export const dot = (ctx, x, y, r, col) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = col;
  ctx.fill();
};
export function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
