// What the Tanuki Tea Terraces are painted with: a tea set's colours. White china with cobalt on it, the greens of fresh
// leaves, every colour tea comes in, black iron, bamboo, red clay. Its words are laid out in tea leaves.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { LETTERS } from '../duskbell/paint.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
export const INK = '#23304a';
// [glint, lit, body, shade, deep, dark]
export const CHINA = ['#ffffff', '#fbfdf8', '#e9f1ee', '#c3d6de', '#8fabc2', '#4f6c90'];
export const COBALT = ['#d4e4ff', '#86aaea', '#416cc6', '#2c4c9e', '#233872', '#1a264e'];
export const LEAF = ['#f2fab0', '#c6e272', '#88c052', '#4f9650', '#2f6c50', '#1d4944'];
export const TEA = ['#fff4c4', '#ffd878', '#f4a63c', '#d07a2a', '#904a28', '#582e24'];
export const MILK = ['#fff8ea', '#f7e2c2', '#e2bd94', '#c09070', '#8c5f52', '#573a3c'];
export const PEA = ['#dcecff', '#96b8fa', '#5474e2', '#3c4cb4', '#2c3480', '#1e2254'];
export const PINK = ['#fff0f6', '#ffb4d4', '#f06cac', '#c04690', '#7c2c6c', '#4c1e4a'];
export const MATCHA = ['#fafcd0', '#dcee92', '#b0d45c', '#82b048', '#527c40', '#2f5240'];
export const IRON = ['#b4c8cc', '#6c8690', '#465c68', '#31444f', '#22323d', '#17222c'];
export const BAMBOO = ['#fffbc8', '#ece690', '#c6c662', '#93984a', '#646c42', '#3c4438'];
export const STONE = ['#fdfaea', '#e6e6d4', '#c2cabc', '#95a49e', '#667a7e', '#3f5260'];
export const EARTH = ['#c09a78', '#94705c', '#74544a', '#58403e', '#402f36', '#2c222c'];
export const CLAY = ['#f6c09c', '#d08a66', '#a8624a', '#7e4538', '#58302e', '#3a2124'];
export const GOLD = ['#fffcd8', '#ffea9a', '#f5c654', '#cf9038', '#8e5830', '#54322c'];
export const WOOD = ['#f2d8a8', '#d2a878', '#a87a56', '#7e5644', '#593c38', '#39272c'];
export const KNIT = ['#ffe0c8', '#ff9a7c', '#e85c50', '#b83c48', '#782a40', '#481c30'];
export const LEMON = ['#fffff0', '#fff8a0', '#ffe14c', '#eeb82c', '#b07c28', '#6c4a2c'];
export const O = { out: INK, lw: 2.2 };
export const mod = (v, n) => ((v % n) + n) % n;
export const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

const plant = (ctx, pc, x, y, h, r, sx, sy) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  drawPlanted(ctx, pc, h);
  ctx.restore();
};
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => plant(ctx, pc, x, y, 1.5, r, sx, sy);
// something whose origin is its top, its foot `h` down
export const drop = (ctx, pc, x, y, h) => plant(ctx, pc, x, y, h + 1.5, 0, 1, 1);

