// What Mossy Woods is made of: moss (a deep soft pile of little cushions, fuzzy where it meets the light, hanging in tongues
// where it runs out), old bark under it, bracket mushrooms, leaves in tiers, the willow's grey skin and gold hair, linen;
// and words: moss that was let grow along the strokes of each letter, on slabs of dark bark.
import { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, drawPlanted } from '../bossart/kit.js';
import { hash, rect, soft, smooth, both, at, glow } from '../harbor/paint.js';
import { LETTERS } from '../canopydoor/carve.js';

export { TAU, piece, poly, ell, cr, ribbon, lin, rad, rgba, mixHex, lerp, clamp, hash, rect, soft, smooth, both, at, glow };
export const INK = '#173038';
export const MOSS = ['#f8ffc0', '#cdec62', '#8ecb48', '#4c9c4a', '#236c58', '#164650'];
export const BARK = ['#f2cfae', '#bd8b78', '#8d5f5e', '#614254', '#3d2a42', '#241c32'];
// the dark edge round moss is a deep green, never ink: it's soft
export const RIM = '#2a6e50';
export const LEAF = ['#f0ffc4', '#b0e27c', '#68bc6a', '#378c68', '#1f6460', '#15444e'];
export const FUNG = ['#fff8e2', '#ffdca0', '#f8a860', '#d0684e', '#7c3a4a'];
export const SKIN = ['#f4f6e2', '#c8cfbc', '#98a59c', '#69777c', '#434f60', '#28323f'];
export const HAIR = ['#feffd0', '#eef28c', '#c6dc60', '#82b456', '#3c7c5c'];
export const LINEN = ['#ffffff', '#f2f5ff', '#d2daf6', '#a0abd8', '#565f92'];
export const SLAB = ['#8a6468', '#5c3f50', '#402c42', '#2a1f34'];

const planted = (ctx, pc, h) => drawPlanted(ctx, pc, h);
// something standing on a floor (its origin its foot); something hung from its top that stands on a floor `h` down
export const stand = (ctx, pc, x, y, r = 0, sx = 1, sy = sx) => {
  ctx.save();
  ctx.translate(x, y);
  if (r) ctx.rotate(r);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  planted(ctx, pc, 1.5);
  ctx.restore();
};
export const drop = (ctx, pc, x, y, h) => {
  ctx.save();
  ctx.translate(x, y);
  planted(ctx, pc, h + 1.5);
  ctx.restore();
};

// Points every `step` along a line, each with its way out: [x, y, nx, ny, how far along].
export function walk(pts, step = 5) {
  const out = [];
  let d = 0;
  let next = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!l) continue;
    const [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    while (next <= d + l) {
      const u = next - d;
      out.push([a[0] + tx * u, a[1] + ty * u, ty, -tx, next]);
      next += step;
    }
    d += l;
  }
  const [a, b] = [pts.at(-2), pts.at(-1)];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  out.push([b[0], b[1], (b[1] - a[1]) / l, -(b[0] - a[0]) / l, d]);
  return out;
}

