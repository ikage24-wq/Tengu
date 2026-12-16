// What the water does round a fishing line, painted: rings spreading, the plume a float or a fish throws up, drops
// falling back. All of it is worked out from how long ago it started, so nothing is left running and nothing repeats by
// chance. `tone`: plain water, the snowy water of an ice hole, or a pool of sky.
import { piece, drawPiece, cr, poly, ell, lin, rgba, OWN } from '../bossart/kit.js';
import { swell } from '../water.js';

const TAU = Math.PI * 2;
const TONES = {
  water: { light: '#ffffff', body: '#d4f2fc', deep: '#8cc8e6', under: '#3f8fb0' },
  ice: { light: '#ffffff', body: '#dcecff', deep: '#9cbcec', under: '#4c7cc0' },
  sky: { light: '#ffffff', body: '#f0e4ff', deep: '#bca8f0', under: '#7c68c8' },
};
export const toneOf = (s) => (s?.ice ? 'ice' : s?.sky ? 'sky' : 'water');

// ---------- Where the water's surface is ----------
// Some maps lay a see-through skin of water over whoever stands in it, its top a rolling line (render/water.js
// drawWaterFront): a float there rides that line, its lower half under the skin. On the others, and on a map that paints
// its own water, it lies on the painted water at the spot's own height.
let here = null;
// (Serpent Springs' bath has a rim along its near side that would hide a float lying at the spot's height: it lies
// this much further out.)
const LIFT = { springs: 8 };
export const waterOf = (map) => { here = map; };
const SKINNED = new Set([undefined, 'sea', 'pond', 'spring', 'hot', 'cave', 'tide', 'grotto', 'star']);
export function surfaceAt(x, by, time) {
  const w = here?.water?.find((q) => x >= q.x1 && x <= q.x2 && Math.abs(q.y - by) < 30);
  if (!w) return { y: by - (LIFT[here?.id] ?? 0), skin: false };
  // (the Crystal Cave's lake and the painted ponds lay a skin of their own, nearly still)
  if (w.kind === 'sunlake' || (w.kind === 'pond' && w.painted)) return { y: w.y + 1, skin: true };
  if (w.painted || !SKINNED.has(w.kind)) return { y: by, skin: false };
  return { y: w.y + swell(x, time, w.kind === 'tide' ? 0.3 : w.kind === 'hot' || w.kind === 'cave' || w.kind === 'grotto' ? 0.7 : 1), skin: true };
}

// ---------- Rings ----------
// One ring at `u` (0..1) of its life: a soft crescent, full at the near side and thinning away round the back, with a
// breath of deeper water under it, so it reads on pale water too. (Seen through a skin of water only its near side shows.)
export function ring(ctx, x, y, u, size = 1, tone = 'water', skin = false) {
  if (u <= 0 || u >= 1) return;
  const T = TONES[tone];
  const rx = (3 + u * 15) * size;
  const ry = (0.9 + u * 3.2) * size;
  const fat = 1.7 * (1 - u * 0.55);
  const a = (1 - u) ** 1.2 * Math.min(1, u * 8);
  const crescent = (dy, back) => {
    ctx.beginPath();
    ctx.ellipse(x, y + dy, rx, ry, 0, 0, Math.PI, false);
    ctx.ellipse(x, y + dy, rx, Math.max(0.1, ry - fat), 0, Math.PI, 0, true);
    if (back) {
      ctx.moveTo(x - rx, y + dy);
      ctx.ellipse(x, y + dy, rx, ry, 0, Math.PI, TAU, false);
      ctx.ellipse(x, y + dy, rx, Math.max(0.1, ry - fat * 0.45), 0, 0, Math.PI, true);
    }
    ctx.fill();
  };
  const g = ctx.globalAlpha;
  ctx.globalAlpha = g * a * 0.34;
  ctx.fillStyle = T.under;
  crescent(0.9, false);
  ctx.globalAlpha = g * a * 0.95;
  ctx.fillStyle = T.light;
  crescent(0, !skin);
  // (under a skin of water a ring is nearly edge-on: what shows best is its two little crests running outward along
  // the surface)
  if (skin) {
    const w = 4.2 * size;
    const h = 2.6 * (1 - u) * size;
    ctx.globalAlpha = g * a;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const cx = x + side * rx;
      ctx.moveTo(cx - w, y + 0.6);
      ctx.bezierCurveTo(cx - w * 0.4, y + 0.4, cx - w * 0.45, y - h, cx, y - h);
      ctx.bezierCurveTo(cx + w * 0.45, y - h, cx + w * 0.4, y + 0.4, cx + w, y + 0.6);
    }
    ctx.fill();
  }
  ctx.globalAlpha = g;
}