// ---------- leaves ----------
// one tea leaf from (x, y), `l` long, pointing at `a`: a pointed oval with a bend in it
export function leaf(x, y, l, a, w = 0.42) {
  const c = Math.cos(a), s = Math.sin(a);
  const p = [[0, 0], [0.25, -w * 0.8], [0.58, -w], [0.86, -w * 0.5], [1.04, 0.06], [0.8, w * 0.56], [0.5, w * 0.86], [0.2, w * 0.6]].map(([u, v]) => [x + (u * c - v * s) * l, y + (u * s + v * c) * l]);
  return poly(cr(p, true, 3));
}
// a leaf with its vein and its light side
export function aLeaf(P, x, y, l, a, { C = LEAF, tone = 2, out = false, clip = null, lw = 1.4 } = {}) {
  const o = clip ? { clip } : {};
  const s = P.add(leaf(x, y, l, a), C[tone], out, { lw, ...o });
  P.stroke([[x, y], [x + Math.cos(a) * l * 0.86, y + Math.sin(a) * l * 0.86]], rgba(C[Math.min(5, tone + 2)], 0.6), Math.max(0.5, l * 0.06), { clip: clip ? [].concat(clip, s) : s });
  P.detail(leaf(x + Math.sin(a) * l * 0.12, y - Math.cos(a) * l * 0.12, l * 0.8, a - 0.06, 0.2), rgba(C[Math.max(0, tone - 1)], 0.85), { clip: clip ? [].concat(clip, s) : s });
  return s;
}
const GAP = 0.17;
const SPACE = 0.42;
export const wordWidth = (s, h) => [...s].reduce((w, c) => w + (c === ' ' ? SPACE : (LETTERS[c]?.[0] ?? 0.4) + GAP), -GAP) * h;
// `s` laid out in tea leaves, its middle at (x, y) (y its foot), `h` high: a dark bed along every stroke, and leaves set
// down on it one after the other, a few of them not quite straight
export function word(P, s, x, y, h, { seed = 1, C = LEAF, bed = '#1f4a40', clip = null } = {}) {
  const o = clip ? { clip } : {};
  let u = x - wordWidth(s, h) / 2;
  const beds = [];
  const leaves = [];
  [...s].forEach((q, i) => {
    if (q === ' ') { u += SPACE * h; return; }
    const g = LETTERS[q];
    if (!g) { u += 0.4 * h; return; }
    g[1].forEach((k, j) => {
      const raw = (k.c ?? [[k[0], k[1]], [k[2], k[3]]]).map(([a, b]) => [u + a * h, y + b * h]);
      const l = raw.length > 2 ? cr(raw, false, 6) : raw;
      beds.push(l);
      let len = 0;
      const cum = [0];
      for (let n = 1; n < l.length; n++) { len += Math.hypot(l[n][0] - l[n - 1][0], l[n][1] - l[n - 1][1]); cum.push(len); }
      const step = h * 0.2;
      const n = Math.max(1, Math.round(len / step));
      for (let m = 0; m < n; m++) {
        const d = (len * (m + 0.1)) / n;
        let e = 1;
        while (e < l.length - 1 && cum[e] < d) e++;
        const t = (d - cum[e - 1]) / (cum[e] - cum[e - 1] || 1);
        const p = [lerp(l[e - 1][0], l[e][0], t), lerp(l[e - 1][1], l[e][1], t)];
        const a = Math.atan2(l[e][1] - l[e - 1][1], l[e][0] - l[e - 1][0]);
        const r = hash(seed + i * 5.1 + j * 2.3 + m * 1.7);
        leaves.push([p, Math.max(h * 0.2, (len / n) * 1.18), a + 0.5 * (r - 0.5) * (m % 2 ? 1 : -1), r]);
      }
    });
    u += (g[0] + GAP) * h;
  });
  for (const l of beds) P.stroke(l, bed, h * 0.21, o);
  for (const [p, l, a, r] of leaves) aLeaf(P, p[0], p[1], l, a, { C, tone: r > 0.62 ? 1 : r > 0.22 ? 2 : 3, clip });
}