// ---------- moss ----------
// The pile: little cushions one in front of another over a box [x0, y0, x1, y1].
export function clumps(P, clip, [x0, y0, x1, y1], n, seed = 1, { r = [4, 8], C = MOSS, a = 1 } = {}) {
  const all = Array.from({ length: n }, (_, k) => [lerp(x0, x1, hash(seed + k * 1.31)), lerp(y0, y1, hash(seed + k * 2.77)), lerp(r[0], r[1], hash(seed + k * 4.3)), k]).sort((p, q) => p[1] - q[1]);
  for (const [x, y, s, k] of all) {
    const v = clamp((y - y0) / (y1 - y0 || 1), 0, 1);
    P.detail(ell(x + 0.6, y + s * 0.42, s * 1.14, s * 0.78), rgba(C[4], 0.34 * a), { clip });
    P.detail(ell(x, y, s * 1.1, s * 0.74), rgba(mixHex(k % 3 ? C[2] : C[1], C[3], v * 0.75), 0.78 * a), { clip });
    P.detail(ell(x - s * 0.22, y - s * 0.24, s * 0.66, s * 0.34), rgba(mixHex(C[1], C[0], 0.4), (0.62 - 0.4 * v) * a), { clip });
    for (let j = 0; j < 3; j++) P.stroke([[x - s * 0.5 + j * s * 0.5, y - s * 0.1], [x - s * 0.56 + j * s * 0.54, y - s * 0.5]], rgba(C[0], (0.5 - 0.3 * v) * a), 0.8, { clip });
  }
}
// The fuzz along an edge, standing out from it.
export function fuzz(P, pts, seed = 1, { C = MOSS, l = 3.4, w = 1.1, step = 3, a = 0.9, clip } = {}) {
  for (const [x, y, nx, ny, d] of walk(pts, step)) {
    const h = hash(seed + d * 0.37);
    if (h < 0.22) continue;
    const t = (h - 0.5) * 0.9;
    P.stroke([[x - nx * 2, y - ny * 2], [x + nx * l * h + t, y + ny * l * h]], rgba(h > 0.62 ? C[0] : C[1], a), w, clip ? { clip } : {});
  }
}
// A blanket of it lying along `top` (left to right), hanging `deep` below in tongues. Returns its path.
export function blanket(P, top, deep, seed = 1, { C = MOSS, lw = 2.2, line = true, up = 2, dens = 1, threads = true, clip = null, lc = RIM } = {}) {
  const W = walk(top, 5);
  const D = typeof deep === 'function' ? deep : () => deep;
  const total = W.at(-1)[4] || 1;
  const hi = W.map(([x, y, nx, ny, d]) => { const b = up * (0.25 + 0.75 * Math.abs(Math.sin(d * 0.13 + seed * 2))); return [x + nx * b, y + ny * b]; });
  const lo = W.map(([x, y, , , d]) => {
    const u = d / total;
    const q = D(u) * (0.5 + 0.28 * Math.abs(Math.sin(d * 0.071 + seed)) + 0.34 * Math.abs(Math.sin(d * 0.031 + seed * 1.7)) ** 3);
    return [x, y + q * clamp(Math.min(d, total - d) / 9 + 0.35, 0, 1)];
  });
  const ys = [...hi, ...lo].map((p) => p[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const b = P.add(poly([...hi, ...cr(lo, false, 2).reverse()]), lin(0, y0, 0, y1, [[0, C[1]], [0.3, C[2]], [0.75, C[3]], [1, C[4]]]), line, { lw, lc, ...(clip ? { clip } : {}) });
  // (laid row by row along the line, so it follows a slope)
  W.forEach(([x, y, , , d], i) => {
    if (hash(seed + i * 0.9) > 0.86 * dens) return;
    const h = hash(seed + i * 1.7);
    const dp = D(d / total);
    const yy = y + 3 + dp * 0.8 * h;
    const s = 3.4 + 4 * hash(seed + i * 3.1);
    const v = h;
    P.detail(ell(x + 0.6, yy + s * 0.4, s * 1.2, s * 0.8), rgba(C[4], 0.3), { clip: b });
    P.detail(ell(x, yy, s * 1.16, s * 0.74), rgba(mixHex(i % 3 ? C[2] : C[1], C[3], v * 0.8), 0.8), { clip: b });
    P.detail(ell(x - s * 0.2, yy - s * 0.24, s * 0.66, s * 0.34), rgba(mixHex(C[1], C[0], 0.4), 0.6 - 0.45 * v), { clip: b });
  });
  P.stroke(hi, C[1], 3);
  P.stroke(hi.map(([x, y]) => [x, y + 2]), rgba(C[0], 0.55), 2.2, { clip: b });
  fuzz(P, hi, seed, { C });
  if (threads) W.forEach(([x, , , , d], i) => {
    if (i % 3 || hash(seed + i * 5.3) < 0.45 || d < 8 || total - d < 8) return;
    const [, y] = lo[i];
    wisp(P, x, y - 4, 7 + 13 * hash(seed + i * 2.3), seed + i, C);
  });
  return b;
}
// A wisp of it hanging from (x, y), thinning to nothing.
export function wisp(P, x, y, l, seed = 1, C = MOSS, w = 3.4) {
  const s = (hash(seed * 1.7) - 0.5) * 3;
  P.detail(poly(ribbon([[x, y], [x + s, y + l * 0.5], [x + s * 0.3, y + l]], (u) => w * (1 - 0.92 * u), { n: 5 })), mixHex(C[3], C[4], 0.55));
  P.detail(poly(ribbon([[x - 0.3, y], [x + s - 0.3, y + l * 0.46], [x + s * 0.3, y + l * 0.9]], (u) => w * 0.55 * (1 - 0.9 * u), { n: 5 })), C[2]);
}
// Its little stalks with a cap of spores on each.
export function stalks(P, x, y, n, seed = 1, { w = 14, h = [7, 13] } = {}) {
  for (let k = 0; k < n; k++) {
    const q = x + (hash(seed + k) - 0.5) * w;
    const l = lerp(h[0], h[1], hash(seed + k * 2.1));
    const t = (hash(seed + k * 3.7) - 0.5) * 5;
    P.stroke(cr([[q, y + 2], [q + t * 0.2, y - l * 0.6], [q + t, y - l]], false, 4), '#b4523e', 1.1);
    P.detail(ell(q + t * 1.1, y - l - 1.6, 1.5, 2.6, t * 0.1), '#ffc06a');
    P.detail(ell(q + t * 1.1 - 0.4, y - l - 2.4, 0.6, 0.9), '#fff2c0');
  }
}
// A round cushion sitting at (x, y): half width w, height h.
export function cushion(P, x, y, w, h, seed = 1, { C = MOSS, lw = 2.2, line = true } = {}) {
  const top = Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i / 12) * Math.PI; const b = 1 + 0.05 * Math.sin(i * 2.3 + seed); return [x + Math.cos(a) * w * b, y - Math.sin(a) * h * b]; });
  const b = P.add(poly([...cr(top, false, 3), [x + w * 0.92, y + 3], [x - w * 0.92, y + 3]]), rad(x - w * 0.3, y - h * 0.7, w * 1.5, [[0, mixHex(C[1], C[0], 0.3)], [0.4, C[2]], [0.8, C[3]], [1, C[4]]]), line, { lw, lc: RIM });
  P.stroke(cr(top, false, 3), C[1], 2.6);
  clumps(P, b, [x - w, y - h, x + w, y], Math.round((w * h) / 26), seed, { C, r: [3, 5.6], a: 0.85 });
  fuzz(P, cr(top, false, 3), seed, { C });
  return b;
}