// ---------- Plumes and drops ----------
const plumeArt = (tone) => piece(`fishing:plume:${tone}`, [-13, -18, 13, 3], (P) => {
  const T = TONES[tone];
  const b = P.add(poly(cr([[-8, 2], [-10.4, -2.4], [-11.6, -6.6], [-9.6, -9], [-6.8, -7.4], [-5, -6.6], [-4.4, -10.4], [-2.4, -13.8], [0.8, -13.8], [2.8, -10.4], [3.4, -6], [5.4, -6.4], [8, -8], [10.6, -6.6], [10.2, -2.4], [8, 2]], true, 7)), lin(0, -15, 0, 2, [[0, T.light], [0.5, T.body], [1, T.deep]]), true, { lw: 1 });
  P.detail(poly(cr([[-2.8, -2], [-2.9, -8], [-1.4, -11.8], [-0.5, -8], [-0.9, -2]], true, 6)), rgba('#ffffff', 0.8), { clip: b });
}, { out: OWN, lw: 1, fade: [-4, 1.5, 1] });
const dropArt = (tone) => piece(`fishing:drop:${tone}`, [-4, -6, 4, 4], (P) => {
  const T = TONES[tone];
  const b = P.add(poly(cr([[0, -3.5], [1.5, -1.9], [2.5, 0.5], [1.6, 2.5], [0, 3], [-1.6, 2.5], [-2.5, 0.5], [-1.5, -1.9]], true, 6)), lin(-2, 0, 2, 2, [[0, T.light], [0.6, T.body], [1, T.deep]]), true, { lw: 0.9 });
  P.detail(ell(-0.8, 0.4, 0.7, 1, 0.2), '#ffffff', { clip: b });
}, { out: OWN, lw: 0.9 });
function put(ctx, pc, x, y, a, sx, sy, alpha) {
  if (alpha <= 0.02 || sy <= 0.03) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  if (a) ctx.rotate(a);
  ctx.scale(sx, sy);
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
  ctx.restore();
}
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// One drop thrown from (x, y), `t` seconds ago, until it falls back in.
export function drop(ctx, x, y, t, vx, vy, k, tone) {
  const g = 300;
  const end = (-2 * vy) / g;
  if (t <= 0 || t >= end) return;
  const dy = vy * t + (g / 2) * t * t;
  // (its fat end leads: up on the way up, down on the way down)
  put(ctx, dropArt(tone), x + vx * t, y + dy, -Math.atan2(vx, vy + g * t), k, k, Math.min(1, (end - t) * 12));
}
// The whole splash `t` seconds after it, `size` 0 (a float landing) .. 2 (a fish out of the water).
export function splash(ctx, x, y, t, size, tone = 'water', seed = 0, skin = false) {
  const long = 0.42 + 0.1 * size;
  for (let k = 0; k < 2 + (size > 1); k++) ring(ctx, x, y + 0.5, (t - k * 0.13) / (0.75 + 0.15 * size), 1 + 0.35 * size, tone, skin);
  if (t < long) {
    const u = t / long;
    const up = Math.sin(Math.PI * u ** 0.62);
    const s = 0.5 + 0.22 * size;
    put(ctx, plumeArt(tone), x, y + 1, 0, s * (0.75 + 0.45 * u), s * up, Math.min(1, (1 - u) * 2.6));
  }
  const n = 3 + size;
  for (let k = 0; k < n; k++) {
    const side = (k + 0.5) / n - 0.5;
    const h = hash(seed + k * 3.7);
    drop(ctx, x + side * 12, y, t - 0.03 * (k % 3), side * (84 + 34 * size) + (h - 0.5) * 14, -(62 + 24 * size) * (0.75 + 0.5 * h), 0.5 + 0.28 * h + 0.06 * size, tone);
  }
}