// ---------- china ----------
// White glaze over a shape: lit from the upper left, blue in its shade, one hard window of shine
export function china(P, shape, [x0, y0, x1, y1], { C = CHINA, lw = 2.2, shine = 1, round = true, clip = null, lc = INK } = {}) {
  const [w, h] = [x1 - x0, y1 - y0];
  const o = clip ? { clip } : {};
  const c = clip ? [].concat(clip, shape) : shape;
  P.add(shape, round ? rad(x0 + w * 0.34, y0 + h * 0.24, Math.max(w, h) * 0.92, [[0, C[0]], [0.42, C[1]], [0.68, C[2]], [1, C[3]]]) : lin(0, y0, 0, y1, [[0, C[1]], [0.6, C[2]], [1, C[3]]]), true, { lw, lc, ...o });
  if (shine) {
    P.detail(ell(x0 + w * 0.25, y0 + h * 0.3, w * 0.055, h * 0.17, 0.32), rgba('#ffffff', 0.95 * shine), { clip: c });
    P.detail(ell(x0 + w * 0.3, y0 + h * 0.13, w * 0.03, h * 0.04, 0.5), rgba('#ffffff', 0.95 * shine), { clip: c });
    P.stroke(cr([[x0 + w * 0.6, y1 - h * 0.06], [x0 + w * 0.88, y0 + h * 0.8], [x1 - w * 0.04, y0 + h * 0.5]], false, 6), rgba('#ffffff', 0.5 * shine), Math.max(1, w * 0.018), { clip: c });
  }
  return shape;
}
// a band of cobalt round a pot from x0 to x1 at y, bowing down `sag` in the middle
export const hoop = (x0, x1, y, sag, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(x0, x1, u), y + sag * Math.sin(Math.PI * u)]; });
// little painted things in cobalt: a five-petalled flower, a spray of leaves, a curl of cloud
export function flower(P, x, y, r, { c = COBALT, clip = null, mid = GOLD[2] } = {}) {
  const o = clip ? { clip } : {};
  for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - 1.57; P.detail(ell(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.46, r * 0.36, a), k % 2 ? c[2] : c[3], o); P.detail(ell(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * 0.2, r * 0.12, a), c[1], o); }
  P.detail(ell(x, y, r * 0.24, r * 0.24), mid, o);
}
export function spray(P, pts, { c = COBALT, n = 6, l = 7, clip = null, w = 1.2 } = {}) {
  const o = clip ? { clip } : {};
  const q = cr(pts, false, 8);
  P.stroke(q, c[3], w, o);
  for (let k = 1; k <= n; k++) { const i = Math.min(q.length - 2, Math.floor((k / n) * (q.length - 1))); const a = Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0]); for (const s of [-1, 1]) P.detail(leaf(q[i][0], q[i][1], l * (1 - 0.3 * (k / n)), a + s * 0.8, 0.34), k % 2 ? c[2] : c[3], o); }
}
export function curl(P, x, y, r, { c = COBALT[2], w = 1.4, s = 1, clip = null } = {}) {
  const l = Array.from({ length: 22 }, (_, i) => { const u = i / 21; const a = u * 8.6; const q = r * (1 - u * 0.84); return [x + s * Math.cos(a) * q, y + Math.sin(a) * q * 0.8]; });
  P.stroke(l, c, w, clip ? { clip } : {});
}
// a plain china tile with a blue edge, for a word to lie on; its middle at (x, y)
export function tile(P, x, y, w, h, { r = 7, hang = false } = {}) {
  const s = soft(x - w / 2, y - h / 2, w, h, r);
  if (hang) for (const d of [-1, 1]) P.stroke([[x + d * w * 0.34, y - h / 2 + 4], [x + d * w * 0.3, y - h / 2 - 16]], WOOD[4], 2);
  china(P, s, [x - w / 2, y - h / 2, x + w / 2, y + h / 2], { round: false, shine: 0 });
  P.stroke([...Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * TAU; const q = (v) => Math.sign(v) * Math.abs(v) ** 0.28; return [x + (w / 2 - 4.6) * q(Math.cos(u)), y + (h / 2 - 4.6) * q(Math.sin(u))]; })], COBALT[2], 1.6, { clip: s });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P.detail(ell(x + a * (w / 2 - 9), y + b * (h / 2 - 9), 1.7, 1.7), COBALT[3], { clip: s });
  P.stroke([[x - w / 2 + 6, y - h / 2 + 2], [x + w / 2 - 10, y - h / 2 + 2]], rgba('#ffffff', 0.95), 1.4, { clip: s });
  return s;
}