// ---------- bark ----------
// The grooves of it, running down a trunk between two sides (each a list of points top to bottom, the same number).
export function furrows(P, clip, left, right, n, seed = 1, { C = BARK, k = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 + 0.5 * (hash(seed + i) - 0.5)) / n;
    const l = left.map((p, j) => [lerp(p[0], right[j][0], u) + 2.6 * (hash(seed + i * 3 + j * 1.7) - 0.5) * k, lerp(p[1], right[j][1], u)]);
    const c = cr(l, false, 6);
    // (broken here and there, never a ruled line)
    const cut = Math.floor(c.length * (0.2 + 0.6 * hash(seed + i * 7)));
    for (const [a, b] of [[0, Math.max(2, cut - 2)], [Math.min(c.length - 2, cut + 2), c.length]]) {
      const s = c.slice(a, b);
      if (s.length < 2) continue;
      P.stroke(s, rgba(C[4], 0.5), (1.6 + 2 * hash(seed + i * 5)) * k, { clip });
      P.stroke(s.map(([x, y]) => [x + 1.8 * k, y]), rgba(C[0], 0.3 * (1 - u * 0.6)), 1.1 * k, { clip });
    }
  }
}
// a slab of dark bark for words to grow on, [x, y, w, h]
export function slab(P, x, y, w, h, seed = 1, { lw = 2.4 } = {}) {
  const j = (k) => (hash(seed * 3 + k) - 0.5) * 3;
  const top = Array.from({ length: 7 }, (_, i) => [x + (w * i) / 6, y + j(i)]);
  const bot = Array.from({ length: 7 }, (_, i) => [x + w - (w * i) / 6, y + h + j(i + 9)]);
  const b = P.add(poly([...top, [x + w + 2.6, y + h * 0.36], [x + w - 1, y + h * 0.66], ...bot, [x - 2.6, y + h * 0.6], [x + 1, y + h * 0.3]]), lin(0, y, 0, y + h, [[0, SLAB[1]], [0.5, SLAB[2]], [1, SLAB[3]]]), true, { lw, lc: INK });
  for (let k = 0; k < 5; k++) { const yy = y + (h * (k + 0.6)) / 5.2; P.stroke(cr([[x, yy + j(k)], [x + w * 0.4, yy + j(k + 2)], [x + w, yy + j(k + 4)]], false, 6), rgba(k % 2 ? SLAB[0] : INK, 0.4), 1.3, { clip: b }); }
  P.stroke(top.map(([a, c]) => [a, c + 1.6]), rgba(BARK[0], 0.5), 1.6, { clip: b });
  return b;
}

