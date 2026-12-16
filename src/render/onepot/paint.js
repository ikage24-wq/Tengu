// What the Tanuki Tea Terraces are painted with: a tea set's colours. White china with cobalt on it, the greens of fresh
// leaves, every colour tea comes in, black iron, bamboo, red clay. Every outline is its own thing's deeper colour (kit.js OWN).
// Its words are painted on the way a cup is: wet cobalt, pooled dark where the brush was set down and lifted (`word`).
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted, OWN, ownLine } from '../bossart/kit.js';
import { hash, rect, soft, both, at, glow } from '../harbor/paint.js';
import { BONES } from '../nibletters.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, both, at, glow };
// small strokes and strings: a soft slate blue
export const INK = '#566690';
export const edge = ownLine;
const GLAZE = '#8297ba'; // the line round white china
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
export const O = { out: OWN, lw: 2 };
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
const GAP = 0.13;
const SPACE = 0.4;
const bone = (c) => BONES[c] ?? null;
export const wordWidth = (s, h) => [...String(s)].reduce((w, c) => w + (c === ' ' ? SPACE : (bone(c)?.[0] ?? 0.4) + GAP), -GAP) * h;
// `s` painted in wet cobalt, its middle at (x, y) (y its foot), `h` high: round full strokes, darker where the colour has
// pooled at each end, and a paler run down the middle of them where it's thin over the glaze
export function word(P, s, x, y, h, { seed = 1, C = COBALT, clip = null, w = 0.19 } = {}) {
  const o = clip ? { clip } : {};
  let u = x - wordWidth(s, h) / 2;
  const body = [];
  const ends = [];
  [...String(s)].forEach((q, i) => {
    if (q === ' ') { u += SPACE * h; return; }
    const g = bone(q);
    if (!g) { u += 0.4 * h; return; }
    const up = 0.05 * h * (hash(seed + i * 3.1) - 0.5);
    for (const [kind, ...pts] of g.slice(1)) {
      const l = pts.map(([a, b]) => [u + a * h, y + b * h + up]);
      if (kind === '.') { ends.push([l[0], 0.62]); continue; }
      const line = kind === 'o' ? cr([...l, l[0]], false, 8) : kind === 'c' ? cr(l, false, 7) : [l[0], [(l[0][0] + l[1][0]) / 2 + h * 0.012, (l[0][1] + l[1][1]) / 2 - h * 0.008], l[1]];
      body.push(line);
      if (kind !== 'o') ends.push([line[0], 0.56], [line.at(-1), 0.6]);
    }
    u += (g[0] + GAP) * h;
  });
  const t = h * w;
  for (const l of body) P.stroke(l, C[2], t, o);
  for (const [[a, b], r] of ends) P.detail(ell(a, b, t * r * 0.9, t * r * 0.86), r > 0.61 ? C[2] : mixHex(C[2], C[3], 0.5), o);
  if (h > 11) for (const l of body) { const n = l.length; if (n < 3) continue; const m = n > 4 ? l.slice(Math.floor(n * 0.2), Math.ceil(n * 0.8)) : [0.22, 0.78].map((k) => [lerp(l[0][0], l.at(-1)[0], k), lerp(l[0][1], l.at(-1)[1], k)]); P.stroke(m.map(([a, b]) => [a - t * 0.12, b - t * 0.14]), rgba(C[1], 0.6), t * 0.26, o); }
}

// ---------- china ----------
// White glaze over a shape: lit from the upper left, blue in its shade, one hard window of shine
export function china(P, shape, [x0, y0, x1, y1], { C = CHINA, lw = 2.2, shine = 1, round = true, clip = null, lc = GLAZE } = {}) {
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
  if (hang) for (const d of [-1, 1]) P.stroke([[x + d * w * 0.34, y - h / 2 + 4], [x + d * w * 0.3, y - h / 2 - 16]], WOOD[3], 1.8);
  china(P, s, [x - w / 2, y - h / 2, x + w / 2, y + h / 2], { round: false, shine: 0 });
  P.stroke([...Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * TAU; const q = (v) => Math.sign(v) * Math.abs(v) ** 0.28; return [x + (w / 2 - 4.6) * q(Math.cos(u)), y + (h / 2 - 4.6) * q(Math.sin(u))]; })], COBALT[2], 1.6, { clip: s });
  P.stroke([[x - w / 2 + 6, y - h / 2 + 2], [x + w / 2 - 10, y - h / 2 + 2]], rgba('#ffffff', 0.95), 1.4, { clip: s });
  return s;
}

// ---------- what hills are made of ----------
// a hedge of tea, clipped: one long soft-topped run along a flat line from x0 to x1 at y (its foot), `h` high
export function hedge(P, x0, x1, y, h, { C = LEAF, seed = 1, out = true, lw = 2 } = {}) {
  const w = x1 - x0;
  const n = Math.max(2, Math.round(w / 30));
  const top = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [x0 + w * u, y - h * (0.9 + 0.13 * hash(seed + i * 2.3)) * (i === 0 || i === n ? 0.66 : 1)]; });
  const s = P.add(poly([[x0 + 2, y + 2], ...cr([[x0 - 3, y - h * 0.3], ...top, [x1 + 3, y - h * 0.3]], false, 6), [x1 - 2, y + 2]]), lin(0, y - h, 0, y, [[0, C[1]], [0.34, C[2]], [0.8, C[3]], [1, C[4]]]), out, { lw });
  shoots(P, x0, x1, (x) => y - h * 0.94, h, { C, seed, clip: s });
  return s;
}
// the leaves on it: new ones standing up along the top, old ones lying in the shade under them
export function shoots(P, x0, x1, top, h, { C = LEAF, seed = 1, clip = null, a = 1, each = 7 } = {}) {
  const o = clip ? { clip } : {};
  for (let k = 0, x = x0; x < x1; k++, x += each) {
    const r = hash(seed + k * 1.7);
    const q = x + each * (hash(seed + k * 2.9) - 0.5);
    P.detail(leaf(q, top(q) + h * (0.34 + 0.5 * r), 6 + 3 * r, -1.57 + 2.6 * (hash(seed + k * 4.1) - 0.5), 0.42), C[3], { ...o, alpha: 0.5 * a });
    P.detail(leaf(q, top(q) + h * 0.26 + 4 * r, 6.5 + 3 * r, -1.57 + 1.5 * (hash(seed + k * 5.3) - 0.5), 0.4), k % 3 ? C[1] : C[0], { ...o, alpha: 0.8 * a });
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
  const s = P.add(poly([q(0, -w / 2), q(l, -w / 2), q(l, w / 2), q(0, w / 2)]), (ctx) => { const g = ctx.createLinearGradient(...q(0, -w / 2), ...q(0, w / 2)); for (const [o, c] of [[0, C[1]], [0.3, C[0]], [0.5, C[2]], [1, C[3]]]) g.addColorStop(o, c); return g; }, true, { lw, lc: ownLine(C[2]) });
  for (let d = each * (0.4 + 0.4 * hash(seed)); d < l; d += each) { P.stroke([q(d, -w / 2 - 0.4), q(d, w / 2 + 0.4)], mixHex(C[3], C[4], 0.5), 1.3); P.stroke([q(d + 1.6, -w / 2), q(d + 1.6, w / 2)], C[0], 1, { clip: s }); }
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