// ---------- what hills are made of ----------
// a hedge clipped into a row of cushions, along a flat line from x0 to x1 at y (its foot), `h` high
export function hedge(P, x0, x1, y, h, { C = LEAF, seed = 1, each = null, out = true, lw = 2.2 } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / (each ?? h * 1.35)));
  const w = (x1 - x0) / n;
  const list = Array.from({ length: n }, (_, k) => { const q = h * (0.88 + 0.2 * hash(seed + k * 2.3)); const a = x0 + k * w; return { a, q, s: poly([[a - 1.6, y + 2], ...cr([[a - 1, y - q * 0.4], [a + w * 0.16, y - q * 0.92], [a + w * 0.5, y - q * 1.04], [a + w * 0.84, y - q * 0.92], [a + w + 1, y - q * 0.4]], false, 5), [a + w + 1.6, y + 2]]) }; });
  for (const { s, q } of list) P.add(s, lin(0, y - q, 0, y, [[0, C[1]], [0.36, C[2]], [0.78, C[3]], [1, C[4]]]), out, { lw });
  for (const [i, { a, q, s }] of list.entries()) {
    P.detail(ell(a + w * 0.4, y - q * 0.92, w * 0.36, q * 0.2), rgba(C[0], 0.55), { clip: s, blur: 1.2 });
    P.stroke([[a, y - q * 0.3], [a + 0.5, y]], rgba(C[5], 0.5), 2, { clip: s });
    for (let k = 0; k < Math.round((w * q) / 34); k++) { const [u, v] = [hash(seed + i * 7 + k * 1.9), hash(seed * 2 + i * 3 + k * 2.7)]; P.detail(leaf(a + w * u, y - q * (1 - v * 0.94), 4 + 2.6 * hash(k + i), -1.57 + 2.4 * (hash(k * 5 + i) - 0.5), 0.4), v < 0.3 ? C[0] : v < 0.55 ? C[1] : C[3], { clip: s, alpha: 0.85 }); }
  }
}
// tufts along a line
export function tuft(P, x, y, seed = 1, C = LEAF, s = 1) {
  P.detail(ell(x, y + 0.6, 8 * s, 2.2 * s), C[3]);
  for (let k = 0; k < 5; k++) { const d = (k - 2) * 2.6 * s; const l = (8 + 6 * hash(seed + k)) * s * (1 - Math.abs(k - 2) * 0.14); P.detail(leaf(x + d, y + 1, l, -1.57 + (k - 2) * 0.32, 0.24), k % 2 ? C[2] : C[1]); }
}
// a bamboo pole from a to b, its knots every `each`
export function pole(P, a, b, w, { C = BAMBOO, each = 26, lw = 2, seed = 1 } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const [nx, ny] = [-ty, tx];
  const q = (d, s) => [a[0] + tx * d + nx * s, a[1] + ty * d + ny * s];
  const s = P.add(poly([q(0, -w / 2), q(l, -w / 2), q(l, w / 2), q(0, w / 2)]), (ctx) => { const g = ctx.createLinearGradient(...q(0, -w / 2), ...q(0, w / 2)); for (const [o, c] of [[0, C[1]], [0.3, C[0]], [0.5, C[2]], [1, C[3]]]) g.addColorStop(o, c); return g; }, true, { lw });
  for (let d = each * (0.4 + 0.4 * hash(seed)); d < l; d += each) { P.stroke([q(d, -w / 2 - 0.4), q(d, w / 2 + 0.4)], C[4], 1.5); P.stroke([q(d + 1.6, -w / 2), q(d + 1.6, w / 2)], C[0], 1, { clip: s }); }
  return s;
}
// a rounded river stone
export function pebble(P, x, y, rx, ry, seed = 1, { C = STONE, out = false, clip = null } = {}) {
  const o = clip ? { clip } : {};
  const s = poly(cr(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU; const q = 0.9 + 0.18 * hash(seed + i * 1.7); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }), true, 4));
  P.add(s, lin(0, y - ry, 0, y + ry, [[0, C[1]], [0.45, C[2]], [1, C[3]]]), out, { lw: 1.8, ...o });
  P.detail(ell(x - rx * 0.2, y - ry * 0.46, rx * 0.5, ry * 0.2, -0.1), rgba(C[0], 0.8), { clip: clip ? [].concat(clip, s) : s });
  return s;
}
// a bit of somebody's cup
export function sherd(P, x, y, r, seed = 1, { clip = null, a = 0 } = {}) {
  const n = 4 + Math.floor(hash(seed) * 2);
  const s = poly(Array.from({ length: n }, (_, i) => { const q = a + (i / n) * TAU + 0.5 * hash(seed + i); const l = r * (0.72 + 0.5 * hash(seed * 2 + i * 1.3)); return [x + Math.cos(q) * l, y + Math.sin(q) * l * 0.8]; }));
  const o = clip ? { clip } : {};
  const c = clip ? [].concat(clip, s) : s;
  P.detail(s, hash(seed * 5) > 0.2 ? CHINA[1] : COBALT[2], o);
  const k = Math.floor(hash(seed * 7) * 4);
  if (k === 0) flower(P, x, y, r * 0.6, { clip: c });
  else if (k === 1) for (const d of [-0.3, 0.3]) P.stroke([[x - r, y + d * r - 1], [x + r, y + d * r + 2]], COBALT[2], r * 0.16, { clip: c });
  else if (k === 2) curl(P, x, y, r * 0.6, { w: r * 0.14, clip: c });
  else P.detail(ell(x + r * 0.2, y, r * 0.4, r * 0.3, 0.6), COBALT[1], { clip: c });
  P.stroke([[x - r * 0.7, y - r * 0.5], [x + r * 0.3, y - r * 0.6]], rgba('#ffffff', 0.9), r * 0.1, { clip: c });
}