// ---------- words ----------
const GLYPHS = { ...LETTERS, '!': [0.26, [[0.14, -1, 0.12, -0.5], [0.11, -0.07, 0.11, -0.06]]] };
const GAP = 0.2;
const gapOf = (c) => (c === '.' ? 0.18 : GAP);
export const wordWidth = (word, size) => word.toUpperCase().split('').reduce((w, c) => w + (GLYPHS[c][0] + gapOf(c)) * size, -GAP * size);
// Moss grown along the strokes of each letter, its middle at (x, y) (the foot of the letters).
export function word(P, text, x, y, size, seed = 1, { C = MOSS, w = 0.25, tufts = false } = {}) {
  let q = x - wordWidth(text, size) / 2;
  const cuts = [];
  text.toUpperCase().split('').forEach((ch, i) => {
    const lift = (hash(seed + i * 2.9) - 0.5) * size * 0.07;
    for (const [a, b, c, d] of GLYPHS[ch][1]) cuts.push([[q + a * size, y + b * size + lift], [q + c * size, y + d * size + lift], i]);
    q += (GLYPHS[ch][0] + gapOf(ch)) * size;
  });
  const hw = size * w;
  for (const [a, b] of cuts) P.stroke([[a[0] + 0.6, a[1] + 1.2], [b[0] + 0.6, b[1] + 1.2]], '#150f22', hw + 2.4);
  for (const [a, b] of cuts) P.stroke([a, b], C[3], hw + 0.6);
  // the cushions that make it up
  for (const [a, b, i] of cuts) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / (hw * 0.5)));
    for (let k = 0; k <= n; k++) {
      const h = hash(seed + i * 3.3 + k * 1.9 + a[0]);
      const [cx, cy] = [lerp(a[0], b[0], k / n) + (h - 0.5) * hw * 0.3, lerp(a[1], b[1], k / n) + (hash(h * 90) - 0.5) * hw * 0.3];
      P.detail(ell(cx, cy, hw * 0.52, hw * 0.46), k % 2 ? C[1] : mixHex(C[1], C[2], 0.4));
    }
  }
  for (const [a, b, i] of cuts) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(l / (hw * 0.8)));
    for (let k = 0; k <= n; k++) P.detail(ell(lerp(a[0], b[0], k / n) - hw * 0.12, lerp(a[1], b[1], k / n) - hw * 0.16, hw * 0.24, hw * 0.17), rgba(C[0], 0.5 + 0.5 * hash(i + k * 2.2)));
  }
  if (tufts && size > 10) cuts.forEach(([a, b], k) => { if (hash(seed + k * 4.1) > 0.91) { const p = a[1] < b[1] ? a : b; stalks(P, p[0], p[1] - hw * 0.3, 1, seed + k, { w: 2, h: [size * 0.16, size * 0.3] }); } });
}

