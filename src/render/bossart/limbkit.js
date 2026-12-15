// The small painting tools a dressed boss's clothes and limbs are drawn with (2026-12-15, split out of Lady
// Chanterelle's tones.js when Warden Nightquill's were redrawn the same way): shapes traced round the rig's joints, so
// they bend as one thing; soft bands of shade and light with no blur filter; creases that thin to nothing.
import { cr } from './kit.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, u) => a + (b - a) * u;
export const lerp2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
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
// (paint in her own ink: `paintWith(INK, LW)` gives her paint(ctx, a, mode, colour))
export const paintWith = (INK, LW) => (ctx, a, mode, col, ink = INK, w = LW) => {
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

// ---------- Along a bone ----------
// Body units along a bone from `o` toward `q`, and across it: + the side she faces when the bone hangs down. (A body
// unit is a third of the drawing's pixel.)
export const U = 1 / 3;
export const frameOf = (o, q) => {
  const l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
  const x = (q[0] - o[0]) / l;
  const y = (q[1] - o[1]) / l;
  const f = (al, ac) => [o[0] + (x * al + y * ac) * U, o[1] + (y * al - x * ac) * U];
  f.len = l / U;
  f.dir = [x, y];
  return f;
};
export const widthAt = (stops, u) => {
  let i = 0;
  while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const v = clamp((u - stops[i][0]) / (stops[i + 1][0] - stops[i][0]), 0, 1);
  return mix(stops[i][1], stops[i + 1][1], v * v * (3 - 2 * v));
};
// a line moved to one side of itself: k of its width there (- its left, going along it)
export const beside = (pts, w, k) => pts.map((p, i) => {
  const A = pts[Math.max(0, i - 1)];
  const B = pts[Math.min(pts.length - 1, i + 1)];
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  return [p[0] + ((B[1] - A[1]) / d) * w[i] * k, p[1] - ((B[0] - A[0]) / d) * w[i] * k];
});

// ---------- Painted once ----------
// A bit of a live-drawn body that never changes shape (a leaf on a hem, a bodice), painted once at each size it's seen and
// then set down as a picture: `draw(g)` paints it in its own little frame, inside `box` [x0, y0, x1, y1]. Drawn live
// while the body flashes from a hit (its colours change) and where there's no canvas to paint into (the tests).
const STAMPS = new Map();
export function stamp(ctx, a, key, box, draw) {
  if ((a.flash ?? 0) * 6 > 0.01 || typeof document === 'undefined' || !ctx.drawImage) return draw(ctx);
  const M = ctx.getTransform();
  // (a size up in steps of a quarter, and a little over, so it stays crisp turned and between pixels)
  const lv = Math.ceil(Math.log2(Math.max(0.5, Math.hypot(M.a, M.b) * 1.3)) * 4);
  const id = `${key}@${lv}`;
  let c = STAMPS.get(id);
  if (!c) {
    const k = 2 ** (lv / 4);
    c = document.createElement('canvas');
    c.width = Math.ceil((box[2] - box[0]) * k);
    c.height = Math.ceil((box[3] - box[1]) * k);
    const g = c.getContext('2d');
    g.setTransform(c.width / (box[2] - box[0]), 0, 0, c.height / (box[3] - box[1]), 0, 0);
    g.translate(-box[0], -box[1]);
    draw(g);
    if (STAMPS.size > 400) STAMPS.clear();
    STAMPS.set(id, c);
  }
  ctx.drawImage(c, box[0], box[1], box[2] - box[0], box[3] - box[1]);
}