// ---------- leaves ----------
// A tier of leaves: rows of them laid like tiles, the lowest first, light catching the top rows. (x, y) the middle of its
// foot, `w` across, `h` high.
export function leaves(P, x, y, w, h, seed = 1, { C = LEAF, s = 1, line = true, clip = null } = {}) {
  const rows = Math.max(3, Math.round(h / (11 * s)));
  const half = (v) => (w / 2) * Math.sqrt(Math.max(0.06, 1 - (v * 0.96) ** 2.4));
  const back = P.add(smooth([[x - w * 0.49, y - h * 0.06], [x - w * 0.44, y - h * 0.4], [x - w * 0.26, y - h * 0.8], [x, y - h * 0.96], [x + w * 0.26, y - h * 0.82], [x + w * 0.45, y - h * 0.42], [x + w * 0.49, y - h * 0.06], [x + w * 0.24, y + 2], [x, y - 2], [x - w * 0.24, y + 2]], 8), lin(0, y - h, 0, y, [[0, C[3]], [1, C[4]]]), line, { lw: 2.4, lc: INK, ...(clip ? { clip } : {}) });
  void back;
  for (let r = 0; r < rows; r++) {
    const v = r / (rows - 1);
    const hw = half(v);
    const n = Math.max(2, Math.round((hw * 2) / (12.5 * s)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const j = hash(seed + r * 13 + i * 1.7);
      const lx = x - hw + hw * 2 * u + (j - 0.5) * 6 * s;
      const ly = y - h * 0.94 * v + 3 * Math.sin(u * 9 + seed + r) - 2;
      const a = (u - 0.5) * 1.7 + (j - 0.5) * 0.7; // hanging outward
      const l = (9.5 + 4 * j) * s;
      const tone = clamp(v * 0.9 + (j - 0.5) * 0.5 - (u - 0.5) * 0.5, 0, 1);
      const c = tone < 0.5 ? mixHex(C[3], C[2], tone * 2) : mixHex(C[2], C[1], (tone - 0.5) * 2);
      const [dx, dy] = [Math.sin(a) * l, Math.cos(a) * l];
      const [nx, ny] = [Math.cos(a) * l * 0.42, -Math.sin(a) * l * 0.42];
      const leaf = (k) => poly(cr([[lx - dx * 0.4 * k, ly - dy * 0.4 * k], [lx + nx * k, ly + ny * k], [lx + dx * k, ly + dy * k], [lx - nx * k, ly - ny * k]], true, 4));
      P.detail(leaf(1.2), rgba(C[5], 0.36));
      P.detail(leaf(1), c);
      P.stroke([[lx - dx * 0.3, ly - dy * 0.3], [lx + dx * 0.8, ly + dy * 0.8]], rgba(tone > 0.55 ? C[0] : C[1], 0.5), 0.9);
      if (tone > 0.72 && j > 0.5) P.detail(ell(lx - nx * 0.3, ly - ny * 0.3, l * 0.24, l * 0.13, a + 1.4), rgba(C[0], 0.7));
    }
  }
}
// a fern's frond from (x, y), `l` long, leaning `a`
export function frond(P, x, y, l, a, C = LEAF, o = {}) {
  const c = cr([[x, y], [x + Math.sin(a) * l * 0.5, y - Math.cos(a) * l * 0.6], [x + Math.sin(a * 1.6) * l, y - Math.cos(a * 1.6) * l * 0.8]], false, 8);
  const n = c.length - 1;
  for (let i = 2; i <= n; i++) {
    const u = i / n;
    const [dx, dy] = [c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]];
    const q = Math.hypot(dx, dy) || 1;
    const s = l * 0.26 * Math.sin(Math.PI * (0.16 + 0.84 * u)) + 1;
    for (const d of [-1, 1]) {
      const [ex, ey] = [c[i][0] + (-dy / q) * d * s + (dx / q) * s * 0.5, c[i][1] + (dx / q) * d * s + (dy / q) * s * 0.5];
      P.stroke([c[i], [ex, ey]], d < 0 ? C[1] : C[2], Math.max(1.4, l * 0.05), o);
    }
  }
  P.stroke(c, C[3], 1.5, o);
}
